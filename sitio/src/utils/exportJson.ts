/** Descarga un texto JSON como archivo. */
export function downloadJson(json: string, fileName: string) {
  const href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = href;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 3000);
}

/**
 * Copia el JSON al portapapeles. Si el navegador no lo permite, lo deja seleccionado
 * en `fallback` para copiarlo a mano. Devuelve si se pudo copiar.
 */
export async function copyJson(json: string, fallback: HTMLTextAreaElement) {
  try {
    await navigator.clipboard.writeText(json);
    fallback.hidden = true;
    return true;
  } catch {
    fallback.hidden = false;
    fallback.value = json;
    fallback.focus();
    fallback.select();
    return false;
  }
}
