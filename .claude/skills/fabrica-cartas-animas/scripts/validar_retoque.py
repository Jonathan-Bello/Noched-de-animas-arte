"""Comprueba que un PNG editado cambie píxeles solo dentro de la máscara autorizada."""
from PIL import Image, ImageChops


def verificar_retoque(base, editada, mascara):
    with Image.open(base) as original, Image.open(editada) as resultado, Image.open(mascara) as zona:
        if resultado.format != "PNG" or zona.format != "PNG":
            raise ValueError("el retoque y la máscara deben guardarse en PNG")
        if original.size != resultado.size or original.size != zona.size:
            raise ValueError("la base, el retoque y la máscara deben compartir dimensiones")
        if original.info.get("icc_profile") != resultado.info.get("icc_profile"):
            raise ValueError("el perfil de color del retoque difiere de la base")
        if zona.mode not in ("1", "L"):
            raise ValueError("la máscara debe ser de un canal")
        editable = zona.convert("L")
        histograma = editable.histogram()
        if not histograma[0] or not histograma[255] or any(histograma[1:255]):
            raise ValueError("la máscara debe contener negro (protegido) y blanco (editable), sin grises")
        diferencias = ImageChops.difference(original.convert("RGBA"), resultado.convert("RGBA"))
        canales = diferencias.split()
        if not any(canal.getbbox() for canal in canales):
            raise ValueError("el retoque no cambia ningún píxel")
        fuera = ImageChops.invert(editable)
        if any(ImageChops.multiply(canal, fuera).getbbox() for canal in canales):
            raise ValueError("el retoque cambió píxeles fuera de la zona autorizada")
