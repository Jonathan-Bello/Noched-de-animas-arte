"""Lotes del selector de ilustraciones (revision.html) y registro de la elección del autor.

Un lote es una ronda de revisión: para cada carta muestra las propuestas A y B y, cuando
existe, la versión vigente («original»). El autor elige entre las opciones disponibles.

  estado <lote>                         Qué falta en el lote: fichas, propuestas, publicación y votos.
  agregar <lote> <id> --a IMG --b IMG   Publica las dos propuestas de una carta en el selector.
  comprobar                             Valida todos los lotes (IDs únicos, archivos y hashes).
  guiones <lote>                        Archiva las propuestas en texto (A–D) bajo fabrica/tirajes/.
  registrar <seleccion.json>            Pasa el JSON que descarga el selector a fabrica/seleccion-visual.json,
                                        con los comentarios del autor («nota»).

Archivos:
  web/revision/lotes.json           Índice de lotes que lee el selector (el primero se abre por omisión).
  web/revision/<lote>/lote.json     Cartas del lote.
  web/revision/<lote>/<id>-a.webp   Propuestas publicadas (fuera de Git LFS para que el sitio las sirva).
  fabrica/seleccion-visual.json     Elección del autor, para retomarla desde cualquier sesión.
"""
import argparse
import hashlib
import io
import json
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / ".agents/skills/fabrica-cartas-animas/scripts"))
from comun import R, Fabrica, familia, miniatura, sha256

INDICE = R / "web/revision/lotes.json"
SELECCION = R / "fabrica/seleccion-visual.json"
NOMBRE = re.compile(r"^[a-z0-9][a-z0-9-]{1,40}$")
ALTO_MAX = 1100


def cargar(p, defecto=None):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else defecto


def guardar(p, datos):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def ruta_lote(lote):
    for e in cargar(INDICE, {"lotes": []})["lotes"]:
        if e["lote"] == lote:
            return R / e["ruta"]
    visual = R / "web/revision" / lote / "lote.json"
    return visual if visual.is_file() else R / "fabrica/tirajes" / lote / "lote-guiones.json"


def limpio(archivo):
    return archivo.split("?")[0]


def a_webp(origen):
    from PIL import Image
    im = Image.open(origen).convert("RGB")
    if im.height > ALTO_MAX:
        im = im.resize((round(im.width * ALTO_MAX / im.height), ALTO_MAX), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=86, method=6)
    return buf.getvalue()


def indexar(lote, ruta, n):
    idx = cargar(INDICE, {"version": 1, "lotes": []})
    titulo = f"{lote} · {n} carta" + ("s" if n != 1 else "")
    for e in idx["lotes"]:
        if e["lote"] == lote:
            e["titulo"] = titulo
            break
    else:
        idx["lotes"].insert(0, {"lote": lote, "titulo": titulo, "ruta": ruta})
    guardar(INDICE, idx)


