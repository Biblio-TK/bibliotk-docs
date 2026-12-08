# Manual de Usuario — Sistema Integral de Gestión Bibliotecaria (Biblio-TK v1.0.0)

Bienvenido al **Manual de Usuario de Biblio-TK**. Esta guía explica paso a paso cómo acceder, navegar y operar cada módulo de la plataforma web progresiva (**PWA**) según tu perfil de usuario.

- **URL Oficial en Producción:** [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org)
- **Entorno Local (Desarrollo):** `http://localhost:4200` (API en `:3000`, bandeja SMTP de pruebas Mailpit en `:8025`)

---

## 1. Requisitos, Instalación PWA y Permisos

- **Navegadores soportados:** Google Chrome, Microsoft Edge, Brave, Firefox o Safari (versiones modernas).
- **Instalación como Aplicación (PWA):** Al ingresar por HTTPS en [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org), el navegador mostrará la opción **Instalar Biblio-TK** en la barra de direcciones (escritorio) o **Agregar a pantalla de inicio** (móvil/tableta).
- **Permiso de Cámara:** Necesario únicamente para escanear códigos **QR / ISBN** o capturar fotografías de credenciales/portadas (requiere contexto seguro **HTTPS**, activo en producción).
- **Modo Tema Claro / Oscuro:** Disponible desde el interruptor en la barra superior de navegación.

---

## 2. Credenciales de Prueba (Entorno Staging / Pruebas)

Las siguientes cuentas provienen del *seeder* oficial (`bibliotk-backend/src/database/seed.ts`) para pruebas funcionales y demostraciones:

| Rol | Matrícula / ID | Correo Electrónico | Contraseña de Prueba | Alcance Principal |
| :--- | :--- | :--- | :--- | :--- |
| **Administrador** (`ADMIN`) | `ADM-0001` | `admin@bibliotk.utt.edu.mx` | `AdminBiblio2026!` | Gestión de personal, MFA del personal, configuración global de tarifas, bitácora de auditoría, catalogación y multas. |
| **Bibliotecario** (`BIBLIOTECARIO`) | `BIB-0001` | `bibliotecario@bibliotk.utt.edu.mx` | `BiblioStaff2026!` | Mostrador (préstamos/devoluciones), validación de autopréstamos, catalogación/inventario, padrón de lectores, multas y modo *offline*. |
| **Lector** (`LECTOR`) | `20260001` | `lector@bibliotk.utt.edu.mx` | `LectorBiblio2026!` | Credencial digital QR, quiosco de autopréstamo, préstamos activos, renovaciones en línea, historial y multas propias. |

> [!CAUTION]
> **Seguridad en Producción:** Estas credenciales son exclusivamente para entornos de pruebas, evaluación académica o staging. En producción real deben cambiarse inmediatamente y el personal (`ADMIN` y `BIBLIOTECARIO`) debe completar el enrolamiento obligatorio de **Autenticación Multifactor (MFA / TOTP)**.

---

## 3. Portal Público y Acceso (Todos los Usuarios)

### 3.1 Exploración del Catálogo Público (`/catalogo`)
1. Ingresa a [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org) y haz clic en **Catálogo** (`/catalogo`).
2. Utiliza el **buscador** por título, autor o código ISBN, y combina filtros por **categoría** o **disponibilidad**.
3. Haz clic en cualquier libro para abrir su ficha (`/catalogo/:id`), donde verás portada, descripción, disponibilidad en tiempo real, ubicación topográfica exacta (**pasillo** y **estante**) y recomendaciones relacionadas.

![Catálogo público y ficha de detalle de libro](./evidencias/capturas/ui-catalogo-publico.png)

### 3.2 Solicitud de Registro (`/solicitar-acceso` o `/registro`)
1. Si aún no tienes cuenta, selecciona **Solicitar acceso**.
2. Captura tus datos personales (matrícula, nombre, correo institucional, carrera/área y fotografía opcional).
3. Define una contraseña robusta (mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial).
4. Acepta el aviso de consentimiento de datos y completa la verificación **Google reCAPTCHA**.
5. Envía la solicitud. Tu cuenta quedará en estado **`PENDIENTE`** hasta que un bibliotecario o administrador la apruebe.

### 3.3 Inicio de Sesión, Expiración y MFA (`/login`)
1. Ingresa a `/login` usando tu **correo electrónico o matrícula** y tu contraseña.
2. **Para personal (`ADMIN` / `BIBLIOTECARIO`):**
   - Si es tu primer ingreso con MFA obligatorio, el sistema te guiará al asistente de enrolamiento: escanea el código **QR** con Google Authenticator / Authy / Microsoft Authenticator, confirma el código de 6 dígitos y **guarda tus 10 códigos de respaldo** en un lugar seguro.
   - En accesos posteriores, introduce el código TOTP vigente de 6 dígitos (o un código de respaldo de un solo uso).
