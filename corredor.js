const claveNotas = "animas.corredor.notas.v1";

function elemento(tag, texto, atributos = {}) {
  const nodo = document.createElement(tag);
  nodo.textContent = texto;
  Object.assign(nodo, atributos);
  return nodo;
}

export async function mostrarCorredor(main) {
  document.title = "Corredor del mazo · Noche de Ánimas";
  const volver = elemento("a", "Comparar propuestas por lote", {href: "revision.html"});
  const titulo = elemento("h1", "Corredor del mazo");
  const aviso = elemento("p", "Cargando las cartas…");
  aviso.setAttribute("role", "status");
  main.classList.add("corredor");
  main.replaceChildren(titulo, volver, aviso);
  const respuesta = await fetch("web/revision/corredor.json");
  if (!respuesta.ok) throw new Error("Las cartas no están disponibles.");
  const { familias, total } = await respuesta.json();

  let notas = new Map();
  try {
    notas = new Map(JSON.parse(localStorage.getItem(claveNotas) ?? "[]"));
  } catch {
    aviso.textContent = "El navegador no pudo recuperar las notas guardadas.";
  }

  const indice = elemento("nav", "", {className: "controles corredor-indice"});
  indice.setAttribute("aria-label", "Familias de cartas");
  const controles = elemento("div", "", {className: "controles"});
  const copiar = elemento("button", "Copiar JSON", {type: "button", disabled: !notas.size});
  const descargar = elemento("button", "Descargar notas", {type: "button", disabled: !notas.size});
  const textoExportado = elemento("textarea", "", {readOnly: true, hidden: true, rows: 6});
  textoExportado.setAttribute("aria-label", "JSON de las notas para copiar");
  const conteo = elemento("span", "");
  function actualizarControles() {
    copiar.disabled = descargar.disabled = !notas.size;
    conteo.textContent = `${notas.size} con nota`;
  }
  actualizarControles();

  function exportar() {
    return JSON.stringify({version: 1, vista: "corredor", notas: [...notas.values()]}, null, 2);
  }
  copiar.onclick = async () => {
    const json = exportar();
    try {
      await navigator.clipboard.writeText(json);
      textoExportado.hidden = true;
      aviso.textContent = "JSON copiado. Pégalo en el chat.";
    } catch {
      textoExportado.value = json;
      textoExportado.hidden = false;
      textoExportado.focus();
      textoExportado.select();
      aviso.textContent = "Copia el JSON seleccionado y pégalo en el chat.";
    }
  };
  descargar.onclick = () => {
    const href = URL.createObjectURL(new Blob([exportar()], {type: "application/json"}));
    const enlace = elemento("a", "", {href, download: "notas-corredor.json"});
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  const dialogo = elemento("dialog", "", {className: "corredor-detalle"});
  const cerrar = elemento("button", "Cerrar", {type: "button", className: "corredor-cerrar"});
  const cartaTitulo = elemento("h2", "", {id: "corredor-carta-titulo"});
  const version = elemento("p", "");
  const arte = elemento("img", "", {alt: ""});
  const haciaLote = elemento("a", "Comparar en su lote");
  const nota = elemento("textarea", "", {rows: 4, placeholder: "¿Qué detalle quieres pulir?"});
  const etiquetaNota = elemento("label", "Nota de esta versión", {className: "nota"});
  const guardado = elemento("p", "");
  guardado.setAttribute("role", "status");
  etiquetaNota.append(nota);
  dialogo.setAttribute("aria-labelledby", cartaTitulo.id);
  dialogo.append(cerrar, cartaTitulo, version, arte, haciaLote, etiquetaNota, guardado);
  cerrar.onclick = () => dialogo.close();

  function abrir(carta, indicador) {
    const { id, nombre, sha256, archivo, lote, opcion, estado } = carta;
    const clave = id + ":" + sha256;
    cartaTitulo.textContent = nombre;
    version.textContent = estado;
    arte.src = archivo + "?v=" + sha256.slice(0, 10);
    haciaLote.hidden = !lote;
    if (lote) haciaLote.href = "revision.html?lote=" + encodeURIComponent(lote);
    nota.value = notas.get(clave)?.nota ?? "";
    guardado.textContent = "";
    nota.oninput = () => {
      const texto = nota.value.trim();
      if (texto) notas.set(clave, {id, nombre, sha256, archivo, lote, opcion, nota: texto});
      else notas.delete(clave);
      indicador.textContent = texto ? estado + " · Con nota" : estado;
      actualizarControles();
      try {
        localStorage.setItem(claveNotas, JSON.stringify([...notas]));
        guardado.textContent = texto ? "Nota guardada en este navegador." : "Nota borrada.";
      } catch {
        guardado.textContent = "El navegador no permite guardar la nota. Puedes copiarla antes de cerrar la página.";
      }
    };
    dialogo.showModal();
  }

  const secciones = familias.map(familia => {
    const id = "familia-" + familia.tipo;
    indice.append(elemento("a", `${familia.nombre} (${familia.cartas.length})`, {href: "#" + id}));
    const seccion = elemento("section", "", {id, className: "corredor-familia"});
    const lista = elemento("ul", "", {className: "corredor-cartas"});
    for (const carta of familia.cartas) {
      const fila = elemento("li", "");
      const boton = elemento("button", "", {type: "button"});
      const imagen = elemento("img", "", {alt: "", loading: "lazy", decoding: "async", src: carta.miniatura});
      const nombre = elemento("strong", carta.nombre);
      const tieneNota = notas.has(carta.id + ":" + carta.sha256);
      const indicador = elemento("span", carta.estado + (tieneNota ? " · Con nota" : ""));
      boton.append(imagen, nombre, indicador);
      boton.onclick = () => abrir(carta, indicador);
      fila.append(boton);
      lista.append(fila);
    }
    seccion.append(elemento("h2", familia.nombre), lista);
    return seccion;
  });
  controles.append(copiar, descargar, conteo, textoExportado);
  if (aviso.textContent === "Cargando las cartas…") aviso.textContent = "";
  main.append(elemento("p", `${total} cartas en ${familias.length} familias. Abre una carta para verla en grande y anotar un detalle.`),
    controles, indice, ...secciones, dialogo);
  if (location.hash.startsWith("#familia-")) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