def agregar(p):
    if not NOMBRE.match(p.lote) or p.lote == "frentes-01":
        sys.exit(f"Nombre de lote no válido o protegido: {p.lote}")
    if cargar(ruta_lote(p.lote), {}).get("guionistas"):
        sys.exit("Este lote tiene cuatro descripciones por pieza. Actualízalo con herramientas/publicar_comparativa.py.")
    fab = Fabrica()
    f = fab.ficha(p.id)
    if f["accion"] != "generar" and not p.forzar:
        sys.exit(f"{p.id}: {f['accion_texto']} Usa --forzar si el autor lo pidió.")
    # El control de calidad no tiene --forzar: sin referencias aprobadas por carta y sin revisión a 58 × 88 mm
    # contra su familia no se publica nada (lección de familias-03).
    from control import errores
    nuevas = {"a": p.a}
    if p.b:
        nuevas["b"] = p.b
    referencia = None
    if p.comparar:
        anterior, opcion = p.comparar.split(":")
        lote_base = cargar(ruta_lote(anterior), {})
        base = next((c for c in lote_base.get("cartas", []) if c["id"] == p.id), {})
        referencia = base.get(opcion)
        if not referencia or not referencia.get("archivo"):
            sys.exit(f"{p.id}: no existe la ilustración {p.comparar}")
        referencia = {**referencia, "etiqueta": f"{anterior} ({opcion.upper()})"}
    mal = errores(p.lote, p.id, nuevas)
    if mal:
        sys.exit(f"{p.id}: control incompleto\n- " + "\n- ".join(mal))
    orig = miniatura(f["id_arte"]) if f["id_arte"] else None
    if orig and not (R / orig).is_file():
        sys.exit(f"{p.id}: falta la miniatura de la versión vigente: {orig}")
    carpeta = R / "web/revision" / p.lote
    archivo = carpeta / "lote.json"
    datos = cargar(archivo, {"lote": p.lote, "cartas": []})
    carta = next((c for c in datos["cartas"] if c["id"] == p.id), None)
    nueva = carta is None
    if nueva:
        carta = {"id": p.id, "nombre": f["nombre"], "familia": familia(f["tipo"])[0], "reverso": f["reverso"]}
        datos["cartas"].append(carta)
    cambios = []
    for op, origen in nuevas.items():
        contenido = a_webp(origen)
        destino = carpeta / f"{p.id}-{op}.webp"
        h = hashlib.sha256(contenido).hexdigest()
        previo = carta.get(op)
        if previo and previo["sha256"] == h:
            continue
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(contenido)
        nuevo = {"archivo": f"{destino.relative_to(R).as_posix()}?v={h[:10]}", "sha256": h}
        if previo:
            anteriores = previo.get("anteriores") or ([previo["anterior"]] if previo.get("anterior") else [])
            anteriores = [x for x in anteriores + [previo["sha256"]] if x != h]
            nuevo["anterior"] = previo["sha256"]
            nuevo["anteriores"] = anteriores
        carta[op] = nuevo
        cambios.append(op.upper())
    if referencia and carta.get("b") != referencia:
        carta["b"] = dict(referencia)
        cambios.append("B de comparación")
    if p.solo_a:
        carta["una_propuesta"] = True
        if carta.pop("b", None):
            cambios.append("B retirada")
    else:
        carta.pop("una_propuesta", None)
    if orig:
        h = sha256(orig)
        if carta.get("original", {}).get("sha256") != h:
            previo = carta.get("original")
            carta["original"] = {"archivo": orig, "sha256": h}
            if previo:
                carta["original"]["anteriores"] = [x for x in previo.get("anteriores", []) + [previo["sha256"]] if x != h]
            cambios.append("original")
    if not cambios and not nueva:
        print(f"= {p.id}: sin cambios en {p.lote} (ya publicadas las mismas imágenes)")
        return
    guardar(archivo, datos)
    indexar(p.lote, archivo.relative_to(R).as_posix(), len(datos["cartas"]))
    print(f"{'+' if nueva else '~'} {p.id} en {p.lote}: {', '.join(cambios) or 'registrada'} · {len(datos['cartas'])} cartas en el lote")


