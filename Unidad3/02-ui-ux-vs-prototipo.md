# 02 — Fidelidad UI/UX respecto al Maquetado y Prototipo

Compara las pantallas del prototipo de Figma (Unidades 1 y 2) con su implementación en `bibliotk-frontend` (Angular 21 + PrimeNG + Tailwind).

- **Prototipo:** [Figma — Biblio-TK](https://www.figma.com/design/JPGkQqTHZraevU9aAg8lJ1/Sin-t%C3%ADtulo?node-id=0-1&p=f&t=akgN8GP6CiS3pPYb-0)
- **Wireframes descritos:** [Unidad 1 §15](../Unidad1.md#15-wireframes)
- **Aplicación en producción:** [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org)

---

## 1. Correspondencia pantalla por pantalla

### 1.1 Portal de Autogestión (Lector)

| Pantalla del prototipo | Ruta implementada | Componente | Correspondencia y diferencias |
| :--- | :--- | :--- | :--- |
| Mi Credencial Digital | `/lector/credencial` | `features/lector` (credencial) | Fiel: foto, matrícula, vigencia y QR. Se añadió la regeneración del QR por el personal (`POST /usuarios/:id/credencial/regenerar`). |
| Catálogo de Libros | `/catalogo`, `/catalogo/:id` | `features/catalogo` | Fiel en cuadrícula y filtros por categoría y disponibilidad. **Cambio:** se eliminó el filtro de formato (`frontend#109`) porque solo se maneja material físico (`frontend#66`). Se añadió ubicación por pasillo y estante y recomendaciones. |
| Mis Préstamos y Devoluciones | `/lector` | `features/lector` (dashboard) | Fiel: métricas (activos, por vencer, historial) y tabla con estatus. Se añadió renovación con la regla de 1 renovación (`frontend#110`). |
| Autopréstamo y Ticket | `/lector/autoprestamo` | `features/autoprestamo` | **Cambio de flujo:** el prototipo emitía el ticket al instante; ahora se genera una solicitud pendiente que el bibliotecario autoriza (`frontend#111`), por la limitación de seguridad física de la Unidad 1. |

### 1.2 Portal Administrativo (Personal)

| Pantalla del prototipo | Ruta implementada | Componente | Correspondencia y diferencias |
| :--- | :--- | :--- | :--- |
| Préstamos y Devoluciones de Mostrador | `/bibliotecario/mostrador` | `features/circulacion` | Fiel: identificación por QR + escaneo de ISBN y registro de últimos movimientos. |
| Inventario General | `/bibliotecario` | `features/bibliotecario` | Fiel: tabla con código, copias y estado. Se añadieron buscador global con atajo y vista por ubicación (`frontend#78`, `frontend#113`). |
| Alta de Nuevo Material (ISBN) | `/bibliotecario/catalogacion/nueva`, `/admin/catalogacion/nueva` | `features/catalogacion` | Fiel: ISBN arriba y ficha autocompletada. Se añadió captura con cámara y diálogo de confirmación (`frontend#115`). |
| Aprobaciones y Multas | `/bibliotecario/usuarios`, `/bibliotecario/multas`, `/admin/multas` | `features/usuarios`, `features/multas` | **Cambio:** el prototipo los unía en pestañas; se separaron en dos pantallas por claridad y permisos distintos. |
| Sincronización Local / Modo Offline | Panel dentro de `/bibliotecario/mostrador` | `sync-panel` | Fiel: estado de red, operaciones retenidas y forzar sincronización (`frontend#127`). Se integró al mostrador para no salir de la operación. |

### 1.3 Pantallas añadidas sin equivalente en el prototipo

| Pantalla | Ruta | Motivo |
| :--- | :--- | :--- |
| Landing institucional | `/` | Punto de entrada público (`frontend#4`) |
| Solicitud de acceso y registro | `/solicitar-acceso`, `/registro` | RF-01 con reCAPTCHA y aviso de privacidad (`frontend#45`) |
| Login con MFA | `/login` | RF-21 (`frontend#74`) |
| Recuperar / restablecer contraseña | `/recuperar-password`, `/restablecer-password` | Seguridad (`frontend#126`) |
| Panel de administración (personal, MFA, bitácora, parámetros) | `/admin`, `/bibliotecario/configuracion` | RF-17, RF-21 a RF-23 (`frontend#44`, `frontend#76`, `frontend#124`) |
| Validación de autopréstamos | `/bibliotecario/validar-autoprestamo` | Flujo de autorización (`frontend#111`) |

---

## 2. Usabilidad y diseño responsivo

- **Móvil:** menú hamburguesa accesible y barra inferior en catálogo y portal lector (`frontend#39`); navbar responsiva en landing y bibliotecario (`frontend#112`).
- **Modo oscuro:** en los paneles de lector, bibliotecario y administrador (`frontend#73`), y en el login (`frontend#67`).
- **Accesibilidad:** modales que cierran con botón, clic fuera y `Esc` (`frontend#63`); avisos con `role="status"` (sesión expirada, `frontend#128`); etiquetas `aria` en navegación.
- **Rendimiento percibido:** imágenes con *fallback* y placeholder SVG (`frontend#16`, `frontend#107`); fuentes locales Inter y JetBrains Mono (`frontend#33`).

## 3. Diferencias pendientes

| Issue | Diferencia |
| :--- | :--- |
| `frontend#123` | Contraste de inputs en modo noche en la configuración |
| `frontend#121` | Vista previa de portada externa en el alta |

---

## 4. Capturas comparativas

Guardar en [`evidencias/capturas/`](./evidencias/capturas/) una imagen por fila de las tablas 1.1 y 1.2, con el prototipo a la izquierda y la implementación a la derecha (escritorio), más una captura móvil del catálogo y de la credencial. Nombres sugeridos:

| Archivo | Contenido |
| :--- | :--- |
| `ui-credencial.png` | Credencial digital: Figma vs `/lector/credencial` |
| `ui-catalogo.png` | Catálogo: Figma vs `/catalogo` |
| `ui-mis-prestamos.png` | Panel del lector: Figma vs `/lector` |
| `ui-autoprestamo.png` | Autopréstamo: Figma vs `/lector/autoprestamo` |
| `ui-mostrador.png` | Mostrador: Figma vs `/bibliotecario/mostrador` |
| `ui-inventario.png` | Inventario: Figma vs `/bibliotecario` |
| `ui-alta-isbn.png` | Alta de material: Figma vs `/bibliotecario/catalogacion/nueva` |
| `ui-multas.png` | Multas: Figma vs `/bibliotecario/multas` |
| `ui-offline.png` | Sincronización: Figma vs panel del mostrador sin red |
| `ui-movil-catalogo.png`, `ui-movil-credencial.png` | Vistas móviles (375 px) |

---

Documento anterior: [01 — Alineación con el MVP](./01-alineacion-mvp.md) · Siguiente: [03 — Arquitectura Frontend, Backend y BD](./03-arquitectura-front-back-bd.md)
