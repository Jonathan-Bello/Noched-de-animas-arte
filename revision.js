const el = id => document.getElementById(id);
const letras = ["a", "b", "c", "d"];
const claveCarta = carta => carta.pieza || carta.id;
const disponibles = carta => [...letras, "original"].filter(letra => carta[letra]?.archivo || (letra !== "original" && carta[letra]?.descripcion));
function huella(carta, opcion) {
  if (opcion === "ninguna") {
    return letras.filter(k => carta[k]).map(k => k + "=" + carta[k].sha256).join(",");
  }
  return carta[opcion]?.sha256;
}

async function mostrarAvance() {
  const panel = el("avance-mazo");
  if (!panel) return;
  const respuesta = await fetch("web/revision/avance.json", {cache: "no-cache"});
  if (!respuesta.ok) return;
  const {total, conteos, problematicas, grupos, casos, rondaPendiente} = await respuesta.json();
  const nombre = {fuertes:"Propuestas fuertes", sin_propuesta:"Sin propuesta fuerte", por_revisar:"Propuestas por revisar"};
  el("avance-conteo").textContent = [
    total + " cartas distintas",
    conteos.aprobadas + " aprobadas",
    conteos.arte + " con arte aprobado pendiente de montaje",
    ...Object.keys(nombre).map(estado => conteos[estado] + " " + nombre[estado].toLowerCase()),
  ].join(" · ");
  const listas = Object.entries(grupos).map(([estado, lista]) => [nombre[estado], lista]);
  if (rondaPendiente?.cartas.length) {
    listas.unshift([rondaPendiente.cartas.length + " cartas por votar en " + rondaPendiente.lote, rondaPendiente.cartas]);
  }
  for (const [titulo, lista] of listas) {
    const grupo = document.createElement("details");
    const encabezado = document.createElement("summary");
    encabezado.textContent = titulo;
    const cartas = document.createElement("p");
    cartas.textContent = lista.join(" · ") || "Ninguna";
    grupo.append(encabezado, cartas);
    el("avance-grupos").append(grupo);
  }
  for (const carta of problematicas.slice(0, 12)) {
    const fila = document.createElement("li");
    fila.textContent = carta.nombre + " — " + carta.conservaciones + " de " + carta.rondas + " rondas conservaron el original o descartaron las opciones";
    el("avance-problemas").append(fila);
  }
  for (const [problema, cartas] of casos) {
    const fila = document.createElement("li");
    fila.textContent = problema + " (" + cartas.length + ") — " + cartas.join(", ");
    el("avance-causas").append(fila);
  }
  panel.hidden = false;
}

