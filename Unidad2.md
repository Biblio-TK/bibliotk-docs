# Índice

1. MAQUETADO Y PROTOTIPADO  
2. Justificación de la herramienta y plataforma de versionamiento  
3. Definición y diseño del flujo de trabajo (Workflow)  
4. Configuración y parámetros del entorno de versiones  
5. Repositorio en funcionamiento y evidencias  
6. Diagramas del sistema (Arquitectura / Casos de uso / DER)

# MAQUETADO Y PROTOTIPADO

[https\://www\.figma.com/design/JPGkQqTHZraevU9aAg8lJ1/Sin-t%C3%ADtulo?node-id=0-1\&p=f\&t=akgN8GP6CiS3pPYb-0](https://www.figma.com/design/JPGkQqTHZraevU9aAg8lJ1/Sin-t%C3%ADtulo?node-id=0-1&p=f&t=akgN8GP6CiS3pPYb-0)  
Se diseño e implemento un prototipo interactivo de media/alta fidelidad en Figma estructurado en dos areas operativas principales:

* **Portal de Autogestion (Lector):** Incluye las interfaces de emision de credencial digital con codigo QR dinamico, explorador del catalogo publico con filtros por facetas y disponibilidad en tiempo real, asi como el panel de seguimiento de prestamos activos y fechas limites de devolucion.  
* **Portal Administrativo (Bibliotecario):** Contempla el modulo de mostrador para registro rapido de salidas mediante lectura de QR/ISBN, vista de devoluciones manuales con inspeccion fisica del ejemplar, modulo de caja para multas en efectivo y la consola de monitorizacion de la cola de sincronizacion offline.

# 

# 

# 

# 

# 

# 

# Justificación de la herramienta y plataforma de versionamiento

Para el control de versiones del proyecto **Biblio-TK**, se seleccionó **Git** como sistema de control de versiones distribuido y **GitHub** como plataforma de alojamiento remoto.

* **Justificación técnica de Git:** Al tratarse de un equipo multidisciplinario de cinco integrantes trabajando de manera paralela en áreas críticas (Frontend PWA, Backend en NestJS, diseño de esquemas en PostgreSQL con Drizzle ORM e infraestructura), Git ofrece una arquitectura distribuida que previene cuellos de botella y pérdidas accidentales de código. Su sistema eficiente de ramificación (*branching*) y combinación (*merging*) permite aislar el desarrollo de características complejas —tales como la persistencia en IndexedDB o el motor de auditoría— sin comprometer la estabilidad del sistema base.  
* **Justificación técnica de GitHub:** GitHub fue elegido por su integración nativa con flujos ágiles bajo la metodología Scrum. La plataforma centraliza la revisión formal de código mediante *Pull Requests*, facilitando la inspección por pares (*peer review*), el seguimiento de incidencias (*issues*) vinculadas al backlog y la documentación técnica accesible en formato Markdown. Asimismo, provee mecanismos de seguridad esenciales como la protección de ramas principales, control de accesos por roles y la preparación para integración continua (CI/CD) mediante GitHub Actions.

# Definición y diseño del flujo de trabajo (Workflow)

El equipo trabaja con un flujo basado en **GitHub Flow con rama de integración `develop`**: todo cambio entra por Pull Request a `develop`, que se despliega automáticamente al servidor, y `main` solo recibe versiones liberadas. El detalle actualizado y las métricas reales están en [Unidad 3 — 07 Git y políticas de PR](./Unidad3/07-git-y-politicas-pr.md).

## A. Estructura y Nomenclatura de Ramas

* **`main` (Release):** Solo versiones liberadas y etiquetadas (SemVer). Protegida por ruleset: sin *push* directo, sin *force push* ni borrado.
* **`develop` (Integración):** Rama por defecto. Recibe todos los Pull Requests; cada fusión pasa CI y se despliega al VPS. Misma protección que `main`.
* **`feat/<descripcion>`** (o `feature/`): Nuevas funcionalidades, creadas desde `develop` (ej. `feat/sesion-expirada-guards`, `feature/escaneo-isbn`).
* **`fix/<descripcion>`:** Corrección de defectos (ej. `fix/offline-mostrador`).
* **`ci/`, `chore/`, `style/`, `docs/`:** Pipelines, mantenimiento, estilos y documentación.

## B. Ciclo Operativo de Desarrollo

1. **Issue:** la tarea se registra como issue con contexto, alcance, criterios de aceptación y responsable.
2. **Sincronización:** `git checkout develop && git pull origin develop`.
3. **Aislamiento:** `git checkout -b feat/nombre-tarea`.
4. **Commits estructurados:** *Conventional Commits* validados por Husky + Commitlint; `lint-staged` aplica ESLint y Prettier en cada commit. Ejemplos:
   1. `feat(offline): persistir préstamos en IndexedDB`
   2. `fix(multas): evitar doble cargo por retraso`
5. **Pull Request hacia `develop`** con la plantilla del repositorio y `Closes #N`.
6. **Integración continua obligatoria:** lint, build y pruebas (y migraciones Flyway en infra) deben pasar.
7. **Revisión:** aprobación obligatoria de un *code owner* (el *Product Owner* `@EGuereca` o el *Scrum Master* `@LGSUSDLR`), con conversaciones resueltas; si se suben cambios después de aprobar, la aprobación se invalida.
8. **Fusión y limpieza:** *merge* a `develop`, borrado de la rama y despliegue automático.
9. **Liberación:** PR `develop` → `main` con etiqueta de versión.

# Configuración y parámetros del entorno de versiones

Para asegurar la integridad, trazabilidad y confidencialidad en el desarrollo colaborativo de Biblio-TK, se establecieron los siguientes parámetros y controles técnicos en el entorno de versiones:

## A. Parámetros Iniciales del Repositorio

* **Ramas protegidas:** `develop` (rama por defecto) y `main` están cubiertas por un ruleset que exige Pull Request y CI en verde, y bloquea la eliminación y las reescrituras forzadas (*force push*). Además exige la aprobación de un *code owner* (`.github/CODEOWNERS`: `@EGuereca` y `@LGSUSDLR`), invalida aprobaciones previas al subir cambios y obliga a resolver las conversaciones de revisión.  
* **Estandarización de Fin de Línea y Codificación:** Configuración global de codificación en UTF-8 y normalización de saltos de línea LF mediante .gitattributes para evitar discrepancias entre entornos Linux y Windows.

## B. Control de Accesos y Permisos

* **Organización en GitHub:** Repositorio alojado bajo la organización oficial de Biblio-TK.  
* **Roles y Permisos:** Acceso granular asignado exclusivamente a los cinco miembros del equipo con permisos de colaboradores activos (Write), restringiendo los privilegios de administración y cambios en configuraciones sensibles al Scrum Master y Product Owner.

## C. Archivo de Exclusión (.gitignore)

Se implementó un archivo .gitignore estricto y centralizado para prevenir la subida de archivos temporales, binarios, dependencias y credenciales sensibles:

* **Dependencias:** node\_modules/, vendor/  
* **Compilación y Salidas:** dist/, .next/, build/, out/  
* **Entorno y Secretos:** .env, .env.local, .env.production  
* **Archivos del Sistema Operativo e IDEs:** .vscode/, .idea/, .DS\_Store, Thumbs.db

## D. Llaves y Credenciales de Seguridad

* **Autenticación SSH y Personal Access Tokens (PAT):** Eliminación del uso de contraseñas tradicionales en consola; la interacción remota se realiza mediante llaves criptográficas SSH y tokens con permisos de expiración acotados.  
* **Manejo de Secretos:** Implementación de plantillas .env.example para documentar las variables de entorno requeridas (cadenas de conexión a PostgreSQL, secretos de JWT, puertos) sin exponer contraseñas reales ni llaves de APIs externas en el historial de Git.

# Repositorio en funcionamiento y evidencias

El proyecto se encuentra centralizado en el repositorio remoto oficial de la organizacion Biblio-TK:

* Historial de confirmaciones estructurado bajo la convencion de Conventional Commits (feat, fix, docs, refactor, chore), garantizando trazabilidad en cada incremento.  
* Flujo con ramas `feat/` y `fix/` creadas desde `develop` e integradas exclusivamente mediante Pull Requests con CI obligatorio (127 PRs fusionados al 8 de diciembre de 2026).  
* Evidencia de trabajo colaborativo y balanceado entre los cinco integrantes del equipo de desarrollo, cumpliendo con los objetivos y tareas asignadas durante los Sprints.

# Diagramas del sistema (Arquitectura / Casos de uso / DER)

## A. Diagrama de Arquitectura del Sistema (Offline-First)

Ilustra la infraestructura cliente-servidor distribuida: interfaces PWA con persistencia local en IndexedDB y Service Workers, comunicadas mediante una API REST en NestJS con la base de datos central PostgreSQL y el subsistema de auditoria de eventos.

[DIagramas](https://drive.google.com/drive/folders/1WV9e6fJDRpmhfALdKrr33_Cw9FD785pD)

## B. Diagrama de Casos de Uso y Flujo Operativo (BPMN)

Modela los procesos de negocio de la biblioteca, especificando los roles de usuario (Lector, Bibliotecario y Administrador), el circuito de prestamo/devolucion y los caminos de excepcion durante la operacion sin conexion a red.

[DIagramas](https://drive.google.com/drive/folders/1WV9e6fJDRpmhfALdKrr33_Cw9FD785pD)

## C. Diagrama Entidad-Relacion (DER)

Representa el modelo relacional en tercera forma normal (3FN) que da soporte a las doce tablas y tipos ENUM detallados en el Diccionario de Datos, garantizando la consistencia transaccional y la integridad referencial.

https\://github.com/Biblio-TK/bibliotk-infra/blob/develop/database/docs/schema-diagram.md  

---

## 📖 Diccionario de Datos

Consulta el detalle completo de los tipos de datos (`ENUM`), entidades, atributos, llaves y restricciones del esquema relacional en el siguiente documento:

- [Diccionario de Datos Oficial — Biblio-TK](./diccionarioDatos.md)

