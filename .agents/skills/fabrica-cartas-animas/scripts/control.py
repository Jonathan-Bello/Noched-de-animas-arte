"""Control de calidad obligatorio de una carta antes de publicarla en el selector.

Nació de familias-03 (nov-2026), donde el autor descartó las 40 propuestas por tres fallos de proceso:
el encargo llevaba referencias comunes en vez de las de cada carta, unas propuestas sirvieron de
referencia a otras, y nadie comparó el resultado a 58 × 88 mm con las cartas aprobadas de su familia.

  plantilla <lote> <id> [--variantes a b c d]
      Escribe fabrica/tirajes/<lote>/control/<id>.json con las referencias aprobadas de la carta
      (las de la ficha que se pueden adjuntar) y los campos de revisión vacíos.
  comprobar <lote> <id> [--img a=RUTA ...]
      Falla si el control está incompleto o si alguna regla no se cumple. Con --img verifica además
      que las imágenes revisadas son las que se van a publicar (mismo sha256).

En los controles nuevos se registra también el arte completo y la construcción de la escena.
Con --retoque se fija la base y la máscara y se comprueban los píxeles fuera de la región.

Reglas que comprueba, por variante:
  1. Referencias adjuntadas: al menos una, todas de la ficha de la carta (aprobadas o elegidas por el
     autor) y con el mismo sha256. Nunca una propuesta: nada de fabrica/entrada, fabrica/tirajes ni
     web/revision salvo el original votado que la ficha marque como utilizable.
  2. Al menos una referencia de acabado de la familia (o la versión que el autor prefirió).
  3. Hoja de revisión a 58 × 88 mm hecha con scripts/revisar.py (archivo existente).
  4. Las cartas de punto de estilo (guias/punto-de-estilo.json) adjuntadas, y los siete límites de
     referencias/estilo-simple.md revisados en las dos direcciones (ni realista ni plano).
  5. Lectura ciega escrita, acabado comparado con la familia marcado «encaja» y qa = true.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

from comun import R, Fabrica

REVISION_ARTE = ("lienzo_completo", "textura_comparada", "construccion")
FONDO = ("tipo", "espacio", "evidencia", "encuadre", "anclas", "paleta_y_luz", "profundidad", "revision")
PLANO = "guias/espacios-casona.json"

PROHIBIDO = ("fabrica/entrada/", "fabrica/tirajes/", "web/revision/")
LIMITES = ("capas_con_volumen", "textura", "detalle_objetos", "fondo", "cantidad", "adorno_calado", "luz")
CALIBRACION = {"estilo-03": ("web/revision/estilo-03/kit-a.webp", "84122dfae5118d3798f2204ce7b43d30269812a4ae5cb8298abf27ea893f0480")}
PUNTO = "guias/punto-de-estilo.json"  # cartas que el autor marcó «en el punto» (calibración); van en todo encargo
FAMILIA = ("acabado de la familia", "versión preferida por el autor", "identidad en una carta elegida")


def ruta_control(lote, cid):
    return R / "fabrica/tirajes" / lote / "control" / f"{cid}.json"


def aprobadas(cid):
    f = Fabrica().ficha(cid)
    return f, {r["ruta"]: r for r in f["referencias"] if r["usar"] and r["existe"]}


def calibracion(lote, cid):
    """Ancla adicional elegida por el autor para este tiraje."""
    if cid == "kit" or lote not in CALIBRACION:
        return {}
    ruta, sha = CALIBRACION[lote]
    archivo = R / ruta
    if not archivo.is_file() or hashlib.sha256(archivo.read_bytes()).hexdigest() != sha:
        sys.exit(f"Falta la versión de calibración elegida para {lote}: {ruta}")
    return {ruta: {"ruta": ruta, "sha256": sha, "funciones": ["ejemplo de calibración del autor"]}}


def plantilla(p):
    f, refs = aprobadas(p.id)
    refs.update(calibracion(p.lote, p.id))
    for r in punto_de_estilo(f.get("tipo")) or []:  # las anclas de estilo de su familia van en todo encargo
        refs.setdefault(r, {"ruta": r, "sha256": None, "funciones": ["punto de estilo"]})
    destino = ruta_control(p.lote, p.id)
    if destino.exists() and not p.forzar:
        sys.exit(f"Ya existe {destino.relative_to(R)}; usa --forzar para rehacerlo.")
    datos = {
        "id": p.id, "nombre": f["nombre"], "familia": f["familia"],
        "lectura_clave": f["lectura_clave"],
        "referencias_disponibles": [{"ruta": r["ruta"], "sha256": r["sha256"], "funciones": r["funciones"]} for r in refs.values()],
        "hoja_58x88": "",
        "modo": "retoque" if p.retoque else "propuesta",
        "variantes": {op: {"guion": "", "adjuntadas": list(refs), "imagen_sha256": "", "lectura_ciega": "",
                           "acabado": "", "limites": {k: False for k in LIMITES}, "observaciones": "", "qa": False} for op in p.variantes},
    }
    for v in datos["variantes"].values():
        v["revision_arte"] = dict.fromkeys(REVISION_ARTE, "")
        v["fondo"] = dict.fromkeys(FONDO, "")
        if p.retoque:
            v["retoque"] = {k: {"ruta": "", "sha256": ""} for k in ("base", "mascara")}
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Escrito {destino.relative_to(R)}. Adjunta al generador solo las rutas de «adjuntadas» y después:")
    print(f"  python3 .agents/skills/fabrica-cartas-animas/scripts/revisar.py {p.id} --a A.png --b B.png --salida web/revision/{p.lote}/hojas/{p.id}-58x88.webp")


def punto_de_estilo(tipo=None):
    """Anclas de estilo de la familia de la carta (campo «tipos»); si ninguna coincide, las «general»."""
    p = R / PUNTO
    if not p.is_file():
        return None
    refs = json.loads(p.read_text(encoding="utf-8"))["referencias"]
    propias = [x["ruta"] for x in refs if tipo and tipo in x.get("tipos", [])]
    return propias or [x["ruta"] for x in refs if x.get("general")] or [x["ruta"] for x in refs]


def comprobar_retoque(variante, resultado):
    from validar_retoque import verificar_retoque

    if not resultado:
        raise ValueError("pasa el PNG final con --img para comprobar el retoque")
    archivos = []
    for nombre in ("base", "mascara"):
        dato = (variante.get("retoque") or {}).get(nombre) or {}
        ruta = dato.get("ruta")
        if not ruta or not dato.get("sha256"):
            raise ValueError(f"falta la ruta o el SHA-256 de {nombre}")
        archivo = R / ruta
        if hashlib.sha256(archivo.read_bytes()).hexdigest() != dato["sha256"]:
            raise ValueError(f"el SHA-256 de {nombre} difiere del registrado")
        archivos.append(archivo)
    verificar_retoque(archivos[0], resultado, archivos[1])


def errores_fondo(fondo, modo):
    if not isinstance(fondo, dict):
        return ["el fondo debe describirse con los campos de la plantilla"]
    faltan = [k for k in FONDO if not isinstance(fondo.get(k), str) or not fondo[k].strip()]
    if faltan:
        return ["falta describir el fondo: " + ", ".join(faltan)]
    tipo = fondo["tipo"]
    if tipo == "casona":
        espacios = json.loads((R / PLANO).read_text(encoding="utf-8"))["espacios"]
        if fondo["espacio"] not in {e["id"] for e in espacios}:
            return [f"el lugar {fondo['espacio']} no figura en el plano de la casona"]
    elif tipo == "base_elegida" and modo != "retoque":
        return ["solo un retoque puede conservar el fondo exacto de la base elegida"]
    elif tipo not in ("base_elegida", "exterior", "evocacion"):
        return ["tipo de fondo inválido: usa casona, exterior, evocacion o base_elegida"]
    return []


def errores(lote, cid, imgs=None):
    destino = ruta_control(lote, cid)
    if not destino.is_file():
        return [f"falta el control {destino.relative_to(R)} (crea la plantilla con control.py plantilla {lote} {cid})"]
    c = json.loads(destino.read_text(encoding="utf-8"))
    f, refs = aprobadas(cid)
    ancla = calibracion(lote, cid)
    refs.update(ancla)
    mal = []
    punto = punto_de_estilo(f.get("tipo"))
    if punto is None:
        mal.append(f"falta {PUNTO}: el autor aún no marcó las cartas «en el punto» de estilo")
    else:
        for r in punto:  # sin pisar las funciones que la carta ya le da (p. ej. acabado de la familia)
            e = refs.setdefault(r, {"ruta": r, "funciones": []})
            e["funciones"] = e["funciones"] + ["punto de estilo"]
    hoja = c.get("hoja_58x88") or ""
    if not hoja or not (R / hoja).is_file():
        mal.append("falta la hoja de revisión a 58 × 88 mm (scripts/revisar.py --salida)")
    variantes = c.get("variantes", {})
    for op in sorted((imgs or {}).keys() - variantes.keys()):
        mal.append(f"{op.upper()}: falta el control de la imagen a publicar")
    for op, v in sorted(variantes.items()):
        pre = f"{op.upper()}:"
        adj = v.get("adjuntadas") or []
        if not set(ancla) <= set(adj):
            mal.append(f"{pre} falta el ejemplo de calibración elegido para {lote}")
        if not adj:
            mal.append(f"{pre} no anota qué referencias se adjuntaron")
        for ruta in adj:
            if ruta.startswith(PROHIBIDO) and ruta not in refs:
                mal.append(f"{pre} usa una propuesta como referencia ({ruta}); solo valen cartas aprobadas")
            elif ruta not in refs:
                mal.append(f"{pre} {ruta} no es referencia aprobada de esta carta (ver ficha.py {cid})")
        if punto and not set(punto) <= set(adj):
            mal.append(f"{pre} faltan adjuntar las cartas de punto de estilo: {', '.join(sorted(set(punto) - set(adj)))}")
        if adj and not any(any(fn in FAMILIA for fn in refs[r]["funciones"]) for r in adj if r in refs):
            mal.append(f"{pre} ninguna referencia de acabado de la familia")
        if not (v.get("lectura_ciega") or "").strip():
            mal.append(f"{pre} falta la lectura ciega (qué se entiende con el título tapado)")
        if (v.get("acabado") or "").strip().lower() != "encaja":
            mal.append(f"{pre} el acabado no está marcado «encaja» con su familia")
        lim = v.get("limites") or {}
        faltan = [k for k in LIMITES if lim.get(k) is not True]
        if faltan:
            mal.append(f"{pre} no cumple o no revisó los límites de estilo simple: {', '.join(faltan)} (dos direcciones: ni realista ni plano; referencias/estilo-simple.md)")
        if v.get("qa") is not True:
            mal.append(f"{pre} qa no está aprobado")
        if c.get("modo"):
            revision = v.get("revision_arte") or {}
            for k in REVISION_ARTE:
                if not isinstance(revision.get(k), str) or not revision[k].strip():
                    mal.append(f"{pre} falta documentar {k}")
        if "fondo" in v:
            mal.extend(f"{pre} {e}" for e in errores_fondo(v["fondo"], c.get("modo")))
        if c.get("modo") == "retoque":
            try:
                comprobar_retoque(v, (imgs or {}).get(op))
            except (OSError, ValueError) as exc:
                mal.append(f"{pre} {exc}")
        if imgs and op in imgs:
            h = hashlib.sha256(Path(imgs[op]).read_bytes()).hexdigest()
            if v.get("imagen_sha256") != h:
                mal.append(f"{pre} la imagen a publicar no es la revisada (sha256 distinto)")
    return mal


def comprobar(p):
    imgs = dict(x.split("=", 1) for x in p.img)
    mal = errores(p.lote, p.id, imgs)
    if mal:
        sys.exit(f"{p.id}: control incompleto\n- " + "\n- ".join(mal))
    print(f"{p.id}: control completo")


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = a.add_subparsers(required=True)
    x = s.add_parser("plantilla"); x.add_argument("lote"); x.add_argument("id")
    x.add_argument("--variantes", nargs="+", default=["a", "b"], choices=list("abcd")); x.add_argument("--forzar", action="store_true")
    x.add_argument("--retoque", action="store_true", help="Exige máster, máscara y preservación de píxeles fuera de la región")
    x.set_defaults(fn=plantilla)
    x = s.add_parser("comprobar"); x.add_argument("lote"); x.add_argument("id"); x.add_argument("--img", action="append", default=[], metavar="OP=RUTA")
    x.set_defaults(fn=comprobar)
    p = a.parse_args()
    p.fn(p)


if __name__ == "__main__":
    main()
