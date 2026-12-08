# 📚 Biblio-TK — Sistema Integral de Gestión Bibliotecaria
![Base de Datos](https://img.shields.io/badge/Base%20de%20Datos-PostgreSQL%20%2B%20Drizzle%20ORM-336791?logo=postgresql&logoColor=white)
![Infraestructura](https://img.shields.io/badge/Infraestructura-Docker%20%2B%20Nginx-2496ED?logo=docker&logoColor=white)

**Universidad Tecnológica de Torreón (UTT)**  
**Materia:** Desarrollo Web Integral  
**Profesor:** Jesús Del Toro Robledo  
**Integrantes del Equipo:**
- David Jonatan Castañeda Valenzuela
- Iker Jesús Flores Luna
- Jesús Emilio Olvera Cortinas
- Jesús Manuel De La Rosa Guillén
- José Enrique Güereca Muñoz

*Reporte 2026*

---

## 📑 Índice

1. [Planteamiento del Problema](#1-planteamiento-del-problema)
2. [Justificación](#2-justificación)
3. [Objetivos](#3-objetivos)
   - [Objetivo General](#objetivo-general)
   - [Objetivos Específicos](#objetivos-específicos)
4. [Alcances](#4-alcances)
   - [Portal Administrativo (Personal de Biblioteca)](#portal-administrativo-personal-de-biblioteca)
   - [Portal de Autogestión (Usuario Final)](#portal-de-autogestión-usuario-final)
5. [Limitaciones](#5-limitaciones)
6. [Definición del Producto Mínimo Viable (MVP) Priorizado](#6-definición-del-producto-mínimo-viable-mvp-priorizado)
7. [Requerimientos Funcionales](#7-requerimientos-funcionales)
   - [Gestión de Usuarios y Credenciales](#gestión-de-usuarios-y-credenciales)
   - [Gestión de Material Bibliográfico](#gestión-de-material-bibliográfico)
   - [Préstamos y Devoluciones](#préstamos-y-devoluciones)
   - [Catálogo Público y Búsquedas](#catálogo-público-y-búsquedas)
   - [Multas y Sanciones](#multas-y-sanciones)
   - [Auditoría y Trazabilidad](#auditoría-y-trazabilidad)
   - [Modo sin Conexión (Offline) y Sincronización](#modo-sin-conexión-offline-y-sincronización)
8. [Requerimientos No Funcionales](#8-requerimientos-no-funcionales)
   - [Arquitectura, Interfaz y Despliegue](#arquitectura-interfaz-y-despliegue)
   - [Disponibilidad y Resiliencia](#disponibilidad-y-resiliencia)
   - [Limitaciones y Restricciones (Constraints)](#limitaciones-y-restricciones-constraints)
9. [Análisis de Riesgos](#9-análisis-de-riesgos)
   - [Simbología de Colores y Niveles de Riesgo](#simbología-de-colores-y-niveles-de-riesgo)
   - [Matriz de Riesgos](#matriz-de-riesgos)
10. [Elección y Justificación de la Metodología](#10-elección-y-justificación-de-la-metodología)
    - [Roles del Equipo y Responsabilidades](#roles-del-equipo-5-integrantes-y-responsabilidades)
    - [Plan de Contingencia y Gestión de Riesgos del Equipo](#plan-de-contingencia-y-gestión-de-riesgos-del-equipo)
11. [Separación del Proyecto en Tareas](#11-separación-del-proyecto-en-tareas)
12. [Cronograma de Desarrollo](#12-cronograma-de-desarrollo)
13. [Definición de Arquitectura Web y Stack Tecnológico](#13-definición-de-arquitectura-web-y-stack-tecnológico)
14. [Selección de Patrones de Diseño](#14-selección-de-patrones-de-diseño)
15. [Wireframes](#15-wireframes)
16. [Definición de Contenido](#16-definición-de-contenido)

---

## 1. Planteamiento del Problema

Las bibliotecas tradicionales, tanto académicas como públicas, enfrentan cuellos de botella operativos que limitan su eficiencia. Los principales problemas identificados son:

- **Lentitud en el registro de libros:** El registro manual de libros es un proceso que consume mucho tiempo, requiriendo teclear los datos del libro uno por uno.
- **Dependencia de red:** Los sistemas actuales se paralizan ante caídas de internet, impidiendo el préstamo y devolución de material.
- **Pérdida de material físico:** Discrepancias entre el catálogo digital y los estantes físicos, lo que genera frustración en los usuarios al no localizar el material y requiere inventarios manuales.
- **Dependencia administrativa para préstamos:** Los usuarios dependen enteramente del personal para registrar salidas, generando filas y saturación en horas pico.

---

## 2. Justificación

En la actualidad, las bibliotecas y centros de información enfrentan un cambio crítico: deben evolucionar de ser simples almacenes de libros a convertirse en centros dinámicos de conocimiento. Sin embargo, esta transición se ve frenada por sistemas tecnológicos obsoletos que obligan a las instituciones a desperdiciar su recurso más valioso: el tiempo de su personal. La implementación de **Biblio-TK** no es simplemente una actualización de software; es una mejora completa de los procesos diarios diseñada para maximizar la eficiencia, reducir gastos ocultos y transformar drásticamente la experiencia de los usuarios.

El principal problema operativo de cualquier biblioteca es el registro manual de todos sus libros y materiales. Tradicionalmente, la captura de un lote de libros requiere cientos de horas, exponiendo el proceso a errores al teclear y generando retrasos severos. Al implementar nuestro módulo de registro automatizado, capaz de conectarse a bases de datos globales escaneando únicamente el código de barras (ISBN), el tiempo de procesamiento se reduce drásticamente. Este aumento de productividad hace que el trabajo salga mucho más rápido, liberando recursos económicos y humanos que pueden aprovecharse en tareas más importantes para la institución.

Desde la perspectiva del comportamiento organizacional y el ambiente de trabajo, automatizar estas labores repetitivas tiene un impacto profundo. El personal bibliotecario se libera de la pesada carga de operar como simples capturistas de datos, permitiéndoles asumir su verdadero rol como orientadores, investigadores y promotores de la lectura. Un equipo de trabajo liberado de tareas mecánicas se vuelve un equipo más motivado, productivo y enfocado en dar una excelente atención al usuario.

Por otro lado, la estabilidad tecnológica es hoy una exigencia que no se puede negociar. Las escuelas e instituciones públicas suelen sufrir fallas en sus conexiones de red. Un sistema tradicional que se paraliza ante una caída de internet representa horas de servicio perdido, alumnos frustrados y descontrol en los inventarios. **Biblio-TK** resuelve este problema de raíz mediante su capacidad para funcionar sin conexión. Al poder guardar los préstamos y devoluciones en la computadora local y sincronizarlos de manera automática en cuanto regresa el internet, garantizamos que el servicio nunca se detenga. La biblioteca sigue operando con normalidad, brindando tranquilidad absoluta a la administración.

Finalmente, el impacto en la imagen de la institución es inmediato. Al integrar opciones para que los propios alumnos registren sus préstamos y puedan consultar el catálogo desde su teléfono móvil, se eliminan las filas en los mostradores y se le da el control al usuario para que gestione sus propias necesidades. Esto proyecta la imagen de una escuela o biblioteca moderna, innovadora y centrada en dar un excelente servicio.

En conclusión, invertir en esta plataforma se traduce en beneficios a corto plazo a través del enorme ahorro en horas de trabajo, la prevención de libros perdidos y la modernización total de las instalaciones. Es la solución definitiva para que las bibliotecas operen con la rapidez y seguridad que se necesita hoy en día.

---

## 3. Objetivos

### Objetivo General
Desarrollar e implementar un sistema web integral de gestión bibliotecaria que automatice el registro de material, agilice la inscripción de usuarios y optimice el proceso de préstamo mediante herramientas de autogestión, mejorando así la eficiencia operativa de la institución.

### Objetivos Específicos
1. **Desarrollar un módulo de alta y gestión de material:** El registro de libros se hará escaneando el código de barras (ISBN) del ejemplar para recuperar automáticamente su título, autor y portada desde bases de datos bibliográficas. Posteriormente, en esa misma pantalla, el bibliotecario completará un breve formulario para indicar detalles administrativos, como si el libro fue comprado o donado, reduciendo la escritura manual.
2. **Crear un sistema de gestión de usuarios y credencial digital:** El proceso iniciará cuando el usuario envíe su solicitud. El administrador tendrá un panel para revisar, aprobar o rechazar estas cuentas. Una vez aprobada, el sistema generará automáticamente al usuario una credencial virtual (gafete) con su fotografía, datos personales y un código QR que utilizará para identificarse en los mostradores.
3. **Desarrollar el flujo de préstamos y devoluciones:** La salida de material se registrará vinculando el código QR del usuario con el ISBN del libro. Para el retorno, el bibliotecario usará una pantalla de devoluciones manuales donde recibirá el libro físico, verificará visualmente que no esté dañado y confirmará su entrega. A la par, el usuario tendrá un panel para consultar sus libros pendientes de entregar y un historial completo de sus lecturas pasadas.
4. **Implementar un control de multas y sanciones:** El sistema detectará automáticamente cuando un libro exceda su fecha límite de entrega y generará un cargo. El bibliotecario contará con un panel para visualizar a los usuarios con adeudos o material dañado, desde donde podrá registrar los pagos en efectivo o aplicar condonaciones para liberar la cuenta.
5. **Diseñar un catálogo público y sistema de recomendaciones:** El usuario buscará libros por título o autor en un catálogo visual. El sistema mostrará la portada, si el libro está disponible en ese momento, su ubicación topográfica exacta (pasillo y estante) y sugerirá otros libros (recomendaciones) para fomentar la lectura.
6. **Integrar un mecanismo de funcionamiento sin conexión (Offline):** Ante una caída de internet, el sistema guardará temporalmente los préstamos y devoluciones en la computadora local. Un panel de sincronización mostrará al bibliotecario si el sistema está operando de forma local y enlistará los movimientos pendientes, los cuales se enviarán automáticamente al servidor principal en cuanto regrese la conexión.
7. **Establecer una bitácora de auditoría y trazabilidad:** Se creará un historial (bitácora) que registrará de fondo todos los movimientos del personal. El sistema guardará exactamente qué bibliotecario autorizó un préstamo, quién dio de baja un libro o cuándo se registró una multa, garantizando el control de las operaciones.

---

## 4. Alcances

El desarrollo de este sistema se enfocará en la entrega de una plataforma web funcional, estructurada en dos portales principales y con las siguientes características:

### Portal Administrativo (Personal de Biblioteca)
- **Aprobación de Usuarios:** Panel para que el bibliotecario reciba, revise y apruebe o rechace las solicitudes de registro de nuevos usuarios.
- **Gestión de Material:** Interfaz híbrida de captura que leerá el ISBN, extraerá los datos automáticamente de internet y habilitará un formulario breve para asentar detalles administrativos (ej. estatus de compra o donación).
- **Préstamos, Devoluciones y Multas:** Módulo de salidas operado mediante la vinculación del código QR del usuario y el ISBN del libro. Contará con una vista de devoluciones manuales para la revisión física del material y un panel para la gestión de multas (con cálculo automático de retrasos, registro de pagos y condonaciones).
- **Auditoría y Sincronización:** Una bitácora de trazabilidad oculta que registrará qué usuario del personal ejecutó cada acción crítica en el sistema. Asimismo, incluirá un panel de estado de red para monitorear y forzar la sincronización de las operaciones offline encoladas.

### Portal de Autogestión (Usuario Final)
- **Credencial Digital QR:** Vista personal que genera automáticamente la credencial del usuario con su fotografía, datos personales y un código QR único para identificarse.
- **Panel de Control:** Sección donde el usuario revisará su historial de lectura y el material que tiene pendiente por entregar.
- **Catálogo Público:** Buscador con indicadores de disponibilidad en tiempo real, ubicación topográfica física del material y un motor de recomendaciones básicas.
- **Despliegue e Infraestructura:** El sistema será empaquetado para su fácil instalación en servidores locales o en la nube mediante tecnología de contenedores (Docker).

---

## 5. Limitaciones

Para acotar correctamente el proyecto y asegurar su éxito, se establecen las siguientes restricciones:

- **Cobro de multas:** El sistema funcionará únicamente como una bitácora de caja para llevar el control de los adeudos y registrar que un pago se hizo en efectivo. No se integrarán pasarelas de cobro electrónico (tarjetas de crédito, débito o transferencias automatizadas).
- **Devoluciones automatizadas:** Todo retorno de material requerirá obligatoriamente la intervención manual del bibliotecario para evaluar físicamente el estado del libro; no existirán buzones de autodevolución interactivos.
- **Complejidad del sistema de recomendaciones:** Las sugerencias de lectura mostradas al usuario se basarán en consultas directas a la base de datos (por ejemplo, libros del mismo autor o género) y no mediante modelos de Inteligencia Artificial.
- **Validación legal de usuarios:** Aunque el administrador aprueba las cuentas y el sistema requiere una fotografía, la plataforma no se conectará a servicios de gobierno (RENAPO) para validar que los datos o la identidad sean genuinos.
- **Dependencia externa para registro:** El autocompletado de libros dependerá enteramente de bases de datos públicas mediante el ISBN; los ejemplares sin código de barras se tendrán que teclear al $100\%$ de manera manual.
- **Seguridad física:** El sistema genera registros digitales exactos, pero no controla mecanismos de seguridad física (ej. alarmas en puertas o torniquetes).

---

## 6. Definición del Producto Mínimo Viable (MVP) Priorizado

El Producto Mínimo Viable de este proyecto define el núcleo funcional esencial del sistema; es decir, el ciclo operativo mínimo y obligatorio que la aplicación debe ejecutar a la perfección para que la biblioteca pueda operar. Aunque el proyecto final se entregará como un ecosistema integral (incluyendo multas, bitácoras de auditoría y recomendaciones), todas estas características se construyen alrededor del siguiente núcleo (MVP):

1. **Prioridad 1 - Inventario automatizado (Alta de Libros):** La capacidad estricta de ingresar un ejemplar al sistema escaneando su código de barras (ISBN) y obteniendo sus datos desde la API externa, asegurando que exista un registro digital consultable.
2. **Prioridad 2 - Identificación única de Usuario:** El registro y aprobación de cuentas que culmina en la generación del código QR (credencial digital), el cual es la llave indispensable para autorizar cualquier movimiento en la plataforma.
3. **Prioridad 3 - Ciclo transaccional de Préstamo y Devolución:** El mecanismo central que vincula el código QR del alumno con el ISBN del libro para registrar salidas en el mostrador, así como la pantalla operativa para que el bibliotecario reciba y libere físicamente el material devuelto.
4. **Prioridad 4 - Resiliencia operativa (Modo Offline):** La capacidad innegociable de que el proceso de préstamo siga funcionando y guardando datos localmente en la computadora (mediante tecnología PWA) durante una caída de internet, garantizando que el servicio al usuario no se interrumpa.
5. **Prioridad 5 - Catálogo de disponibilidad:** Un buscador básico que permita al usuario saber si el libro que busca existe en el recinto y si está disponible para préstamo en ese momento.

---

## 7. Requerimientos Funcionales

### Gestión de Usuarios y Credenciales
- **RF-01:** El sistema debe permitir a los usuarios enviar una solicitud de registro o inscripción.
- **RF-02:** El portal administrativo debe contar con un panel para que el bibliotecario pueda revisar, aprobar o rechazar las solicitudes de registro.
- **RF-03:** Una vez aprobada la cuenta, el sistema debe generar automáticamente una credencial virtual que incluya la fotografía del usuario, datos personales y un código QR único identificador.

### Gestión de Material Bibliográfico
- **RF-04:** El sistema debe contar con una interfaz de captura que permita escanear el código de barras (ISBN) de un libro.
- **RF-05:** Al escanear el ISBN, el sistema debe conectarse a bases de datos bibliográficas públicas para extraer y autocompletar automáticamente el título, autor y portada del ejemplar.
- **RF-06:** En la misma pantalla de captura, el sistema debe mostrar un formulario manual para que el bibliotecario ingrese detalles administrativos internos (ej. estatus de compra o donación).
- **RF-07:** El sistema debe permitir la captura $100\%$ manual (tecleada) para aquellos libros o materiales que no cuenten con código de barras o ISBN.

### Préstamos y Devoluciones
- **RF-08:** El sistema debe registrar las salidas de material (préstamos) mediante la vinculación del código QR de la credencial del usuario con el código de barras (ISBN) del libro.
- **RF-09:** El sistema debe incluir una pantalla de devoluciones manuales operada por el bibliotecario, diseñada para confirmar la recepción del libro tras su evaluación física.
- **RF-10:** El portal de autogestión debe mostrar al usuario un panel de control con sus libros pendientes de entrega y el historial completo de sus lecturas pasadas.

### Catálogo Público y Búsquedas
- **RF-11:** El sistema debe contar con un catálogo público y visual que permita buscar libros por título o autor.
- **RF-12:** El buscador debe mostrar la disponibilidad del material en tiempo real, la imagen de la portada y su ubicación topográfica exacta (pasillo y estante).
- **RF-13:** El sistema debe sugerir recomendaciones de lectura básicas basadas en consultas directas a la base de datos (por ejemplo, coincidencias de mismo autor o género).

### Multas y Sanciones
- **RF-14:** El sistema debe calcular y detectar automáticamente cuando un préstamo exceda la fecha límite de entrega, generando el cargo correspondiente.
- **RF-15:** El sistema debe mostrar al bibliotecario un panel con los usuarios que presentan adeudos o reportes de material dañado.
- **RF-16:** El sistema debe permitir al bibliotecario registrar el pago de multas (exclusivamente como bitácora de efectivo) y aplicar condonaciones para liberar las cuentas de los usuarios.

### Auditoría y Trazabilidad
- **RF-17:** El sistema debe registrar de fondo (en una bitácora) todas las acciones críticas ejecutadas por el personal (ej. quién autorizó un préstamo, quién dio de baja un libro, quién registró o condonó una multa).

### Modo sin Conexión (Offline) y Sincronización
- **RF-18:** Ante una caída de red, el sistema debe guardar temporalmente los registros de préstamos y devoluciones en el almacenamiento de la computadora local.
- **RF-19:** El sistema debe contar con un panel de sincronización que muestre al administrador el estado de la red y los movimientos encolados pendientes.
- **RF-20:** El sistema debe sincronizar automáticamente (o permitir forzar la sincronización) de los movimientos locales hacia el servidor principal una vez que se restablezca la conexión a internet.

### Seguridad: Autenticación Multifactor (MFA)
- **RF-21:** El personal de biblioteca (ADMIN y BIBLIOTECARIO) debe autenticarse con un segundo factor TOTP (app autenticadora), con enrolamiento guiado y códigos de respaldo de un solo uso.
- **RF-22:** Las acciones delicadas (condonar o cobrar multas, cambiar tarifas, dar de baja libros o usuarios, dictaminar solicitudes, regenerar credenciales QR y gestionar personal) deben exigir una verificación MFA adicional (*step-up*) de un solo uso, ligada a la acción y de corta vigencia. Las operaciones de préstamo, devolución y sincronización offline quedan excluidas para preservar la continuidad operativa (RNF-04).
- **RF-23:** Los eventos de MFA (activación, verificación fallida, bloqueo, uso de código de respaldo, reinicio) deben registrarse en la bitácora de auditoría (RF-17).

---

## 8. Requerimientos No Funcionales

### Arquitectura, Interfaz y Despliegue
- **RNF-01 (Plataforma):** El sistema debe estar desarrollado como una plataforma web estructurada en dos áreas principales (Portal Administrativo y Portal de Autogestión).
- **RNF-02 (Despliegue):** La aplicación debe estar empaquetada mediante tecnología de contenedores (Docker) para facilitar su instalación tanto en servidores locales como en la nube.
- **RNF-03 (Accesibilidad Móvil):** El portal de autogestión (catálogo y credencial QR) debe ser accesible, responsivo y operable desde teléfonos móviles.

### Disponibilidad y Resiliencia
- **RNF-04 (Tolerancia a fallos de red):** El módulo de préstamos y devoluciones debe ser capaz de mantener la continuidad de las operaciones sin depender de una conexión activa a internet en todo momento.

### Limitaciones y Restricciones (Constraints)
- **RNF-05 (Restricción de Pagos):** El sistema no debe integrar pasarelas de cobro electrónico (tarjetas o transferencias); el control de multas funcionará estrictamente como bitácora de pagos en efectivo.
- **RNF-06 (Restricción de Devoluciones):** El sistema no debe contemplar la interacción con buzones de autodevolución automatizados; toda devolución exige intervención humana obligatoria.
- **RNF-07 (Restricción de Recomendaciones):** El motor de recomendaciones no debe utilizar modelos de Inteligencia Artificial; debe limitarse a consultas relacionales básicas de la base de datos.
- **RNF-08 (Validación de Identidad):** El sistema no debe conectarse a servicios gubernamentales (como RENAPO) para validar la autenticidad de los datos personales ingresados por los usuarios.
- **RNF-09 (Seguridad Física):** El sistema no debe integrarse ni controlar mecanismos de seguridad física de la infraestructura, como alarmas de puertas o torniquetes.
- **RNF-10 (Seguridad del segundo factor):** Los secretos TOTP deben almacenarse cifrados (AES-256-GCM) con una clave fuera de la base de datos y de los respaldos; la verificación debe impedir la reutilización de códigos y bloquear temporalmente tras intentos fallidos consecutivos.

---

## 9. Análisis de Riesgos

### Simbología de Colores y Niveles de Riesgo

| Color / Nivel | Rango (Probabilidad / Impacto) | Rango (Nivel de Riesgo $P \times I$) | Significado y Prioridad de Atención |
| :--- | :---: | :---: | :--- |
| 🟢 **Bajo (Verde)** | $1 - 2$ | $1 - 6$ | Riesgo insignificante o tolerable. Requiere monitoreo rutinario sin acciones inmediatas complejas. |
| 🟡 **Medio (Amarillo)** | $3$ | $8 - 10$ | Riesgo moderado. Requiere procedimientos operativos estándar y asignación de responsables para su control. |
| 🟠 **Alto (Naranja)** | $4$ | $12 - 16$ | Riesgo significativo. Requiere estrategias de mitigación activas y supervisión periódica por parte de la administración. |
| 🔴 **Muy Alto / Crítico (Rojo)** | $5$ | $20 - 25$ | Riesgo crítico que compromete la operación o integridad del sistema. Requiere atención e intervención inmediata con planes de contingencia urgentes. |

### Matriz de Riesgos

El análisis abarca factores técnicos, operativos y de seguridad derivados del planteamiento del problema, objetivos y alcances planteados:

| ID | Riesgo | Nivel | Consecuencia | Respuesta | Cómo se manejó |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **1** | Dependencia de bases de datos externas (APIs de ISBN como Google Books) | 🟠 Alto ($16$) | Imposibilidad de registrar libros o retrasos operativos si el servicio externo falla o no encuentra el ejemplar. | Se desarrolló un módulo de registro manual alternativo para libros no encontrados o sin conexión. | **Mitigar** (Reduce el impacto operativo al proveer un plan de contingencia secundario para no detener el registro). |
| **2** | Fallas en la lectura de códigos de barras (ISBN dañados o borrosos) | 🟡 Medio ($9$) | Retrasos en el escaneo e imposibilidad de ingresar el libro físicamente al sistema de forma automática. | Se habilitó la búsqueda e ingreso manual del código ISBN o título del material por el personal. | **Mitigar** (Reduce el impacto de la falla de hardware al ofrecer una vía de entrada de datos redundante). |
| **3** | Conflictos en la sincronización de datos offline (PWA) | 🟠 Alto ($12$) | Pérdida, duplicación o sobreescritura accidental de registros de préstamos y devoluciones al restablecer la conexión. | Se implementó un protocolo estricto de resolución de conflictos por *timestamp* y colas de sincronización prioritarias. | **Mitigar** (Reduce la probabilidad de colisión de datos controlando el orden estricto de inserción en el servidor). |
| **4** | Ausencia de verificación automática de identidad (CURP/Datos personales) | 🟠 Alto ($12$) | Creación de cuentas falsas, suplantación de identidad y posible robo de material bibliográfico. | Se estableció la validación física obligatoria de documentos por parte del personal previo a la entrega de la credencial. | **Mitigar** (Reduce la probabilidad de fraude al añadir una barrera de verificación humana obligatoria). |
| **5** | Sustracción física de libros por falta de arcos/barreras de seguridad | 🔴 Muy Alto ($20$) | Pérdida del acervo bibliográfico y daño al patrimonio de la biblioteca. | Se definió el control y verificación manual de tickets por personal en la salida y se planificó la futura integración RFID. | **Mitigar** (Reduce la probabilidad de robo inmediato mediante inspección física preventiva). |
| **6** | Fallas en hardware de terminales de autopréstamo (escáneres/cámaras) | 🟠 Alto ($12$) | Inoperatividad de los módulos de autogestión, generando filas y sobrecarga de trabajo manual al personal. | Se dispuso de periféricos de repuesto *plug-and-play* y se creó un protocolo de mantenimiento preventivo. | **Mitigar** (Reduce el tiempo de impacto del fallo al permitir un reemplazo inmediato del equipo dañado). |
| **7** | Resistencia al cambio o falta de capacitación de personal y usuarios | 🟡 Medio ($9$) | Subutilización del sistema, errores operativos frecuentes y frustración por parte de los usuarios. | Se desarrollaron talleres de capacitación, guías rápidas y acompañamiento presencial en el área de autopréstamo. | **Mitigar** (Reduce la probabilidad de error humano y abandono mediante la educación temprana de los usuarios). |
| **8** | Interrupción prolongada del suministro eléctrico | 🟠 Alto ($10$) | Apagado abrupto del servidor local, posible corrupción de base de datos e interrupción total del servicio. | Se instalaron sistemas de alimentación ininterrumpida (UPS) en el servidor local y terminales clave. | **Mitigar** (Reduce el impacto al proporcionar una ventana de tiempo segura para apagar el sistema sin pérdida de datos). |
| **9** | Configuración o fallas en los contenedores Docker en servidores locales | 🟡 Medio ($8$) | Caída de los servicios del sistema, inaccesibilidad a la plataforma web e indisponibilidad de la base de datos. | Se crearon scripts de automatización de despliegue, monitoreo continuo y políticas de respaldo periódico de base de datos. | **Mitigar** (Reduce el impacto y la pérdida de datos asegurando restauraciones rápidas y estandarizadas). |
| **10** | Discrepancia entre la ubicación física en estantes y el catálogo digital | 🟡 Medio ($9$) | Usuarios y personal no pueden localizar el material que aparece como disponible en el sistema, generando insatisfacción. | Se programaron auditorías de inventario periódicas con escaneo rápido de estanterías y actualización en tiempo real. | **Mitigar** (Reduce el impacto de la desorganización física al forzar una sincronización recurrente con la base de datos). |
| **11** | Saturación del almacenamiento local en navegadores (IndexedDB en PWA) | 🟢 Medio/Bajo ($6$) | El sistema offline deja de guardar nuevos préstamos y devoluciones, bloqueando la operación sin conexión a red. | Se programó la depuración y limpieza automática de transacciones sincronizadas con éxito. | **Mitigar** (Reduce la probabilidad de colapso del almacenamiento liberando proactivamente el espacio utilizado). |
| **12** | Vulnerabilidad de seguridad o filtración de datos sensibles de usuarios | 🟡 Medio ($8$) | Exposición de información personal de los usuarios, posibles problemas legales y pérdida de confianza institucional. | Se implementó cifrado de datos en reposo y en tránsito (HTTPS/SSL), junto con un control estricto de accesos por roles. | **Mitigar** (Reduce la probabilidad de acceso no autorizado y blinda la legibilidad de la información expuesta). |

---

## 10. Elección y Justificación de la Metodología

- **Metodología elegida:** Scrum (Marco de trabajo ágil).
- **Justificación:** Se elige Scrum debido a la naturaleza modular y escalable que requiere la arquitectura de **Biblio-TK**. Al estar dividido en componentes claramente diferenciados (portal administrativo, portal de autogestión de usuarios, módulo de préstamos y el sistema de sincronización *offline-first*), Scrum permite desarrollar y entregar incrementos de software $100\%$ funcionales al final de cada ciclo de trabajo (*Sprint*).

Esta metodología iterativa facilita la adaptación temprana ante posibles cambios en los requerimientos o en las reglas de negocio de la biblioteca, minimizando riesgos. Además, promueve la comunicación constante, la priorización de las características que aportan mayor valor (como el registro por ISBN y la capacidad de operar sin conexión a internet) y la rápida detección de bloqueos técnicos durante la implementación de bases de datos, el despliegue de la infraestructura, o la configuración de proxies inversos y túneles VPN.

### Roles del Equipo (5 integrantes) y Responsabilidades

Para el equipo (conformado por Enrique, David, Jesús Manuel, Iker y Emilio), Scrum se distribuye asignando los tres roles fundamentales del marco de trabajo para garantizar un desarrollo fluido y autogestionado:

1. **Product Owner (José Enrique Güereca Muñoz)**
   - **Responsabilidades:** Es la voz del cliente y de los usuarios finales (bibliotecarios y alumnos). Su tarea principal es maximizar el valor de **Biblio-TK**. Se encarga de crear, gestionar y priorizar los elementos del *Product Backlog* (historias de usuario y requisitos funcionales). Define qué se va a construir primero, asegurándose de que el equipo de desarrollo entienda perfectamente las reglas de negocio, como los cálculos de multas, el proceso de devoluciones manuales y cómo debe comportarse el sistema cuando se pierde la conexión. Asimismo, acepta o rechaza los incrementos al final del *Sprint* asegurando que cumplen los criterios de aceptación.
2. **Scrum Master (Jesús Manuel De La Rosa Guillén)**
   - **Responsabilidades:** Es el facilitador del equipo y garante de que la metodología Scrum se aplique correctamente. Ayuda a organizar y moderar los eventos (*Daily Scrum*, *Sprint Planning*, *Sprint Review* y *Retrospectiva*). Su labor crucial es eliminar los impedimentos o bloqueos técnicos que detengan al equipo de desarrollo (por ejemplo, problemas de configuración de red, caídas de servidores locales, problemas con zonas de firewall o dependencias de software). Protege al equipo de interrupciones externas para que mantengan el enfoque durante el *Sprint*.
3. **Equipo de Desarrollo / Development Team (Iker Jesús Flores Luna, David Jonatan Castañeda Valenzuela y Jesús Emilio Olvera Cortinas)**
   - **Responsabilidades:** Es un grupo multifuncional y autoorganizado encargado de construir el producto. Abarcan todas las áreas técnicas necesarias para entregar un incremento terminado: diseño de interfaces y componentes frontend, desarrollo backend (incluyendo *seeders* de bases de datos), estructuración de los esquemas y despliegue de la arquitectura del servidor. Estiman el esfuerzo de las tareas, deciden cómo van a construir los requerimientos técnicos y se comprometen con los objetivos del *Sprint*.

### Plan de Contingencia y Gestión de Riesgos del Equipo
Dado el tamaño reducido del equipo, se fomentará la propiedad colectiva del código y el conocimiento cruzado (*cross-training*) en todo el stack tecnológico de **Biblio-TK**.

Si un miembro del Equipo de Desarrollo se ausenta, los demás integrantes tendrán el contexto necesario para asumir las tareas críticas en curso (ya sea en el frontend o en la configuración de la infraestructura y redes), respaldados por la documentación técnica y las reuniones diarias. En caso de ausencia del Scrum Master, un miembro del equipo de desarrollo asumirá temporalmente la facilitación de los eventos diarios. Si el Product Owner no está disponible para resolver dudas inmediatas sobre reglas de negocio, el Scrum Master mediará basándose en el historial de refinamiento del *Backlog*, o el equipo priorizará tareas técnicas que no dependan de decisiones operativas urgentes, ajustando el alcance del *Sprint* si fuera estrictamente necesario.

---

## 11. Separación del Proyecto en Tareas

### Épica 1: Configuración de Infraestructura y Entorno Base
- **Tarea 1.1: Despliegue de Base de Datos y Backend**
  - **Descripción:** Consiste en la estructuración de PostgreSQL integrando Drizzle ORM, aunado a la arquitectura inicial del servidor con NestJS.
  - **Esfuerzo estimado:** Aproximadamente $16\text{ horas}$.
  - **Dependencias:** Sin prerrequisitos.
  - **Criterio de terminado:** Repositorio de datos operativo mediante contenedor Docker y servicio servidor recepcionando solicitudes e interconectado exitosamente.
- **Tarea 1.2: Inicialización de Frontend PWA y Proxy**
  - **Descripción:** Edificación de la plataforma web en Angular en formato PWA, junto con el enrutamiento de tráfico apoyado en Nginx.
  - **Esfuerzo estimado:** Aproximadamente $12\text{ horas}$.
  - **Dependencias:** Tarea 1.1.
  - **Criterio de terminado:** Sistema frontend ejecutable vía Nginx, disponiendo del *Service Worker* funcional para capacidades offline basales.

### Épica 2: MVP 1 - Inventario Automatizado (Alta de Libros)
- **Tarea 2.1: Módulo de registro por API externa (RF-04, RF-05)**
  - **Descripción:** Habilitación de lectura óptica del ISBN y enlace con bases públicas para auto-obtener título, creador y portada.
  - **Esfuerzo estimado:** Aproximadamente $20\text{ horas}$.
  - **Dependencias:** Tarea 1.2.
  - **Criterio de terminado:** Al escanear un código válido, la interfaz captura automáticamente los campos remotos y almacena la carátula correspondiente.
- **Tarea 2.2: Interfaz de captura manual y administrativa (RF-06, RF-07)**
  - **Descripción:** Diseño del formulario administrativo (adquisición o donación) y la opción de alta totalmente tipada para acervo sin código.
  - **Esfuerzo estimado:** Aproximadamente $8\text{ horas}$.
  - **Dependencias:** Tarea 2.1.
  - **Criterio de terminado:** El operador logra ingresar correctamente un volumen al catálogo, ya sea automatizado o manual, listándolo en el inventario.

### Épica 3: MVP 2 - Identificación Única de Usuario
- **Tarea 3.1: Flujo de solicitud y aprobación de cuentas (RF-01, RF-02)**
  - **Descripción:** Desarrollo de la captura pública de altas y la vista de administración para autorizar o denegar los accesos.
  - **Esfuerzo estimado:** Aproximadamente $14\text{ horas}$.
  - **Dependencias:** Tarea 1.2.
  - **Criterio de terminado:** La petición cambia de estatus en la base relacional tras ser dictaminada por el personal a cargo.
- **Tarea 3.2: Generador de Credencial Digital QR (RF-03)**
  - **Descripción:** Construcción del gafete virtual interactivo conteniendo retrato, expediente e identificación única mediante código QR.
  - **Esfuerzo estimado:** Aproximadamente $12\text{ horas}$.
  - **Dependencias:** Tarea 3.1.
  - **Criterio de terminado:** El socio verificado despliega su carnet responsivo en dispositivos móviles y la matriz QR resulta escaneable sin fallas.

### Épica 4: MVP 3 - Ciclo de Préstamos y Devoluciones
- **Tarea 4.1: Módulo transaccional de salidas (RF-08)**
  - **Descripción:** Programación del flujo que asocia el QR del usuario con el ISBN del libro para registrar la salida.
  - **Esfuerzo estimado:** Aproximadamente $18\text{ horas}$.
  - **Dependencias:** Tareas 2.2 y 3.2.
  - **Criterio de terminado:** Generación de un préstamo activo en el almacenamiento, actualizando de inmediato la disponibilidad del acervo.
- **Tarea 4.2: Devoluciones manuales y panel de usuario (RF-09, RF-10)**
  - **Descripción:** Configuración de la pantalla administrativa de recepción del material físico y el tablero para seguimiento de consultas previas.
  - **Esfuerzo estimado:** Aproximadamente $14\text{ horas}$.
  - **Dependencias:** Tarea 4.1.
  - **Criterio de terminado:** El ejemplar conmuta a disponibilidad confirmada tras la entrega, reflejando el cambio en la interfaz del alumno.

### Épica 5: MVP 4 - Resiliencia Operativa (Modo Offline)
- **Tarea 5.1: Persistencia local con IndexedDB (RF-18)**
  - **Descripción:** Ajustes en el cliente para retener préstamos y entregas en el almacenamiento local al interrumpirse la conectividad.
  - **Esfuerzo estimado:** Aproximadamente $25\text{ horas}$.
  - **Dependencias:** Tareas 4.1 y 4.2.
  - **Criterio de terminado:** El software procesa registros encolados en IndexedDB de forma transparente en ausencia total de red.
- **Tarea 5.2: Panel de sincronización y estado de red (RF-19, RF-20)**
  - **Descripción:** Implementación del patrón *Observer* para identificar el restablecimiento del enlace y vaciar las colas hacia la base central.
  - **Esfuerzo estimado:** Aproximadamente $18\text{ horas}$.
  - **Dependencias:** Tarea 5.1.
  - **Criterio de terminado:** Al retornar la señal, la vista confirma la transmisión de movimientos pendientes e impacta el servidor de fondo.

### Épica 6: MVP 5 y Gestión Administrativa
- **Tarea 6.1: Catálogo Público y Recomendaciones (RF-11 a RF-13)**
  - **Descripción:** Desarrollo del buscador con métricas en tiempo real, localización en estantes y sugerencias relacionales por autor o categoría.
  - **Esfuerzo estimado:** Aproximadamente $14\text{ horas}$.
  - **Dependencias:** Tarea 2.2.
  - **Criterio de terminado:** Consultas por título o responsable que retornan con precisión la ubicación topográfica en los anaqueles.
- **Tarea 6.2: Automatización de Multas y Auditoría (RF-14 a RF-17)**
  - **Descripción:** Monitoreo de vigencias para penalizaciones, consola de caja en efectivo y el registro encubierto de acciones del personal.
  - **Esfuerzo estimado:** Aproximadamente $20\text{ horas}$.
  - **Dependencias:** Tarea 4.2.
  - **Criterio de terminado:** Asignación automática de recargos por retraso, cobro asentado por el operador y trazabilidad registrada en la bitácora.

---

## 12. Cronograma de Desarrollo

| Sprint | Nombre del Sprint | Fechas de Ejecución | Secuencia Operativa de Actividades | Asignación de Roles | Criterio de Entrega (Hito) |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **Sprint 1** | Configuración de Infraestructura y Entorno | 01 al 09 de octubre de 2026 | • Estructuración de BD relacional (PostgreSQL + Drizzle ORM).<br>• Despliegue inicial de backend (NestJS) y cliente web (Angular PWA).<br>• Orquestación en Docker y ruteo con Nginx. | Desarrollo (David y Emilio) + Scrum Master (Jesús Manuel) | Infraestructura base operativa ejecutándose en entornos locales interconectados exitosamente mediante proxy inverso. |
| **Sprint 2** | MVP 1 - Inventario Automatizado | 10 al 18 de octubre de 2026 | • Habilitación de lectura de ISBN y formularios de captura administrativa.<br>• Conexión con servicios remotos para extracción de metadatos (Google Books). | Desarrollo (Iker y Emilio) + supervisión del PO (Enrique) | Confirmación del alta automatizada de volúmenes procesando el código de barras y recuperando las carátulas. |
| **Sprint 3** | MVP 2 - Identificación Única de Usuario | 19 al 27 de octubre de 2026 | • Diseño del portal público de inscripción y consola para dictaminación de cuentas.<br>• Programación del motor de emisión de credenciales digitales con QR. | Desarrollo (Emilio y David) | Generación, dictaminación y despliegue responsivo de gafetes virtuales legibles en entornos móviles. |
| **Sprint 4** | MVP 3 - Ciclo de Préstamos y Devoluciones | 28 de octubre al 05 de noviembre de 2026 | • Lógica de salida asociando matriz QR con ISBN.<br>• Interfaz para devoluciones con verificación física previa.<br>• Panel de control e historial transaccional para socios. | Desarrollo (David e Iker) | Ejecución completa del ciclo de salida y entrega con actualización inmediata en el estado de la cuenta. |
| **Sprint 5** | MVP 4 - Resiliencia Operativa (Modo Offline) | 06 al 14 de noviembre de 2026 *(por confirmar)* | • Configuración de IndexedDB para retener transacciones locales.<br>• Observador de conectividad y consola de movimientos encolados.<br>• Protocolo de transmisión automática al restablecer red. | Desarrollo (David, Iker y Emilio) | Registro exitoso de salidas sin acceso a internet y su sincronización transparente hacia el servidor principal al retornar la red. |
| **Sprint 6** | MVP 5 - Catálogo Público de Disponibilidad | 15 al 30 de noviembre de 2026 | • Programación del buscador de acervo (obra o autor).<br>• Indicadores de disponibilidad en tiempo real y sugerencias relacionales por categoría. | Desarrollo (Emilio e Iker) | Consultas públicas que arrojen con precisión la ubicación topográfica (anaquel y estante) del material. |
| **Sprint 7** | Gestión Administrativa y Cierre | 01 al 06 de diciembre de 2026 | • Procesos en segundo plano para recargos automáticos por retraso.<br>• Panel para cobros en efectivo y condonaciones.<br>• Esquema de auditoría y trazabilidad para el personal. | Todo el Equipo de Desarrollo + Revisión final del PO (Enrique) | Verificación exitosa de la bitácora registrando la identidad del operador y la marca temporal de cada acción realizada. |

---

## 13. Definición de Arquitectura Web y Stack Tecnológico

### Arquitectura y Estructura del Sistema
El desarrollo del sistema implementará una arquitectura **cliente-servidor fundamentada en una API RESTful**. Esta división resulta esencial, ya que posibilita que tanto el Portal Administrativo como el Portal de Autogestión consuman los mismos servicios e integración de datos desde un backend central, optimizando la escalabilidad y simplificando el mantenimiento continuo de la plataforma.

### Tecnologías Seleccionadas y Justificación Técnica

- **Backend (Lógica Operativa y API): NestJS (TypeScript)**
  - *Justificación:* Al abordar un entorno con demanda simultánea y reglas operativas estrictas (como el procesamiento automatizado de sanciones y la sincronización de registros), NestJS ofrece un diseño modular y estrictamente tipado que disminuye las fallas en ejecución. Su organización mediante servicios y controladores agiliza la integración de una API escalable y documentada.
- **Base de Datos y ORM: PostgreSQL con Drizzle ORM**
  - *Justificación:* PostgreSQL asegura la consistencia relacional de la información crítica (cuentas de usuarios, historial de préstamos y la bitácora de auditoría). La inclusión de Drizzle ORM responde a su desempeño superior, compatibilidad nativa con TypeScript y su precisión para ejecutar consultas SQL tipadas, lo que resulta fundamental para correlacionar los préstamos activos con los plazos de entrega.
- **Frontend (Entornos Web): Angular 20+ (Habilitado como PWA)**
  - *Justificación:* Se proyecta la edificación de aplicaciones web progresivas (PWA) para garantizar el funcionamiento ininterrumpido sin conexión a la red. Esta tecnología facilita la administración del almacenamiento local (almacenando las salidas en cola mediante IndexedDB en el navegador) y efectúa el envío automático una vez restablecido el servicio de internet.
- **Infraestructura y Despliegue: Docker, Docker Compose y Nginx**
  - *Justificación:* En concordancia con los alcances estipulados, la solución requiere integrarse de forma empaquetada. La tecnología de contenedores Docker permite unificar la base de datos, el backend y la interfaz para garantizar su ejecución estandarizada en cualquier infraestructura. Nginx canalizará el tráfico de datos de forma segura. Esta arquitectura favorece la implementación tanto en servidores locales (utilizando entornos como Rocky Linux) como en servidores en la nube.

---

## 14. Selección de Patrones de Diseño

La adopción de patrones de diseño constituye un pilar esencial para solventar desafíos recurrentes en el desarrollo de software, estructurando el comportamiento y formalizando la arquitectura del código fuente:

| Categoría | Patrón Seleccionado | Justificación Técnica |
| :--- | :--- | :--- |
| **Patrón Arquitectónico** | **MVC (Modelo-Vista-Controlador) adaptado a API** | Constituye el estándar para desacoplar la persistencia y consulta de datos (Modelo), la experiencia visual de las plataformas (Vista) y la orquestación que gestiona los flujos de préstamos o la captura de material (Controlador). En ecosistemas como NestJS, esta arquitectura preserva la mantenibilidad y el orden del sistema. |
| **Patrón Estructural** | **Patrón Repositorio (*Repository Pattern*)** | Se implementará con el propósito de encapsular la capa de persistencia hacia la base de datos (PostgreSQL/Drizzle). En caso de que la institución requiera modificar la infraestructura subyacente, los controladores principales permanecerán intactos al vincularse de manera directa únicamente con la capa del repositorio. |
| **Patrón de Creación** | **Inyección de Dependencias (*Dependency Injection*)** | Integrado ampliamente en entornos modernos (tales como NestJS y Angular), faculta la provisión de módulos (como la lógica para determinar sanciones o la consulta externa mediante ISBN a Google Books) directamente en los puntos requeridos, incentivando las pruebas unitarias y minimizando el acoplamiento estructural. |
| **Patrón de Comportamiento** | **Patrón Observador (*Observer Pattern*)** | Resulta fundamental para garantizar la resiliencia offline. La interfaz del cliente monitoreará de manera continua el estado de la red; al registrar la reconexión (evento), notificará de inmediato a los procesos en cola para transmitir los movimientos pendientes hacia el servidor central. |

---

## 15. Wireframes

Para validar los requerimientos funcionales y la experiencia de usuario (UX) antes de la fase de desarrollo, se diseñó un prototipo navegable de baja/media fidelidad utilizando la herramienta **Figma**. Este prototipo ilustra la estructura, distribución de elementos y flujo de navegación de los dos portales principales del sistema **Biblio-TK**: el Portal de Autogestión (Usuario) y el Portal Administrativo (Bibliotecario).

### A. Vistas del Portal de Autogestión (Usuario Final)
Se priorizó un diseño limpio e intuitivo para que los estudiantes puedan gestionar sus necesidades sin asistencia. Las pantallas clave implementadas son:
1. **Mi Credencial Digital:** Muestra la tarjeta virtual del usuario con su fotografía, datos institucionales (matrícula, carrera), vigencia y el código QR central que servirá como llave para los préstamos. Incluye botones para descargar en PDF o imprimir.
2. **Catálogo de Libros:** Un buscador visual que permite filtrar los libros por categoría, disponibilidad o formato. Muestra las portadas de los libros en una cuadrícula y botones directos para solicitar el material.
3. **Mis Préstamos y Devoluciones:** Un panel de control (*dashboard*) donde el usuario puede ver métricas rápidas (préstamos activos, próximos a vencer, historial). Incluye una tabla detallada con el estatus de cada libro (ej. `"En tiempo"`, `"Por vencer"`) y la fecha límite de retorno.
4. **Autopréstamo y Ticket:** Una interfaz diseñada para quioscos o terminales de autoservicio. Guía al usuario en dos pasos: primero valida su identidad y luego le permite escanear los libros a retirar. Al finalizar, genera una vista previa de un ticket o comprobante digital con el resumen de la operación.

### B. Vistas del Portal Administrativo (Personal de Biblioteca)
El diseño para el personal se centró en la densidad de información y la eficiencia operativa. Las pantallas desarrolladas incluyen:
1. **Préstamos y Devoluciones de Mostrador:** Una pantalla de operación rápida dividida en dos secciones: identificación por QR del alumno y escaneo de código de barras (ISBN) del libro. En la parte inferior, muestra un registro de los últimos movimientos del turno.
2. **Inventario General de Libros:** Una tabla de control que enlista el libro completo con su código, número de copias físicas disponibles y estado general.
3. **Alta de Nuevo Material (ISBN):** El formulario de captura ágil. Permite escanear o ingresar el ISBN en la parte superior para consultar la base de datos externa y autocompletar la ficha de catalogación (título, autor, editorial, etc.).
4. **Aprobaciones y Multas:** Un panel unificado de gestión de conflictos. La pestaña de `"Aprobaciones"` permite autorizar solicitudes de usuarios o prórrogas, mientras que la vista de `"Multas"` lista a los alumnos con adeudos activos por retraso o daño, permitiendo registrar el cobro o condonar la deuda.
5. **Sincronización Local / Modo Offline:** Interfaz técnica para monitorear el sistema. Muestra el estado de la conexión y cuantifica las operaciones (préstamos, devoluciones) retenidas en el almacenamiento local del navegador. Permite visualizar la cola de operaciones pendientes y forzar la sincronización hacia el servidor principal cuando la red se restablece.

> 🔗 **Prototipo en Figma:** [Biblio-TK en Figma](https://www.figma.com/design/JPGkQqTHZraevU9aAg8lJ1/Sin-t%C3%ADtulo?node-id=0-1&p=f&t=akgN8GP6CiS3pPYb-0)

---

## 16. Definición de Contenido

### 1. Tono de Comunicación
- **Portal Administrativo (Personal de Biblioteca):** Se empleará una redacción estrictamente técnica, formal y ejecutiva, priorizando la precisión técnica, la fluidez operativa y la optimización de los procesos diarios del personal.
- **Portal de Autogestión (Usuario Final):** Se mantendrá una línea accesible, dinámica e intuitiva, enfocada en simplificar la navegación del estudiante, enriquecer la experiencia de uso y promover el descubrimiento bibliográfico.

### 2. Inventario de Textos
- **Textos de Interfaz (UI):** Elementos de guía y navegación (`"Catálogo"`, `"Mi Credencial"`, `"Mis Préstamos"`), botones para detonar acciones (`"Renovar"`, `"Solicitar"`, `"Exportar PDF"`) y mecanismos para el filtrado de consultas.
- **Estados y Alertas:** Mensajes sobre la condición del material (`"Disponible ahora"`, `"Préstamo en sala"`) y el seguimiento de entregas (`"En tiempo"`, `"Por vencer"`, `"Vencido"`). Asimismo, se contemplan avisos del sistema para monitorear la pérdida de red y la posterior confirmación de sincronización.
- **Textos Legales y Correos:** Leyendas normativas sobre el tratamiento de datos durante el registro de solicitudes, conjuntamente con los términos de uso desplegados en el carnet digital.

### 3. Inventario de Imágenes e Iconografía
- **Portadas de Libros:** Portadas digitales obtenidas de manera dinámica mediante el consumo de APIs bibliográficas externas (ej. Google Books). Se incluirá un recurso gráfico por defecto (*placeholder*) para aquellas obras que carezcan de carátula remota.
- **Fotografías de Usuarios:** Retratos oficiales del alumnado e inscritos, integrados directamente en la credencial virtual para asegurar su validación.
- **Códigos QR:** Identificadores matriciales generados por la plataforma que facilitan la lectura ágil y la autenticación del usuario en el mostrador de atención.
- **Iconografía e Identidad:** Logotipos representativos del proyecto (**"Biblio-TK"**) y una colección estandarizada de iconos para diferenciar áreas del conocimiento (Tecnología, Ciencias, Humanidades) y las secciones del tablero principal.

### 4. Inventario de Fuentes Tipográficas
- **Tipografía Primaria (Títulos, Encabezados y Menús):** Se incorporará una fuente *Sans-Serif* moderna de alta legibilidad (estilo *Inter*, *Roboto* o *Montserrat*), garantizando una adaptación responsiva impecable en dispositivos móviles.
- **Tipografía Secundaria (Datos, Tablas y Formularios):** Se utilizará una variante *monoespaciada* para proyectar con absoluta nitidez los registros alfanuméricos sensibles, tales como códigos ISBN, matrículas y fechas clave, previniendo equivocaciones en la captura.

### 5. Criterios de Selección y Licencias
- **Datos y Portadas Bibliográficas:** El uso de los metadatos y cubiertas recopilados desde repositorios públicos de ISBN se sustenta bajo la doctrina de uso legítimo informativo, cumpliendo los lineamientos de acceso de las fuentes consultadas.
- **Fotografías y Datos de Usuarios:** Quedarán blindados bajo las políticas de protección de datos de la institución; el solicitante otorgará su conformidad al registrarse para autorizar la integración de su fotografía en el carnet digital y los controles de acceso.
- **Recursos Visuales (Iconos y Fuentes):** El ecosistema de fuentes e iconografía se obtendrá exclusivamente de catálogos de código abierto bajo licencias permisivas (OFL, MIT o Apache 2.0), evitando cualquier costo extraordinario o contingencia de propiedad intelectual.