"""Genera los tabloides y las ilustraciones individuales de la Edición 03."""
from base64 import b64encode
from functools import lru_cache
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from itertools import cycle
import json
import re

import pymupdf
from PIL import Image, ImageOps
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas


TAMANO_TABLOIDE = (11 * 72, 17 * 72)
ANCHO, ALTO = 58 * mm, 88 * mm
SANGRADO = 3 * mm
SEPARACION = 9 * mm
COLUMNAS, FILAS = 4, 4
POR_HOJA = COLUMNAS * FILAS
CAJA_ARTE = (22, 90, 558, 788)
CAJA_FRENTE = (580, 880)
CAJA_MONTAJE = (20, 88, 560, 792)
INVESTIGADORES = (
    ("ines", "Inés"), ("rafael", "Rafael"), ("tomas", "Tomás"),
    ("amalia", "Amalia"), ("mateo", "Padre Mateo"),
)


def generar_arte(edicion, raiz, obtener, ruta_recurso):
    """Publica fuentes verificadas o recupera el área ilustrada del frente."""
    salida = raiz / "recursos" / "arte"
    salida.mkdir(parents=True, exist_ok=True)
    inventario = {}
    for carta in edicion["cartas"]:
        cid = carta["id"]
        fuente = carta.get("ilustracion")
        if fuente:
            datos = obtener(fuente)
            origen = "independiente"
            with Image.open(BytesIO(datos)) as original:
                if original.format != "WEBP":
                    bufer = BytesIO()
                    original.save(bufer, "WEBP", lossless=True, method=4)
                    datos = bufer.getvalue()
        elif carta["tipo"] in {"consulta", "componente"}:
            inventario[cid] = {"origen": "tipografico"}
            continue
        else:
            arte_frente = raiz / ruta_recurso("frentes", cid, carta["frente"])
            with Image.open(arte_frente) as frente:
                if frente.size != CAJA_FRENTE:
                    raise ValueError(f"Formato inesperado para recuperar el arte de {cid}: {frente.size}")
                bufer = BytesIO()
                frente.crop(CAJA_ARTE).save(bufer, "WEBP", lossless=True, method=4)
            datos = bufer.getvalue()
            fuente = carta["frente"]
            origen = "recorte"
        meta = {
            "origen": origen,
            "archivo": f"recursos/arte/{cid}.webp",
            "sha256": sha256(datos).hexdigest(),
            "fuente": fuente["archivo"],
            "sha256_fuente": fuente["sha256"],
        }
        with Image.open(BytesIO(datos)) as imagen:
            formato, (ancho, alto) = imagen.format, imagen.size
            imagen.verify()
        if formato != "WEBP":
            raise ValueError(f"La ilustración de {cid} no es WebP")
        (salida / f"{cid}.webp").write_bytes(datos)
        inventario[cid] = dict(meta, ancho=ancho, alto=alto)
    (raiz / "arte.json").write_text(json.dumps(inventario, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def generar_cordura(edicion, raiz, retratos, ruta_recurso):
    """Monta los cinco retratos sobre la plantilla vigente de la escala."""
    cordura = next(c for c in edicion["cartas"] if c["id"] == "cordura")
    plantilla = (raiz / ruta_recurso("frentes", "cordura", cordura["frente"])).read_text(encoding="utf-8")
    salida = raiz / "recursos" / "cordura"
    salida.mkdir(parents=True, exist_ok=True)
    piezas = []
    for id_, nombre in INVESTIGADORES:
        frente = f"recursos/cordura/{id_}.svg"
        vuelta = f"recursos/cordura/{id_}-retrato.webp"
        retrato = (retratos / f"inv_{id_}.webp").read_bytes()
        with Image.open(BytesIO(retrato)) as original:
            original.thumbnail((410, 706))
            png = BytesIO()
            original.save(png, format="PNG")
        imagen = (f'<g id="ilustracion"><image href="data:image/png;base64,{b64encode(png.getvalue()).decode()}"'
                  ' x="3.2" y="11.7" width="40.8" height="70.6" preserveAspectRatio="xMidYMax slice"'
                  ' clip-path="url(#zonaIlus)"/></g>')
        svg, n = re.subn(r'<g id="ilustracion">.*?</g>', lambda _: imagen, plantilla, flags=re.S)
        if n != 1:
            raise ValueError("No se encontró la zona de retrato de Cordura")
        svg = svg.replace(">Cordura</text>", f">Cordura · {nombre}</text>")
        (raiz / frente).write_text(svg, encoding="utf-8")
        (raiz / vuelta).write_bytes(retrato)
        piezas.append((frente, vuelta))
    return piezas, cordura["cantidad"]


def planificar(edicion, corduras, cantidad_cordura, ruta_recurso):
    reversos = {b["id"]: b["arte"] for b in edicion["reversos"]}
    piezas = []
    for c in edicion["cartas"]:
        if c["id"] == "cordura":
            continue
        frente = ruta_recurso("frentes", c["id"], c["frente"])
        vuelta = ruta_recurso("reversos", c["reverso"], reversos[c["reverso"]])
        piezas.extend([(frente, vuelta, False)] * c["cantidad"])
    retratos = cycle(corduras)
    piezas.extend((*next(retratos), False) for _ in range(cantidad_cordura))
    if len(piezas) != edicion["totales"]["piezas"]:
        raise ValueError("El total de la tirada no coincide con el manifiesto")
    piezas.extend((*next(retratos), True) for _ in range(-len(piezas) % POR_HOJA))
    return [piezas[n:n + POR_HOJA] for n in range(0, len(piezas), POR_HOJA)]


def sumar_sangrado(imagen):
    """Extiende el borde original hasta el margen que se elimina al cortar."""
    w, h = imagen.size
    bx, by = round(w * SANGRADO / ANCHO), round(h * SANGRADO / ALTO)
    salida = Image.new("RGB", (w + bx * 2, h + by * 2))
    salida.paste(imagen, (bx, by))
    for x, destino in ((0, 0), (w - 1, bx + w)):
        salida.paste(imagen.crop((x, 0, x + 1, h)).resize((bx, h)), (destino, by))
    for y, destino in ((by, 0), (by + h - 1, by + h)):
        borde = salida.crop((0, y, salida.width, y + 1))
        salida.paste(borde.resize((salida.width, by)), (0, destino))
    return salida


def montar_arte_para_impresion(frente, path):
    x0, y0, x1, y1 = CAJA_MONTAJE
    con_marco = frente.resize((CAJA_FRENTE[0] * 2, CAJA_FRENTE[1] * 2), Image.Resampling.LANCZOS)
    with Image.open(path) as original:
        destino = ((x1 - x0) * 2, (y1 - y0) * 2)
        if original.width < destino[0] or original.height < destino[1]:
            raise ValueError(f"Falta resolución nativa para montar {path.name}")
        con_marco.paste(ImageOps.fit(original.convert("RGB"), destino), (x0 * 2, y0 * 2))
    return con_marco


def imagen_impresion(path, arte=None):
    if path.suffix == ".svg":
        with pymupdf.open(stream=path.read_bytes(), filetype="svg") as svg:
            raster = svg[0].get_pixmap(dpi=300, alpha=False)
            im = Image.frombytes("RGB", (raster.width, raster.height), raster.samples)
    else:
        with Image.open(path) as original:
            im = original.convert("RGB")
        if arte is not None:
            im = montar_arte_para_impresion(im, arte)
        if path.stem.endswith("-retrato"):
            im = ImageOps.fit(im, CAJA_FRENTE, centering=(.5, .25))
        im = sumar_sangrado(im)
    datos = BytesIO()
    im.save(datos, "JPEG", quality=96, subsampling=0, optimize=True)
    datos.seek(0)
    return ImageReader(datos)


def posicion(numero, vuelta):
    fila, columna = divmod(numero, COLUMNAS)
    if vuelta:
        columna = COLUMNAS - columna - 1
    w, h = TAMANO_TABLOIDE
    x0 = (w - ANCHO * COLUMNAS - SEPARACION * (COLUMNAS - 1)) / 2
    y0 = (h - ALTO * FILAS - SEPARACION * (FILAS - 1)) / 2
    return x0 + columna * (ANCHO + SEPARACION), h - y0 - ALTO - fila * (ALTO + SEPARACION)


def marcas(canvas, x, y):
    h = 3.25 * mm
    l = 1 * mm
    for a, dx in ((x, -1), (x + ANCHO, 1)):
        for b, dy in ((y, -1), (y + ALTO, 1)):
            canvas.line(a + dx * h, b, a + dx * (h + l), b)
            canvas.line(a, b + dy * h, a, b + dy * (h + l))


def generar_tabloides(edicion, raiz, ruta_recurso, destino, retratos):
    imagen = lru_cache(maxsize=None)(imagen_impresion)
    corduras, cantidad_cordura = generar_cordura(edicion, raiz, retratos, ruta_recurso)
    hojas = planificar(edicion, corduras, cantidad_cordura, ruta_recurso)
    artes = {
        ruta_recurso("frentes", c["id"], c["frente"]): raiz / "recursos" / "arte" / f'{c["id"]}.webp'
        for c in edicion["cartas"] if c.get("arte_montado_para_impresion")
    }
    canvas = Canvas(str(destino), pagesize=TAMANO_TABLOIDE, pageCompression=1)
    canvas.setTitle(f"Noche de Ánimas · Edición {edicion['numero']:02d} · Tabloide")
    canvas.setSubject(f"Revisión de arte {edicion['revision_arte']} · {edicion['totales']['piezas']} piezas")
    w, h = TAMANO_TABLOIDE
    paginas = 0
    for n, piezas in enumerate(hojas, 1):
        recambios = sum(extra for _, _, extra in piezas)
        for vuelta in (False, True):
            lado = "REVERSO" if vuelta else "FRENTE"
            canvas.setFillColorRGB(.16, .13, .16)
            canvas.setStrokeColorRGB(.21, .18, .21)
            canvas.setFont("Helvetica-Bold", 10)
            canvas.drawString(12 * mm, h - 13 * mm, "NOCHE DE ÁNIMAS · EDICIÓN 03")
            canvas.drawRightString(w - 12 * mm, h - 13 * mm, f"{n:02d}/{len(hojas):02d} · {lado}")
            canvas.setLineWidth(.23)
            for i, (frente, reverso, extra) in enumerate(piezas):
                ruta = reverso if vuelta else frente
                x, y = posicion(i, vuelta)
                canvas.drawImage(imagen(raiz / ruta, artes.get(ruta) if not vuelta else None), x-SANGRADO, y-SANGRADO,
                                 width=ANCHO+2*SANGRADO, height=ALTO+2*SANGRADO)
                marcas(canvas, x, y)
                if extra:
                    canvas.setFont("Helvetica", 5)
                    canvas.drawCentredString(x + ANCHO / 2, y - 4.2 * mm, "RECAMBIO DE CORDURA")
            canvas.setFont("Helvetica", 8)
            nota = f" · {recambios} recambios" if recambios else ""
            canvas.drawCentredString(w / 2, 13 * mm, f"11 × 17 pulg. · Corte 58 × 88 mm · Sangrado 3 mm · Escala 100 % · Dúplex borde largo{nota}")
            canvas.showPage()
            paginas += 1
    canvas.save()
    print(f"Tabloide 03: {len(hojas)} hojas, {paginas} páginas y {edicion['totales']['piezas']} piezas")