async function iniciar() {
  let indice;
  try {
    const respuesta = await fetch("web/revision/lotes.json", {cache: "no-cache"});
    if (!respuesta.ok) throw Error("Índice no disponible");
    indice = (await respuesta.json()).lotes;
  } catch {
    indice = [
      {lote: "herramientas-02", titulo: "Herramientas · 6 cartas", ruta: "web/revision/herramientas-02/lote.json"},
      {lote: "frentes-01", titulo: "Lote anterior · 66 frentes", ruta: "catalogo/revision-lote-01.json"}
    ];
  }
  const pedido = new URLSearchParams(location.search).get("lote");
  const elegido = indice.find(l => l.lote === pedido) || indice[0];
  if (!elegido) throw Error("El selector aún no tiene lotes.");
  const nav = document.querySelector('nav[aria-label="Lotes de revisión"]');
  nav.replaceChildren(...indice.map(l => {
    const a = document.createElement("a");
    a.href = "?lote=" + encodeURIComponent(l.lote);
    a.textContent = l.titulo;
    if (l === elegido) a.setAttribute("aria-current", "page");
    return a;
  }));
  const response = await fetch(elegido.ruta, {cache: "no-cache"});
  if (!response.ok) throw Error("No se pudo abrir el lote.");
  const {lote, cartas, guionistas, ilustrador, etapa} = await response.json();
  const soloGuion = etapa === "guion";
  if (!cartas?.length) throw Error("Este lote todavía no tiene propuestas.");
  const clave = "noche-de-animas/revision/" + lote;
  const porId = new Map(cartas.map(c => [claveCarta(c), c]));
  let votos = new Map();
  let notas = new Map();
  let porques = new Map();
  let posicion = 0;
  let render = 0;

  function resultados() {
    return {version: 1, lote, ...(etapa ? {etapa} : {}), total: cartas.length, completo: votos.size === cartas.length,
      elecciones: cartas.filter(c => votos.has(claveCarta(c))).map(c => {
        const opcion = votos.get(claveCarta(c));
        const nota = notas.get(claveCarta(c));
        const porque = opcion === "original" ? porques.get(claveCarta(c)) : "";
        return {id: c.id, ...(c.pieza ? {pieza: c.pieza} : {}), opcion, sha256: huella(c, opcion),
          ...(porque ? {porque} : {}), ...(nota ? {nota} : {})};
      }),
      notas: cartas.filter(c => notas.get(claveCarta(c)) && !votos.has(claveCarta(c)))
        .map(c => ({id: c.id, ...(c.pieza ? {pieza: c.pieza} : {}), nota: notas.get(claveCarta(c))}))};
  }
  function leer(datos) {
    if (datos.version !== 1 || datos.lote !== lote || !Array.isArray(datos.elecciones)) throw Error("El archivo pertenece a otro lote.");
    const nuevos = new Map();
    for (const n of [...(datos.notas || []), ...datos.elecciones]) {
      if (n.nota && porId.has(n.pieza || n.id)) notas.set(n.pieza || n.id, String(n.nota));
      if (n.porque && porId.has(n.pieza || n.id)) porques.set(n.pieza || n.id, String(n.porque));
    }
    for (const voto of datos.elecciones) {
      const id = voto.pieza || voto.id;
      const c = porId.get(id);
      const {opcion, sha256} = voto;
      if (!c || c.id !== voto.id || nuevos.has(id) ||
          !(disponibles(c).includes(opcion) || opcion === "ninguna")) {
        throw Error("Una elección no corresponde a este lote.");
      }
      if (huella(c, opcion) !== sha256) continue;
      nuevos.set(id, opcion);
    }
    return nuevos;
  }
  function actualizarExportacion() {
    const vacia = !votos.size && !notas.size;
    el("descargar").disabled = vacia;
    if (el("copiar-json")) el("copiar-json").disabled = vacia;
    if (el("copia-manual")) el("copia-manual").hidden = true;
  }
  function guardar() {
    try {localStorage.setItem(clave, JSON.stringify(resultados()));}
    catch {el("aviso").textContent = "Este navegador no puede guardar el avance. Descarga el JSON antes de salir.";}
  }
  function pendiente() {
    for (let i=1; i<=cartas.length; i++) {
      const n = (posicion + i) % cartas.length;
      if (!votos.has(claveCarta(cartas[n]))) { posicion = n; break; }
    }
  }
  function votar(carta, opcion) {
    votos.set(claveCarta(carta), opcion);
    el("aviso").textContent = carta.nombre + " · " + (opcion === "ninguna" ? "ronda descartada." : "elegida " + opcion.toUpperCase() + ".") + " Escribe por qué y pasa a la siguiente.";
    guardar();
    mostrar();
    (opcion === "original" ? el("porque-original") : el("nota"))?.focus?.();
  }
  function mostrar() {
    const c = cartas[posicion];
    const actual = ++render;
    el("indice").value = String(posicion);
    el("nombre").textContent = c.nombre;
    el("familia").textContent = c.familia;
    el("credito").textContent = soloGuion
      ? "Propuestas en texto, antes de ilustrar. Elige la escena que mandarías a dibujar; la imagen es el arte actual."
      : (ilustrador ? "Ilustraciones de " + ilustrador + ". La autoría indicada en cada opción corresponde a su descripción." : "");
    el("credito").hidden = !soloGuion && !ilustrador;
    el("progreso").textContent = votos.size + " de " + cartas.length + " elecciones guardadas";
    el("barra").max = cartas.length;
    el("barra").value = votos.size;
    const opciones = disponibles(c);
    const botones = [];
    const cargas = [];
    const galeria = el("opciones");
    galeria.replaceChildren();
    galeria.classList.toggle("comparativa", Boolean(guionistas));
    for (const o of opciones) {
      const art = document.createElement("article");
      const etiqueta = c[o].etiqueta || (o === "original" ? "" : guionistas?.[o]);
      const nombre = (o === "original" ? "Original" : o.toUpperCase()) + (etiqueta ? " · " + etiqueta : "");
      const rotulo = document.createElement("h3");
      rotulo.textContent = nombre;
      if (!c[o].archivo) {
        const texto = document.createElement("blockquote");
        texto.className = "guion";
        texto.textContent = c[o].descripcion;
        const boton = document.createElement("button");
        boton.id = "elegir-" + o;
        const activa = votos.get(claveCarta(c)) === o;
        boton.setAttribute("aria-pressed", String(activa));
        boton.textContent = (activa ? "Seleccionada " : "Elegir ") + o.toUpperCase();
        boton.onclick = () => votar(c, o);
        art.append(rotulo, texto, boton);
        galeria.append(art);
        continue;
      }
      const zoom = document.createElement("a");
      zoom.href = c[o].archivo;
      zoom.target = "_blank";
      zoom.rel = "noopener";
      const img = document.createElement("img");
      img.alt = c.nombre + " · " + nombre;
      img.decoding = "async";
      img.src = c.miniaturas || c[o].archivo;
      if (c.miniaturas) {
        zoom.className = "recorte-miniatura";
        img.style.width = (opciones.length * 100) + "%";
        img.style.left = (-opciones.indexOf(o) * 100) + "%";
      }
      zoom.append(img);
      const boton = document.createElement("button");
      boton.id = "elegir-" + o;
      boton.disabled = true;
      const activa = votos.get(claveCarta(c)) === o;
      boton.setAttribute("aria-pressed", String(activa));
      boton.textContent = o === "original" ? (activa ? "Original seleccionado" : "Conservar original") : (activa ? "Seleccionada " : "Elegir ") + o.toUpperCase();
      boton.onclick = () => votar(c, o);
      art.append(rotulo, zoom, boton);
      if (o === "original" && activa) {
        const caja = document.createElement("label");
        caja.className = "porque";
        caja.textContent = "¿Por qué conservas el original? (opcional)";
        const area = document.createElement("textarea");
        area.id = "porque-original";
        area.rows = 3;
        area.placeholder = "Ej.: la silueta del perro se lee mejor que en las propuestas.";
        area.value = porques.get(claveCarta(c)) || "";
        area.oninput = () => {
          if (area.value.trim()) porques.set(claveCarta(c), area.value); else porques.delete(claveCarta(c));
          guardar();
        };
        caja.append(area);
        art.append(caja);
      }
      if (c[o].descripcion) {
        const ficha = document.createElement("details");
        const titulo = document.createElement("summary");
        titulo.textContent = "Leer descripción";
        const texto = document.createElement("p");
        texto.textContent = c[o].descripcion;
        ficha.append(titulo, texto);
        art.append(ficha);
      }
      galeria.append(art);
      botones.push(boton);
      cargas.push(img.decode());
    }
    const nota = el("nota");
    nota.value = notas.get(claveCarta(c)) || "";
    nota.oninput = () => {
      const v = nota.value.trim();
      if (v) notas.set(claveCarta(c), nota.value); else notas.delete(claveCarta(c));
      guardar();
      actualizarExportacion();
    };
    const descartar = el("descartar");
    descartar.hidden = !opciones.some(op => op !== "original");
    descartar.disabled = true;
    descartar.setAttribute("aria-pressed", String(votos.get(claveCarta(c)) === "ninguna"));
    descartar.onclick = () => votar(c, "ninguna");
    Promise.all(cargas).then(() => {
      if (actual !== render) return;
      for (const boton of botones) boton.disabled = false;
      descartar.disabled = false;
    }).catch(() => {
      if (actual === render) el("aviso").textContent = "Falta cargar una imagen de esta carta. Recarga la página para revisar todas las opciones.";
    });
    el("anterior").disabled = !posicion;
    el("siguiente").disabled = posicion === cartas.length - 1;
    el("pendiente").disabled = votos.size === cartas.length;
    actualizarExportacion();
  }
  el("aviso").textContent = pedido && elegido.lote !== pedido ? "Se abrió " + elegido.lote + " porque el lote solicitado no existe." : "";
  try {const prev = localStorage.getItem(clave); if (prev) votos = leer(JSON.parse(prev));}
  catch {el("aviso").textContent = "No se pudo recuperar el avance local. Puedes importar una copia JSON.";}
  cartas.forEach((c,n) => el("indice").add(new Option(c.nombre,String(n))));
  posicion = Math.max(0, cartas.findIndex(c => !votos.has(claveCarta(c))));
  el("indice").onchange = e => {posicion = Number(e.target.value); mostrar();};
  el("anterior").onclick = () => {posicion--; mostrar();};
  el("siguiente").onclick = () => {posicion++; mostrar();};
  el("pendiente").onclick = () => {pendiente(); mostrar();};
  el("descargar").onclick = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(resultados(), null, 2)], {type:"application/json"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = "seleccion-" + lote + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  };
  if (el("copiar-json")) el("copiar-json").onclick = async () => {
    const json = JSON.stringify(resultados(), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      el("copia-manual").hidden = true;
      el("aviso").textContent = "JSON copiado. Pégalo en el chat.";
    } catch {
      const campo = el("json-para-copiar");
      el("copia-manual").hidden = false;
      campo.value = json;
      campo.focus();
      campo.setSelectionRange(0, json.length);
      el("aviso").textContent = "Selecciona el texto para copiarlo manualmente.";
    }
  };
  el("importar").onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const nuevos = leer(JSON.parse(await file.text()));
      for (const [k,v] of nuevos) votos.set(k,v);
      el("aviso").textContent = "Selección recuperada.";
      guardar(); pendiente(); mostrar();
    } catch(error) {el("aviso").textContent = error.message;}
    e.target.value = "";
  };
  el("visor").hidden = false;
  mostrar();
}
if (new URLSearchParams(location.search).get("vista") === "corredor") {
  import("./corredor.js")
    .then(({ mostrarCorredor }) => mostrarCorredor(document.querySelector(".revision")))
    .catch(error => {
      document.querySelector(".revision").replaceChildren(
        Object.assign(document.createElement("p"), {textContent: "No se pudo abrir el corredor. " + error.message}),
      );
    });
} else {
  iniciar().catch(e => {el("aviso").textContent = e.message;});
  mostrarAvance().catch(console.warn);
}
