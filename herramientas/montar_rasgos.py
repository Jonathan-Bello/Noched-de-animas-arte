"""Monta los ocho rasgos v7 desde sus PNG aprobados y actualiza la edici�n 03."""
from argparse import ArgumentParser
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps


REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "sitio/scripts"))
from ediciones import bytes_verificados  # noqa: E402

CATALOGO = REPO / "fabrica/catalogo_juego.json"
EDICION = REPO / "web/ediciones/03.json"
MAESTROS = REPO / "web/miniaturas/rasgos-v7"
FRENTES = REPO / "web/ediciones/03/frentes"
REVERSO = REPO / "web/revision/rasgos-v7/rasgo_reverso.webp"
ICONO = REPO / "iconos/cartas/svg/rasgo.svg"
BASE_REVERSO = REPO / "web/revision/rasgos-v7/base-reverso.png"
APROBACIONES = REPO / "catalogo/aprobaciones.json"
CANON = REPO / "catalogo/canon.cartas.json"
ANCHO, ALTO = 580, 880
CREMA = "#f1dfaa"
CIRUELA = "#2c142a"
TINTA = "#2c190f"
APROBACION = "rasgos-v7-arte-autorizado"


def leer(ruta):
    return json.loads(ruta.read_text(encoding="utf-8"))


