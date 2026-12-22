/** Ruta dentro del sitio, respetando la base de GitHub Pages (/Noched-de-animas-arte/). */
export const url = (path = "") => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/${path.replace(/^\.?\//, "")}`;
};
