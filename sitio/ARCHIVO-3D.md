# Archivo visual 3D

La fuente es `src/pages/archivo-3d.astro`; los metadatos públicos están en `../catalogo/archivo-3d.json`. No editar el HTML compilado ni incorporar fotografías personales o GDD privado.

Las imágenes de `../web/3d` se sirven fuera de LFS. Los originales se conservan sin cambios y las vistas WebP se cargan de forma diferida. El visor importa Three.js solo al abrirse. Los GLB son instantáneas estáticas de las fábricas del juego, no clips animados. El catálogo conserva hashes y estados separados para conceptos, hojas históricas y modelos.

Preparación: `npm ci`, `npm run build`, `node scripts/empaquetar-publicacion.mjs`.

Publicación transitoria: el empaquetador conserva las páginas heredadas y añade solo la sección nueva compilada con Astro. GitHub Pages debe usar GitHub Actions. Con `SITIO_ASTRO=true` se publica toda la versión Astro: no activar hasta terminar la migración y validar las rutas existentes. El puente se retirará entonces.

Las herramientas de importación/exportación son para regeneración local con los paquetes originales y el clon del juego como hermanos. No regenerar para seleccionar automáticamente otras versiones. El catálogo es el registro archivado de esta entrega.