3. Si tu sesión expira por inactividad o cambio de contraseña, la aplicación te redirigirá automáticamente a `/login` con un aviso claro para volver a autenticarte.
4. **Sesiones activas:** en tu panel, la tarjeta **Sesiones activas** lista los dispositivos con sesión abierta (navegador, IP aproximada, inicio y última actividad). Puedes cerrar una sesión concreta o **Cerrar todas las demás**; **Cerrar sesión** invalida el token en el servidor (`POST /auth/logout`).

![Inicio de sesión y verificación MFA](./evidencias/capturas/ui-login-mfa.png)

### 3.4 Recuperación de Contraseña (`/recuperar-password`)
1. En `/login`, haz clic en **"¿Olvidaste tu contraseña?"** (`/recuperar-password`).
2. Ingresa tu correo electrónico registrado y presiona **Enviar enlace**.
3. Revisa tu bandeja de correo electrónico (o Mailpit en puerto `8025` en entorno local) y abre el enlace recibido hacia `/restablecer-password?token=...` (válido durante **30 minutos** y de **un solo uso**).
4. Escribe y confirma tu nueva contraseña robusta. Al guardar, todas las sesiones previas quedarán cerradas automáticamente por seguridad (si tienes MFA activo, seguirá protegido).

**Alternativa sin correo — pregunta secreta:** en la pestaña **Pregunta secreta** de `/recuperar-password` escribe tu correo o matrícula, responde tu pregunta (no distingue mayúsculas ni acentos) y, si eres personal con MFA, agrega tu código TOTP o de respaldo. Con la respuesta correcta pasas directo a `/restablecer-password`. Tras **5 respuestas incorrectas** la recuperación por pregunta se bloquea **30 minutos**. La pregunta se configura desde tu panel (tarjeta **Pregunta secreta**) confirmando tu contraseña actual.

> La recuperación por **SMS o llamada** no está implementada en `v1.0.0`: los métodos disponibles son correo y pregunta secreta.

![Recuperación y restablecimiento de contraseña](./evidencias/capturas/ui-recuperar-password.png)

---

## 4. Portal del Lector (`/lector`)

Al autenticarte como `LECTOR`, accedes a tu panel personal:

1. **Panel Principal (`/lector`):**
   - Visualiza tus **préstamos activos**, fecha límite de devolución, estado (`ACTIVO`, `VENCIDO`, `DEVUELTO`) e historial de lectura.
   - **Renovación en línea:** Si tu préstamo está dentro de la **ventana de 3 días previos al vencimiento** y no ha sido renovado antes, aparecerá el botón **Renovar** (límite de **1 renovación** por préstamo).
   - Consulta el detalle de **multas** pendientes o pagadas.
2. **Credencial Digital QR (`/lector/credencial`):**
   - Muestra tu gafete institucional con fotografía, matrícula, vigencia y **código QR único**.
   - Puedes imprimir o descargar tu credencial en PDF para presentarla en mostrador.
3. **Quiosco de Autopréstamo (`/lector/autoprestamo`):**
   - Escanea con la cámara (o ingresa manualmente) el código interno o ISBN del ejemplar disponible.
   - Confirma para generar una **solicitud de autopréstamo pendiente**, la cual debe ser autorizada por un bibliotecario en mostrador antes de retirar el libro.

![Panel del lector, credencial QR y autopréstamo](./evidencias/capturas/ui-lector-credencial-autoprestamo.png)

---

## 5. Portal del Bibliotecario (`/bibliotecario`)

El menú lateral (y menú móvil tipo *drawer*) organiza las operaciones diarias de biblioteca:

1. **Mostrador de Circulación (`/bibliotecario/mostrador`):**
   - **Préstamos:** Escanea el QR de la credencial del lector y el código del ejemplar disponible para registrar la salida.
   - **Devoluciones:** Selecciona o escanea el ejemplar devuelto, indica su estado físico (buen estado o daño/extravío) y confirma la recepción; si hay retraso o daño, el sistema calcula la multa automáticamente.
   - **Validación de Autopréstamos (`/bibliotecario/validar-autoprestamo`):** Revisa las solicitudes pendientes generadas por lectores y autorízalas o cancélalas en segundos.
