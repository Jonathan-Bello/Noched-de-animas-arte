type Cleanup = void | (() => void);

/**
 * Ejecuta `init` en la carga inicial y después de cada navegación con ClientRouter.
 * Si `init` devuelve una función, se llama antes del siguiente swap para limpiar listeners.
 */
export function onPageLoad(init: () => Cleanup) {
  let cleanup: Cleanup;

  document.addEventListener("astro:page-load", () => {
    cleanup = init();
  });

  document.addEventListener("astro:before-swap", () => {
    if (typeof cleanup === "function") cleanup();
    cleanup = undefined;
  });
}
