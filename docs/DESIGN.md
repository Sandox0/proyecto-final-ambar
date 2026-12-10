---
name: "Ámbar — Cocina Experimental"
description: "Sistema visual editorial Étage: arquitectura austera, tipografía clásica monumental y contraste cromático estricto"

colors:
  primary: "#6F1D1B"
  neutral-dark: "#101010"
  neutral-light: "#F3F3F3"
  neutral-muted: "#919191"

typography:
  display:
    fontFamily: "'Old Standard TT', Georgia, serif"
  body:
    fontFamily: "'Golos Text', system-ui, sans-serif"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"

rounded:
  none: "0px"
  sm: "2px"

borders:
  fine-light: "1px solid rgba(16, 16, 16, 0.20)"
  fine-dark: "1px solid rgba(243, 243, 243, 0.15)"
---

# Sistema de Diseño: Étage — Ámbar Cocina Experimental

Este documento establece el contrato visual de Ámbar, fundamentado en una adaptación del concepto editorial *Étage*: sobriedad arquitectónica, bloques rotundos de alto contraste, tipografía monumental clásica y eliminación absoluta del "AI slop" (patrones genéricos de interfaces de inteligencia artificial).

---

## 1. Arquitectura Cromática (Hexadecimales Literales Cerrados)

El sistema emplea exclusivamente una paleta cerrada en valores hexadecimales literales. No se permite inventar colores por pantalla ni recurrir a alias removidos:

* **Burdeos (`#6F1D1B`):** Color institucional de acento. Utilizado en botones de acción principales (CTA), bordes activos, indicadores de sección, pestañas seleccionadas, escalas del mapa de calor del calendario y anillos de foco visible.
  * *Contraste accesible:* Supera el ratio mínimo de WCAG 2.1 AA ($\ge 4.5:1$) sobre fondo blanco hueso `#F3F3F3`.
* **Negro Casi Absoluto (`#101010`):** Bloques estructurales monolíticos: barra de navegación superior, sidebar del panel de control, fondos del Hero y Login, pie de página y texto principal sobre superficies claras.
* **Blanco Hueso (`#F3F3F3`):** Superficie de lienzo principal para fichas técnicas de reserva, área de trabajo del panel administrativo, tarjetas de métricas operativas y color de texto principal sobre fondos oscuros.
* **Gris Neutro (`#919191`):** Metadatos, etiquetas secundarias, horas técnicas y subtítulos.
  * **Regla estricta de contraste:** Se aplica **ÚNICAMENTE sobre fondos oscuros (`#101010`)**, donde cumple contraste $\ge 4.5:1$. **NUNCA se utiliza sobre `#F3F3F3`**, ya que degradaría la legibilidad incumpliendo las pautas WCAG.

---

## 2. Jerarquía Tipográfica y Carga de Fuentes

La identidad tipográfica crea una tensión calculada entre la clasicidad editorial monumental y la precisión métrica:

* **Titulares y Marca Monumental (`Old Standard TT` / `font-serif-classic`):** Tipografía serif clásica de alto contraste visual. Se reserva para el logotipo ÁMBAR, encabezados de sección (`h1`, `h2`, `h3`), nombres de experiencias y cifras principales de tarjetas estadísticas. Fallback: `Georgia, serif`.
* **Cuerpo, Interfaz y Formularios (`Golos Text` / `font-golos`):** Tipografía sans-serif geométrica de alta legibilidad para textos descriptivos, etiquetas de campos, tablas de datos y menús de navegación.
* **Métricas, Horarios, Aforos y Códigos (`font-mono`):** Tipografía monoespaciada para horarios de turno (`19:30 hrs`), identificadores de reserva (`#res-101`), precios (`S/. 320`), contadores de mesas y estados de aforo.
* **Carga Técnica:** Ambas familias principales se precargan en `index.html` mediante Google Fonts con enlaces `preconnect` a `fonts.googleapis.com` y `fonts.gstatic.com`.

---

## 3. Geometría, Bordes y Superficies