2. **Alta de Material y Catalogación (`/bibliotecario/catalogacion/nueva`):**
   - Escanea el código de barras **ISBN** con la cámara o escríbelo manualmente para autocompletar título, autor, editorial y portada (descargada de forma segura en MinIO), o captura un libro sin ISBN en **alta manual**.
   - Define cantidad de ejemplares, costo estimado (`$0–$50,000 MXN`) y ubicación individual (**pasillo** y **estante**) por cada copia.
3. **Inventario General:**
   - Usa el buscador global con filtro por categoría, estado o código de barras para consultar o editar ejemplares. *(Acciones de baja/edición crítica solicitan confirmación MFA step-up).*
4. **Padrón y Solicitudes de Lectores (`/bibliotecario/usuarios`):**
   - Revisa solicitudes `PENDIENTE`, aprueba (`ACTIVO`) o rechaza cuentas con motivo, edita datos o regenera credenciales QR.
5. **Multas (`/bibliotecario/multas`):**
   - Registra pagos en efectivo o aplica condonaciones (las condonaciones requieren prueba MFA *step-up*).
6. **Modo Offline y Panel de Sincronización:**
   - Si se pierde la conexión a internet en mostrador, las operaciones admitidas se almacenan localmente en **IndexedDB** usando datos previamente cacheados y el indicador de conectividad muestra el estado *offline*.
   - Al restablecerse la red, abre el **Panel de Sincronización** para enviar el lote pendiente al servidor (`POST /sync/batch`) y revisar el historial de resultados.

![Mostrador, alta de material y modo offline](./evidencias/capturas/ui-bibliotecario-mostrador-offline.png)

---

## 6. Portal del Administrador (`/admin`)

Además de las capacidades operativas, el usuario `ADMIN` dispone de módulos de gobierno y seguridad:

1. **Gestión de Personal (`/admin`):**
   - Crea, edita y da de baja lógica cuentas con rol `BIBLIOTECARIO`.
   - Consulta el **estado MFA** de cada colaborador (habilitado, pendiente o bloqueado) y ejecuta el **reinicio asistido de MFA** (con confirmación `X-MFA-Proof`) cuando un bibliotecario pierde su autenticador y códigos de respaldo.
2. **Parámetros Globales y Tarifas (`/admin`, tarjeta *Parámetros Globales*; cobros y condonaciones en `/admin/multas`):**
   - Configura valores globales del sistema: `MONTO_MULTA_DIARIA` (`$0–$100 MXN`), `DIAS_PRESTAMO_DEFAULT` (`1–31 días`), `MAX_LIBROS_DEFAULT` y `MAX_RENOVACIONES`. Fuera de rango, el botón Guardar se deshabilita y el backend rechaza el valor.
3. **Bitácora de Auditoría (`/admin`):**
   - Filtra y consulta todos los eventos trazables en `logs_sistema` (usuario, acción, entidad, IP, fecha y detalle técnico).

> Las capturas de este manual se tomaron en el entorno local (`make up-db` + seed de desarrollo) con las mismas imágenes y migraciones `V1..V11` que producción; la bitácora completa está en [`ui-auditoria-logs.png`](./evidencias/capturas/ui-auditoria-logs.png).

![Panel de administración: personal, parámetros globales, MFA y sesiones](./evidencias/capturas/ui-admin-panel.png)

---

## 7. Preguntas Frecuentes y Solución Rápida de Problemas

- **No funciona la cámara al escanear QR o ISBN:** Verifica haber otorgado permisos de cámara al navegador y estar navegando bajo **HTTPS** (`https://biblio-tk.duckdns.org`).
- **Olvidé mi código MFA (Personal):** Contacta a un Administrador para que ejecute el reinicio de MFA desde el panel `/admin` (o en último recurso desde servidor mediante `npm run mfa:reset -- <correo>`).
- **No me deja renovar un préstamo:** Verifica que no hayas usado ya tu única renovación permitida (`1` por préstamo) y que falten **3 días o menos** para la fecha límite de devolución.
- **No llega el correo de recuperación de contraseña:** Revisa la carpeta de spam y verifica que el correo ingresado coincida con una cuenta `ACTIVA`. En producción, si el error persiste, el administrador debe confirmar la configuración `SMTP_*` en `.env.prod`.

---

## 8. Referencias

- Documento anterior: [11 — Monitoreo y Logging](./11-monitoreo-logging.md)
- Índice de Unidad 4: [Unidad 4 — README](./README.md)
- Capturas de pantalla de la aplicación y cómo regenerarlas: [GUIA_CAPTURAS.md](./evidencias/GUIA_CAPTURAS.md)
