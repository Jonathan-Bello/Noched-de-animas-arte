/** Texto sin acentos y en minúsculas, para buscar. */
export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();

/** Identificador para rutas y archivos: «Marcas en el espejo» → marcas-en-el-espejo. */
export const slugify = (value: string) =>
  normalize(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Tamaño de un archivo en MB. */
export const megabytes = (bytes: number, decimals = 1) => (bytes / 1048576).toFixed(decimals);