def huella_texto(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def guiones(p):
    """Archiva un tiraje en etapa de guion junto a su documentación."""
    if not NOMBRE.match(p.lote):
        sys.exit(f"Nombre de lote no válido: {p.lote}")
    fab = Fabrica()
    carpeta = R / "fabrica/tirajes" / p.lote
    editor = cargar(carpeta / "descripciones.json")
    if not editor:
        sys.exit(f"Falta fabrica/tirajes/{p.lote}/descripciones.json")
    archivo = carpeta / "lote-guiones.json"
    cartas = []
    for c in editor["cartas"]:
        if not c.get("en_selector", True):
            continue
        f = fab.ficha(c["id"])
        carta = {"id": c["id"], "nombre": c["nombre"], "familia": familia(c["tipo"])[0], "reverso": f["reverso"]}
        for op, texto in c["variantes"].items():
            if texto:
                carta[op] = {"descripcion": texto, "sha256": huella_texto(texto)}
        if f.get("id_arte"):
            orig = miniatura(f["id_arte"])
            if (R / orig).exists():
                carta["original"] = {"archivo": orig, "sha256": sha256(orig)}
        cartas.append(carta)
    datos = {"lote": p.lote, "etapa": "guion", "guionistas": editor.get("guionistas", {}),
             "guiones": f"https://github.com/Jonathan-Bello/Noched-de-animas-arte/blob/main/fabrica/tirajes/{p.lote}/README.md",
             "cartas": cartas}
    guardar(archivo, datos)
    print(f"Archivado {p.lote}: {len(cartas)} cartas → {archivo.relative_to(R)}")


def clave_carta(carta):
    return carta.get("pieza") or carta["id"]


def huella_voto(carta, opcion):
    if opcion == "ninguna":
        return ",".join(f"{k}={carta[k]['sha256']}" for k in "abcd" if k in carta)
    if opcion in ("a", "b", "c", "d", "original"):
        return carta.get(opcion, {}).get("sha256")
    return None


def comprobar(_p=None):
    idx = cargar(INDICE)
    if not idx:
        sys.exit("Falta web/revision/lotes.json")
    desc = Fabrica().desc
    errores, total = [], 0
    rutas = set()
    for e in idx["lotes"]:
        rutas.add(e["ruta"])
        datos = cargar(R / e["ruta"])
        if not datos or datos.get("lote") != e["lote"]:
            errores.append(f"{e['lote']}: {e['ruta']} no existe o pertenece a otro lote")
            continue
        ids = [clave_carta(c) for c in datos["cartas"]]
        if len(ids) != len(set(ids)):
            errores.append(f"{e['lote']}: IDs repetidos")
        for c in datos["cartas"]:
            total += 1
            if c["id"] not in desc:
                errores.append(f"{e['lote']}/{c['id']}: el ID no está en el catálogo")
            if c.get("solo_referencia") is True:
                if any(op in c for op in "abcd"):
                    errores.append(f"{e['lote']}/{c['id']}: una carta de referencia contiene propuestas")
                ops = ["original"]
            else:
                ops = list(datos["guionistas"]) if datos.get("guionistas") else list("a" if c.get("una_propuesta") else "ab")
                if desc.get(c["id"], {}).get("id_arte") or c.get("original"):
                    ops.append("original")
            for op in ops:
                x = c.get(op)
                if not x:
                    errores.append(f"{e['lote']}/{c['id']}: falta {op}")
                elif not x.get("archivo"):
                    if huella_texto(x.get("descripcion", "")) != x["sha256"]:
                        errores.append(f"{e['lote']}/{c['id']}: el hash del guion {op} no coincide")
                elif not (R / limpio(x["archivo"])).is_file():
                    errores.append(f"{e['lote']}/{c['id']}: no existe {limpio(x['archivo'])}")
                elif sha256(limpio(x["archivo"])) != x["sha256"]:
                    errores.append(f"{e['lote']}/{c['id']}: el hash de {op} no coincide con el archivo")
    for f in (R / "web/revision").glob("*/lote.json"):
        if f.relative_to(R).as_posix() not in rutas:
            errores.append(f"{f.relative_to(R)} no está en web/revision/lotes.json")
    if errores:
        print("\n".join("✗ " + x for x in errores))
        sys.exit(1)
    print(f"OK: {len(idx['lotes'])} lotes, {total} cartas, IDs únicos, archivos y hashes correctos.")


def registrar(p):
    sel = json.loads(Path(p.archivo).read_text(encoding="utf-8"))
    if sel.get("version") != 1 or "lote" not in sel:
        sys.exit("No es un JSON del selector (version 1).")
    datos = cargar(ruta_lote(sel["lote"]))
    if not datos:
        sys.exit(f"No encuentro el lote {sel['lote']}")
    por_id = {clave_carta(c): c for c in datos["cartas"]}
    alcances = dict(x.split("=", 1) for x in p.alcance)
    reg = cargar(SELECCION)
    actuales = {clave_carta(c): c for c in reg["cartas"]}
    hechos = 0
    for e in sel["elecciones"]:
        clave = clave_carta(e)
        c = por_id.get(clave)
        if (not c or c["id"] != e["id"] or (e["opcion"] == "ninguna" and not any(c.get(op) for op in "abcd"))
                or not e.get("sha256") or huella_voto(c, e["opcion"]) != e["sha256"]):
            print(f"! {e['id']}: el voto corresponde a una imagen que ya cambió; se omite (vuelve a votar)")
            continue
        previo = actuales.get(clave)
        mismo = previo and all(previo.get(k) == v for k, v in (("lote", sel["lote"]), ("voto", e["opcion"]), ("sha256", e["sha256"])))
        # Un voto que no cambió conserva su alcance (p. ej. «concepto_…»), salvo que se indique otro.
        alcance = alcances.get(e["id"]) or (previo["alcance"] if mismo else "preferencia_visual")
        nuevo = {"id": e["id"], **({"pieza": c["pieza"]} if c.get("pieza") else {}),
                 "nombre": c["nombre"], "lote": sel["lote"], "voto": e["opcion"],
                 "alcance": alcance, "archivo": limpio(c[e["opcion"]]["archivo"]) if c.get(e["opcion"], {}).get("archivo") else None,
                 "sha256": e["sha256"], "registrado": date.today().isoformat()}
        if datos.get("etapa"):
            nuevo["etapa"] = datos["etapa"]
            if e["opcion"] in ("a", "b", "c", "d") and c.get(e["opcion"], {}).get("descripcion"):
                nuevo["guion"] = c[e["opcion"]]["descripcion"]
        if e.get("porque") and e["opcion"] == "original":
            nuevo["porque"] = e["porque"]
        if e.get("nota"):
            nuevo["nota"] = e["nota"]
        if previo and all(previo.get(k) == nuevo.get(k) for k in ("lote", "voto", "sha256", "alcance", "nota", "porque")):
            continue
        if previo:
            historial = previo.pop("historial", [])
            nuevo["historial"] = historial + [previo]
            reg["cartas"][reg["cartas"].index(previo)] = nuevo
        else:
            reg["cartas"].append(nuevo)
        actuales[clave] = nuevo
        hechos += 1
        print(f"~ {e['id']}: {nuevo['voto']} ({nuevo['alcance']})")
    for n in sel.get("notas", []):
        c = por_id.get(clave_carta(n))
        if not c or not n.get("nota"):
            continue
        reg.setdefault("notas", [])
        entrada = {"id": n["id"], **({"pieza": n["pieza"]} if n.get("pieza") else {}), "lote": sel["lote"],
                   "nota": n["nota"], "registrado": date.today().isoformat()}
        reg["notas"] = [x for x in reg["notas"] if not (x["lote"] == sel["lote"] and clave_carta(x) == clave_carta(n))] + [entrada]
        print(f"~ {n['id']}: comentario sin voto")
    guardar(SELECCION, reg)
    print(f"Registradas {hechos} elecciones del lote {sel['lote']} en fabrica/seleccion-visual.json"
          + ("" if sel.get("completo") else " · la selección exportada no estaba completa"))


def estado(p):
    fab = Fabrica()
    enc = cargar(R / "fabrica/tirajes" / p.lote / "encargo.json", {})
    datos = cargar(ruta_lote(p.lote), {"cartas": []})
    publicadas = {clave_carta(c): c for c in datos["cartas"]}
    votos = {clave_carta(c): c for c in cargar(SELECCION)["cartas"] if c["lote"] == p.lote}
    publicados = {c["id"] for c in publicadas.values()}
    ids = list(publicadas) + [i for i in enc.get("ids", []) if i not in publicados]
    if not ids:
        sys.exit(f"El lote {p.lote} no tiene encargo ni cartas publicadas.")
    print(f"Lote {p.lote} · modo {enc.get('modo', 'arte')} · {len(ids)} cartas\n")
    print("| ID | Acción | Ficha | Propuestas en entrada | En el selector | Voto registrado |\n|---|---|---|---|---|---|")
    for i in ids:
        cid = publicadas.get(i, {}).get("id", i)
        f = fab.ficha(cid)
        md = R / "fabrica/tirajes" / p.lote / f"{cid}.md"
        ficha = "falta" if not md.exists() else (f"{md.read_text(encoding='utf-8').count('(completar')} por completar" if "(completar" in md.read_text(encoding="utf-8") else "lista")
        if datos.get("guionistas") and i in publicadas:
            ficha = "guiones A–D"
        entrada = sorted(x.name for d in (R / "fabrica/entrada").glob(f"*_{i}") for x in d.iterdir() if x.suffix in (".png", ".webp", ".jpg"))
        v, c = votos.get(i), publicadas.get(i)
        voto = "—"
        if v:
            voto = v["voto"] if not c or huella_voto(c, v["voto"]) == v["sha256"] else f"{v['voto']} (la imagen cambió: votar de nuevo)"
        print(f"| {i} | {f['accion']} | {ficha} | {len(entrada) or '—'} | {'sí' if c else 'no'} | {voto} |")


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = a.add_subparsers(dest="orden", required=True)
    x = s.add_parser("estado"); x.add_argument("lote"); x.set_defaults(fn=estado)
    x = s.add_parser("agregar"); x.add_argument("lote"); x.add_argument("id"); x.add_argument("--a", required=True)
    b = x.add_mutually_exclusive_group(required=True)
    b.add_argument("--b")
    b.add_argument("--comparar", type=lambda ref: ref if re.fullmatch(r"[a-z0-9-]+:(?:[abcd]|original)", ref) else x.error("Usa --comparar LOTE:OPCIÓN"))
    b.add_argument("--solo-a", action="store_true")
    x.add_argument("--forzar", action="store_true"); x.set_defaults(fn=agregar)
    x = s.add_parser("comprobar"); x.set_defaults(fn=comprobar)
    x = s.add_parser("guiones"); x.add_argument("lote"); x.set_defaults(fn=guiones)
    x = s.add_parser("registrar"); x.add_argument("archivo")
    x.add_argument("--alcance", action="append", default=[], metavar="ID=ALCANCE",
                   help="p. ej. t4=concepto_sin_aprobacion_del_dibujo cuando el autor elige solo la idea")
    x.set_defaults(fn=registrar)
    p = a.parse_args()
    p.fn(p)


if __name__ == "__main__":
    main()
