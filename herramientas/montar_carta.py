"""Monta la ilustración de un rol sobre su frente previo para revisión a 58 × 88 mm."""
import argparse
import base64
import hashlib
import io
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from lotes_arte import INDICE, R, cargar, guardar

LOTE = "montaje-01"
CARPETA = R / "web/revision" / LOTE
ROLES = R / "catalogo/ilustraciones_roles_aprobadas.json"


def png_embebido(ruta):
    with Image.open(ruta) as imagen:
        contenido = io.BytesIO()
        imagen.convert("RGB").save(contenido, format="PNG")
    return base64.b64encode(contenido.getvalue()).decode("ascii")


def montar(base, ilustracion, salida):
    # Los frentes previos tienen 580 × 880 px. El recorte mantiene título,
    # emblema, filete y leyenda preexistentes, y solo sustituye el arte interior.
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
 width="58mm" height="88mm" viewBox="0 0 580 880">
 <defs><clipPath id="arte"><rect x="20" y="88" width="540" height="704"/></clipPath></defs>
 <image width="580" height="880" xlink:href="data:image/png;base64,{png_embebido(base)}"/>
 <image x="20" y="88" width="540" height="704" preserveAspectRatio="xMidYMid slice"
 clip-path="url(#arte)" xlink:href="data:image/png;base64,{png_embebido(ilustracion)}"/>
</svg>"""
    with tempfile.TemporaryDirectory() as tmp:
        entrada = Path(tmp) / "carta.svg"
        render = Path(tmp) / "carta.png"
        entrada.write_text(svg, encoding="utf-8")
        subprocess.run(["inkscape", str(entrada), "--export-width=580", f"--export-filename={render}"], check=True)
        with Image.open(render) as imagen:
            imagen.convert("RGB").save(salida, format="WEBP", quality=88, method=6)


def opcion(ruta, etiqueta):
    h = hashlib.sha256(ruta.read_bytes()).hexdigest()
    return {"archivo": f"{ruta.relative_to(R)}?v={h[:10]}", "sha256": h, "etiqueta": etiqueta}


def main():
    argparse.ArgumentParser(description=__doc__).parse_args()
    roles = cargar(ROLES)
    cartas = cargar(R / "fabrica/catalogo_juego.json")["cartas"]
    CARPETA.mkdir(parents=True, exist_ok=True)
    propuestas = []
    for carta in cartas:
        cid = carta["id"]
        if cid not in roles and cid != "rol_manifestar":
            continue
        frente = R / "web/mesa/cartas" / f"{cid}.webp"
        if cid == "rol_manifestar":
            salida = R / "web/mesa/cartas/rol_manifestar_original.webp"
        else:
            ficha = roles[cid]
            ilustracion = R / ficha["ilustracion"]
            if hashlib.sha256(ilustracion.read_bytes()).hexdigest() != ficha["sha256"]:
                raise ValueError(f"{cid}: la ilustración difiere de la aprobada")
            salida = CARPETA / f"{cid}-a.webp"
            montar(frente, ilustracion, salida)
        propuestas.append({
            "id": cid, "nombre": carta["nombre"], "familia": "Montaje para revisar",
            "reverso": carta["reverso"], "una_propuesta": True,
            "a": opcion(salida, "Frente con la ilustración aprobada"),
            "original": opcion(frente, "Frente anterior"),
        })
    ruta = CARPETA / "lote.json"
    guardar(ruta, {"lote": LOTE, "cartas": propuestas})
    indice = cargar(INDICE)
    if not any(lote["lote"] == LOTE for lote in indice["lotes"]):
        indice["lotes"].insert(0, {"lote": LOTE, "titulo": "Montaje 01 · 9 cartas", "ruta": str(ruta.relative_to(R))})
        guardar(INDICE, indice)


if __name__ == "__main__":
    main()
