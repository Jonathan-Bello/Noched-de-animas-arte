#!/usr/bin/env python3
"""Copia la mesa jugable del repo del juego a web/juego/, que es lo que publica el sitio.

Uso, desde la raíz de este repo:
    python herramientas/sincronizar_juego.py RUTA_AL_REPO_DEL_JUEGO

web/juego/ no se edita a mano: los cambios se hacen en app/ del repo del juego y se vuelve a copiar.
"""
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DESTINO = REPO / "web/juego"
# La wiki del juego no se enlaza desde la mesa y los .d.ts solo sirven para programar.
OMITIR = shutil.ignore_patterns("README.md", "wiki", "*.d.ts")


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    juego = Path(sys.argv[1]).resolve()
    origen = juego / "app"
    if not (origen / "motor/engine.js").is_file():
        sys.exit(f"No encuentro la mesa del juego en {origen}")
    if DESTINO.exists():
        shutil.rmtree(DESTINO)
    shutil.copytree(origen, DESTINO, ignore=OMITIR)
    git = ["git", "-C", str(juego)]
    commit = subprocess.run([*git, "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    (DESTINO / "ORIGEN.txt").write_text(
        f"Copia de app/ del repo del juego, commit {commit}.\n"
        "No editar aquí: usar herramientas/sincronizar_juego.py.\n", encoding="utf-8")
    print(f"web/juego actualizado desde {commit[:7]}")


if __name__ == "__main__":
    main()
