"""Genera los tabloides y las ilustraciones individuales de la Edición 03."""
from collections import defaultdict
from functools import lru_cache
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import json

import pymupdf
from PIL import Image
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


def hojas_por_reverso(edicion):
    grupos = defaultdict(list)
    componentes = []
    for c in edicion["cartas"]:
        piezas = componentes if c["tipo"] == "componente" else grupos[c["reverso"]]
        piezas.extend([c] * c["cantidad"])
    hojas = []
    for r in edicion["reversos"]:
        piezas = grupos.pop(r["id"], [])
        nombre = r["nombre"].removesuffix(" (reverso)")
        hojas.extend((nombre, piezas[i:i + POR_HOJA], r) for i in range(0, len(piezas), POR_HOJA))
    if grupos:
        raise ValueError(f"Reversos desconocidos: {', '.join(grupos)}")
    hojas.extend(("Tarjetas de cordura", componentes[i:i + POR_HOJA], None) for i in range(0, len(componentes), POR_HOJA))
    if sum(len(piezas) for _, piezas, _ in hojas) != edicion["totales"]["piezas"]:
        raise ValueError("El total de la tirada no coincide con el manifiesto")
    return hojas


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


def imagen_impresion(path):
    if path.suffix == ".svg":
        with pymupdf.open(stream=path.read_bytes(), filetype="svg") as svg:
            raster = svg[0].get_pixmap(dpi=300, alpha=False)
            im = Image.frombytes("RGB", (raster.width, raster.height), raster.samples)
    else:
        with Image.open(path) as original:
            im = sumar_sangrado(original.convert("RGB"))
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


def generar_tabloides(edicion, raiz, ruta_recurso, destino):
    imagen = lru_cache(maxsize=None)(imagen_impresion)
    hojas = hojas_por_reverso(edicion)
    canvas = Canvas(str(destino), pagesize=TAMANO_TABLOIDE, pageCompression=1)
    canvas.setTitle(f"Noche de Ánimas · Edición {edicion['numero']:02d} · Tabloide")
    canvas.setSubject(f"Revisión de arte {edicion['revision_arte']} · {edicion['totales']['piezas']} piezas")
    w, h = TAMANO_TABLOIDE
    paginas = 0
    for n, (grupo, piezas, reverso) in enumerate(hojas, 1):
        for vuelta in (False, True) if reverso else (False,):
            lado = "REVERSO" if vuelta else "FRENTE"
            canvas.setFillColorRGB(.16, .13, .16)
            canvas.setStrokeColorRGB(.21, .18, .21)
            canvas.setFont("Helvetica-Bold", 10)
            canvas.drawString(12 * mm, h - 13 * mm, f"NOCHE DE ÁNIMAS · {grupo.upper()}")
            canvas.drawRightString(w - 12 * mm, h - 13 * mm, f"{n:02d}/{len(hojas):02d} · {lado} · {len(piezas)} piezas")
            canvas.setLineWidth(.23)
            for i, carta in enumerate(piezas):
                if vuelta:
                    ruta = ruta_recurso("reversos", reverso["id"], reverso["arte"])
                else:
                    ruta = ruta_recurso("frentes", carta["id"], carta["frente"])
                x, y = posicion(i, vuelta)
                canvas.drawImage(imagen(raiz / ruta), x-SANGRADO, y-SANGRADO,
                                 width=ANCHO+2*SANGRADO, height=ALTO+2*SANGRADO)
                marcas(canvas, x, y)
            canvas.setFont("Helvetica", 8)
            modo = "Dúplex por borde largo" if reverso else "Solo frente"
            canvas.drawCentredString(w / 2, 13 * mm, f"11 × 17 pulg. · Corte 58 × 88 mm · Sangrado 3 mm · Escala 100 % · {modo}")
            canvas.showPage()
            paginas += 1
    canvas.save()
    print(f"Tabloide 03: {len(hojas)} hojas, {paginas} páginas y {edicion['totales']['piezas']} piezas")