def json_guardar(ruta, dato):
    ruta.write_text(json.dumps(dato, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def recurso(ruta):
    return {"archivo": ruta.relative_to(REPO).as_posix(),
            "sha256": sha256(ruta.read_bytes()).hexdigest()}


def webp(ruta, imagen):
    ruta.parent.mkdir(parents=True, exist_ok=True)
    imagen.save(ruta, "WEBP", quality=92, method=6)


def icono(tamano):
    lienzo = Image.new("RGBA", (tamano, tamano), (0, 0, 0, 0))
    d = ImageDraw.Draw(lienzo)
    c = CREMA
    cir = CIRUELA
    d.polygon([(tamano/2,1),(tamano-1,tamano/2),(tamano/2,tamano-1),(1,tamano/2)], fill=c)
    d.ellipse((tamano*.27,tamano*.25,tamano*.73,tamano*.72), fill=cir)
    d.polygon([(tamano*.34,tamano*.5),(tamano*.4,tamano*.39),(tamano*.46,tamano*.5)], fill=c)
    d.polygon([(tamano*.54,tamano*.5),(tamano*.6,tamano*.39),(tamano*.66,tamano*.5)], fill=c)
    d.polygon([(tamano*.32,tamano*.56),(tamano*.42,tamano*.64),(tamano*.5,tamano*.57),(tamano*.59,tamano*.64),(tamano*.68,tamano*.55),(tamano*.64,tamano*.72),(tamano*.37,tamano*.72)], fill=c)
    return lienzo


def parrafo(lienzo, texto, carpeta_fuentes):
    dibujar = ImageDraw.Draw(lienzo)
    for tamano in range(19, 14, -1):
        fuente = ImageFont.truetype(str(carpeta_fuentes / "DejaVuSerif.ttf"), tamano)
        lineas = [""]
        for palabra in texto.split():
            candidata = f"{lineas[-1]} {palabra}".strip()
            if dibujar.textlength(candidata, font=fuente) <= 478:
                lineas[-1] = candidata
            else:
                lineas.append(palabra)
        if len(lineas) <= 4:
            paso = tamano + 3
            y = 804 - (len(lineas) - 1) * paso / 2
            for linea in lineas:
                dibujar.text((290, y), linea, font=fuente, fill=TINTA, anchor="mm")
                y += paso
            return
    raise ValueError(f"El texto no cabe en la carta: {texto}")


def montar_frente(arte, plantilla, carta, fuentes):
    lienzo = plantilla.copy()
    dibujar = ImageDraw.Draw(lienzo)
    dibujar.rectangle((22, 23, 557, 88), fill=CIRUELA)
    dibujar.rectangle((22, 730, 557, 851), fill=CREMA)
    centro_y = 0.08 if carta["id"] == "rasgo_constante" else 0.48
    lienzo.paste(ImageOps.fit(arte, (536, 641), Image.Resampling.LANCZOS, centering=(0.5, centro_y)), (22, 89))
    marca = icono(41)
    lienzo.paste(marca, (40, 29), marca)
    titulo = ImageFont.truetype(str(fuentes / "DejaVuSerif-Bold.ttf"), 40)
    familia = ImageFont.truetype(str(fuentes / "DejaVuSerif.ttf"), 17)
    dibujar.text((95, 53), carta["nombre"], font=titulo, fill=CREMA, anchor="lm")
    dibujar.text((290, 744), carta["familia_rasgo"], font=familia, fill=TINTA, anchor="mm")
    parrafo(lienzo, carta["uso"], fuentes)
    return lienzo


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("fuentes", type=Path, help="Carpeta con los ocho rasgo_<id>.png aprobados")
    parser.add_argument("--fuentes-tipograficas", type=Path, default=Path("/usr/share/fonts/truetype/dejavu"))
    args = parser.parse_args()
    catalogo = leer(CATALOGO)
    edicion = leer(EDICION)
    canon = leer(CANON)
    aprobaciones = leer(APROBACIONES)
    rasgos = [carta for carta in catalogo["cartas"] if carta["tipo"] == "rasgo"]
    if len(rasgos) != 8 or any(c["cantidad"] != 1 or c["reverso"] != "rasgo_reverso" for c in rasgos):
        raise ValueError("El cat�logo v7 debe contener ocho rasgos de una copia y un reverso com�n")
    artes = {}
    for carta in rasgos:
        ruta = args.fuentes / f'{carta["id"]}.png'
        with Image.open(ruta) as original:
            if original.format != "PNG" or original.width < ANCHO or original.height < ALTO:
                raise ValueError(f"Se requiere el PNG aprobado de resoluci�n suficiente: {ruta}")
            artes[carta["id"]] = ImageOps.exif_transpose(original).convert("RGB")

    vigentes = {carta["id"]: carta for carta in catalogo["cartas"]}
    previas = {carta["id"]: carta for carta in edicion["cartas"] if carta["tipo"] != "rasgo"}
    if set(vigentes) - set(previas) != set(artes) or set(previas) - set(vigentes) - {"radio", "tablilla"}:
        raise ValueError("Hay m�s altas o bajas en el cat�logo v7; revisar antes de montar la edici�n")
    with Image.open(BytesIO(bytes_verificados(previas["rol_detective"]["frente"]))) as original:
        plantilla = original.convert("RGB")
        if plantilla.size != (ANCHO, ALTO):
            raise ValueError("La plantilla de montaje debe medir 580 � 880")
    con_marco = {c["id"]: montar_frente(artes[c["id"]], plantilla, c, args.fuentes_tipograficas) for c in rasgos}
    with Image.open(BASE_REVERSO) as original:
        vuelta = ImageOps.fit(original.convert("RGB"), (ANCHO, ALTO), Image.Resampling.LANCZOS)
    sello = icono(96)
    vuelta.paste(sello, ((ANCHO - sello.width) // 2, (ALTO - sello.height) // 2), sello)
    webp(REVERSO, vuelta)

    registros = []
    extras = []
    for carta in rasgos:
        cid = carta["id"]
        frente = FRENTES / f"{cid}.webp"
        maestro = MAESTROS / f"{cid}.webp"
        webp(frente, con_marco[cid])
        webp(maestro, ImageOps.fit(artes[cid], (ANCHO, ALTO), Image.Resampling.LANCZOS))
        datos = recurso(maestro)
        campos = ("id", "nombre", "tipo", "mazo", "cantidad", "reverso", "expansion", "familia_rasgo", "uso")
        registro = {campo: carta[campo] for campo in campos}
        registro.update(estado="ilustracion_aprobada_montada", frente=recurso(frente), ilustracion=datos)
        registros.append(registro)
        extras.append({"id": cid, "alcance": "arte_sin_marco", "objeto": datos["archivo"],
                       "sha256": datos["sha256"], "aprobacion": APROBACION})

    antes = any(c["tipo"] == "rasgo" for c in edicion["cartas"])
    cartas = [dict(previas[cid], uso=vigentes[cid]["uso"]) for cid in previas if cid in vigentes]
    cartas.extend(registros)
    reversos = [r for r in edicion["reversos"] if r["id"] != "rasgo_reverso"]
    reversos.append({"id": "rasgo_reverso", "nombre": "Rasgos del �nima", "arte": recurso(REVERSO)})
    piezas = sum(c["cantidad"] for c in cartas)
    if piezas != catalogo["totales"]["cartas_fisicas"]:
        raise ValueError(f"Total de edici�n inesperado: {piezas}")
    edicion.update(cartas=cartas, reversos=reversos, juego=catalogo["juego"],
                   revision_arte=edicion["revision_arte"] + (0 if antes else 1))
    fuentes_v7 = BASE_REVERSO.parent
    edicion["reglamento"] = recurso(fuentes_v7 / "reglamento.html")
    edicion["estilos_reglamento"] = recurso(fuentes_v7 / "consulta.css")
    edicion["totales"].update(frentes=len(cartas), piezas=piezas, reversos=len(reversos))
    canon["extras_aprobados"] = [c for c in canon["extras_aprobados"] if c["id"] not in artes] + extras
    aprobaciones["registros"] = [a for a in aprobaciones["registros"] if a["id"] != APROBACION]
    aprobaciones["registros"].append({
        "id": APROBACION, "alcance": "arte_sin_marco", "estado": "aprobado", "fecha": "2026-12-11",
        "evidencia": "El autor autoriz� subir las ocho ilustraciones revisadas de Rasgos del �nima.",
        "artes": [{"id": c["id"], "sha256": c["sha256"]} for c in extras],
    })
    json_guardar(EDICION, edicion)
    json_guardar(CANON, canon)
    json_guardar(APROBACIONES, aprobaciones)
    print(f"{len(rasgos)} rasgos y un reverso montados. Edici�n 03: {piezas} piezas.")


if __name__ == "__main__":
    main()


