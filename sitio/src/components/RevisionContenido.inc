<h1>Comparar ilustraciones</h1>
<p><a href="?vista=corredor">Ver corredor por familias</a></p>
<nav class="controles" aria-label="Lotes de revisión"></nav>
<p>Abre una ilustración para verla en grande. Elige la propuesta que conservarías o descarta la ronda, y escribe por qué. El avance se guarda en este navegador.</p>
<details id="avance-mazo" class="avance-mazo" hidden>
  <summary>Avance del mazo e historial de propuestas</summary>
  <p id="avance-conteo"></p>
  <p>El estado del arte oficial y el de las alternativas se cuentan por separado. «Sin propuesta fuerte» incluye cartas sin candidatos y rondas en las que se conservó el original o el ajuste quedó sin resolver.</p>
  <div id="avance-grupos"></div>
  <h2>Cartas con más rondas sin cambio de arte</h2>
  <p>Se cuenta cada ronda documentada en la que se eligió el original o se descartaron todas las opciones. La última selección visual válida determina el estado de cada propuesta.</p>
  <ol id="avance-problemas"></ol>
  <h2>Problemas que se repiten</h2>
  <ul id="avance-causas"></ul>
</details>
<p id="aviso" role="status">Cargando el lote…</p>
<section id="visor" hidden>
  <div class="controles">
    <label>Carta <select id="indice"></select></label>
    <button id="anterior">Anterior</button><button id="siguiente">Siguiente</button>
    <button id="pendiente">Ir a una pendiente</button>
  </div>
  <p id="progreso"></p><progress id="barra" aria-label="Avance de la selección"></progress>
  <p id="familia"></p><h2 id="nombre"></h2>
  <p id="credito"></p>
  <div class="par" id="opciones"></div>
  <label class="nota">¿Qué te gustó y qué no? Puedes nombrar la opción (A, B, C, D u original). Se guarda con tu selección.
    <textarea id="nota" rows="3" placeholder="Ej.: B me gustó por la luz; C no, porque sale gente."></textarea>
  </label>
  <div class="controles">
    <button id="descartar" hidden>Descartar todas las propuestas</button>
    <button id="descargar">Descargar selección JSON</button>
    <button id="copiar-json" type="button">Copiar JSON</button>
    <label id="copia-manual" hidden>Selecciona y copia el JSON<textarea id="json-para-copiar" readonly rows="6"></textarea></label>
    <label>Recuperar selección JSON <input type="file" id="importar" accept=".json,application/json"></label>
  </div>
</section>