* **Esquinas Rectas y Refinadas:** Contenedores, botones y campos utilizan esquinas ortogonales (`rounded-none`) o micro-esquinas de 2 píxeles (`rounded-sm`). Quedan prohibidas las cápsulas redondeadas (`rounded-full`) y los contenedores burbuja (`rounded-3xl`).
* **Líneas Divisorias Finas:** Separadores nítidos de alta definición:
  * Sobre lienzo claro: `border-[#101010]/20` o `border-[#101010]/15`.
  * Sobre bloque oscuro: `border-[#F3F3F3]/15`.
* **Alternancia de Bloques a Sangre (Full-Bleed):** Contraste alternado de secciones completas entre `#101010` y `#F3F3F3`, sin transiciones borrosas.

---

## 4. Patrones Prohibidos (Anti-Slop Guidelines)

Para resguardar el carácter editorial de alta gama y evitar interfaces genéricas predecibles:

1. **Sin Botones Píldora:** Prohibido el uso de botones `rounded-full` o insignias en cápsula.
2. **Sin Gradientes Cliché:** Prohibidos los gradientes morados, lilas, cyan o degradados artificiales sobre fondos blancos.
3. **Sin Tarjetas Flotantes con Glassmorphism:** Prohibido el uso de `backdrop-blur` indiscriminado o sombras difusas exageradas (`shadow-2xl`) sobre fondos claros.
4. **Sin Componentes Genéricos Envolventes:** Los componentes `Modal.jsx` y `Button.jsx` **fueron eliminados intencionalmente**; no se deben importar ni reintroducir. Cada control se implementa mediante botones nativos semánticos `<button>` y elementos accesibles.
5. **Sin Emojis como Iconos:** La iconografía se resuelve exclusivamente mediante vectores SVG de Lucide React con atributo `aria-hidden="true"`.
6. **Sin Texto Simulado (Lorem Ipsum):** Todo texto e insumo debe pertenecer al universo culinario de Ámbar.

---

## 5. Integración Multimedia y Videos Decorativos

Los videos de fondo en el Hero (`Home.jsx`) y acceso administrativo (`AdminLogin.jsx`) se rigen por:
* Marcado decorativo accesible: `aria-hidden="true"` y `pointer-events-none`.
* Reproducción silenciada obligatoria: atributos `autoPlay`, `muted`, `loop`, `playsInline` y asignación de `videoRef.current.muted = true` a nivel DOM para navegadores móviles.
* Velo de contraste oscuro: superposición `bg-black/65` a `bg-black/70` garantizando legibilidad total del texto frontal.
* Respeto a `prefers-reduced-motion`: detección reactiva mediante `window.matchMedia` y clase `motion-reduce:hidden`, desplegando imagen `poster` de alta resolución como respaldo estático.

---

## 6. Estados Interactivos y Accesibilidad (WCAG 2.1 AA)

* **Anillo de Foco Accesible:** Todo elemento interactivo (`<button>`, `<a>`, `<input>`) debe contar con foco visible obligatorio:
  `focus:outline-none focus:ring-2 focus:ring-[#6F1D1B] focus:ring-offset-2`.
* **Transiciones Nítidas:** Tiempos de respuesta inmediatos de 150 a 200 ms con cursor explícito (`cursor-pointer`).
* **Comunicación Multi-Sensorial de Estado:** Los estados (confirmada, pendiente, cancelada) y los mensajes de aforo combinan siempre color, icono vectorial y texto legible.
* **Tratamiento del Aforo:** Un turno con 4/4 mesas ocupadas es un estado operativo natural de alta demanda, no un error de sistema. Se rotula como *"Agotado (4/4 mesas)"* y ofrece de forma visible el siguiente bloque disponible.

---

## 7. Candado de Rúbrica (Rubric Lock)

Si cualquier directiva de diseño, sugerencia de librerías externas o recomendación de herramientas automáticas entra en conflicto con la rúbrica de evaluación académica o las reglas de negocio de Ámbar (capacidad de 4 mesas, rango 1-8 comensales, reactivación protegida y ancla al 30 de octubre de 2026), **la rúbrica y el sistema Ámbar siempre prevalecen**.

