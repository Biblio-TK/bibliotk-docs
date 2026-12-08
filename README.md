# 📚 Biblio-TK — Repositorio de Documentación

![Base de Datos](https://img.shields.io/badge/Base%20de%20Datos-PostgreSQL%20%2B%20Drizzle%20ORM-336791?logo=postgresql&logoColor=white)
![Backend](https://img.shields.io/badge/Backend-NestJS-E0234E?logo=nestjs&logoColor=white)
![Frontend](https://img.shields.io/badge/Frontend-Angular%20PWA-DD0031?logo=angular&logoColor=white)
![Infraestructura](https://img.shields.io/badge/Infraestructura-Docker%20%2B%20Nginx-2496ED?logo=docker&logoColor=white)

Bienvenido al repositorio oficial de documentación de **Biblio-TK**, un **Sistema Integral de Gestión Bibliotecaria** diseñado bajo una arquitectura *Offline-First* para modernizar, automatizar y agilizar los procesos operativos de bibliotecas académicas y públicas.

---

## 📖 Contexto del Sistema

Las bibliotecas tradicionales suelen enfrentar cuellos de botella operativos como la captura manual de libros, la parálisis del servicio ante caídas de internet, discrepancias de inventario y largas filas en mostrador. **Biblio-TK** resuelve estas problemáticas mediante una plataforma web progresiva (PWA) estructurada en dos portales principales:

### 🛠️ Portal Administrativo (Personal de Biblioteca)
- **Inventario Automatizado por ISBN:** Registro ágil de libros escaneando el código de barras (ISBN) para extraer automáticamente título, autor y portada desde bases de datos externas, complementado con captura administrativa (compra/donación) o manual.
- **Gestión de Usuarios:** Panel de revisión, aprobación o rechazo de solicitudes de registro.
- **Préstamos, Devoluciones y Multas:** Salida de material vinculando el código QR del lector con el ISBN del ejemplar, recepción manual con inspección física del estado del libro y control de adeudos/condonaciones en efectivo.
- **Resiliencia Operativa (Modo Offline) y Auditoría:** Almacenamiento local temporal (`IndexedDB`) ante caídas de red con sincronización automática al restablecer la conexión, respaldado por una bitácora de trazabilidad de acciones críticas.

### 🎓 Portal de Autogestión (Usuario Final / Lector)
- **Credencial Digital QR:** Generación automática de gafete virtual con fotografía, datos institucionales y código QR único para identificación rápida en mostradores o quioscos de autopréstamo.
- **Catálogo Público y Recomendaciones:** Buscador visual con indicadores de disponibilidad en tiempo real, ubicación topográfica exacta (pasillo y estante) y sugerencias de lectura.
- **Panel de Control del Lector:** Consulta de préstamos activos, fechas límite de devolución e historial de lectura.

---

## 📂 Índice de Documentación

En este repositorio se concentran los entregables técnicos y de análisis del proyecto divididos por unidades:

- 📄 **[Unidad 1 — Análisis, Planeación y Arquitectura del Sistema](./Unidad1.md)**  
  Contiene el planteamiento del problema, justificación, objetivos, alcances, limitaciones, definición del MVP, requerimientos funcionales y no funcionales, matriz de riesgos, metodología ágil (Scrum), cronograma de desarrollo, stack tecnológico, patrones de diseño y wireframes.

- 📄 **[Unidad 2 — Maquetado, Control de Versiones y Modelado del Sistema](./Unidad2.md)**  
  Documenta el prototipado en Figma, justificación de Git y GitHub, flujo de trabajo (*GitHub Flow*), configuración de seguridad del repositorio, diagramas del sistema (Arquitectura, Casos de Uso/BPMN, DER) y el enlace al Diccionario de Datos.

- 📄 **[Unidad 3 — Entrega del Proyecto: Implementación, Seguridad y Gestión](./Unidad3/README.md)**  
  Evidencia de la implementación frente a la rúbrica de entrega:
  - [01 — Alineación con el MVP](./Unidad3/01-alineacion-mvp.md) | [02 — UI/UX vs Prototipo](./Unidad3/02-ui-ux-vs-prototipo.md) | [03 — Frontend, Backend, Integración y BD](./Unidad3/03-arquitectura-front-back-bd.md) | [04 — Patrones de Diseño](./Unidad3/04-patrones-diseno.md)
  - [05 — Autenticación, Multisesiones y Recuperación](./Unidad3/05-autenticacion-sesiones-recuperacion.md) | [06 — Rutas Seguras y OWASP](./Unidad3/06-seguridad-rutas-owasp.md) | [07 — Git y Políticas de PR](./Unidad3/07-git-y-politicas-pr.md) | [08 — Metodología y Riesgos por Sprint](./Unidad3/08-metodologia-y-riesgos-por-sprint.md)

- 📄 **[Unidad 4 — Pruebas, Seguridad, CI/CD, Liberación, Operación y Manual de Usuario](./Unidad4/README.md)**  
  Concentra los 12 entregables de aseguramiento de calidad, despliegue y operación de **Biblio-TK v1.0.0**:
  - [01 — Plan de Pruebas](./Unidad4/01-plan-de-pruebas.md) | [02 — Pruebas Unitarias](./Unidad4/02-pruebas-unitarias.md) | [03 — Pruebas de Integración](./Unidad4/03-pruebas-integracion.md)
  - [04 — Pruebas Funcionales / E2E](./Unidad4/04-pruebas-funcionales-e2e.md) | [05 — Pruebas de Seguridad](./Unidad4/05-pruebas-seguridad.md) | [06 — Casos de Prueba](./Unidad4/06-casos-de-prueba.md)
  - [07 — Registro y Gestión de Defectos](./Unidad4/07-registro-defectos.md) | [08 — CI/CD y Automatización](./Unidad4/08-ci-cd.md) | [09 — Proceso de Liberación (Release)](./Unidad4/09-proceso-release.md)
  - [10 — Despliegue en Producción (`https://biblio-tk.duckdns.org`)](./Unidad4/10-despliegue-produccion.md) | [11 — Monitoreo y Logging](./Unidad4/11-monitoreo-logging.md) | [12 — Manual de Usuario](./Unidad4/12-manual-usuario.md)

---

## 💻 Stack Tecnológico

| Capa | Tecnología | Propósito Principal |
| :--- | :--- | :--- |
| **Frontend** | Angular 21 (PWA) + IndexedDB | Interfaces de usuario responsivas y persistencia local sin conexión. |
| **Backend** | NestJS (TypeScript) | API RESTful modular, autenticación JWT/MFA, recuperación SMTP, auditoría y sincronización. |
| **Base de Datos** | PostgreSQL 16 + Flyway (`V1`–`V9`) + Drizzle ORM | Persistencia relacional transaccional, integridad referencial, índices `pg_trgm` y bitácora. |
| **Almacenamiento** | MinIO (S3-Compatible) | Almacenamiento de portadas de libros y fotografías de usuarios (`/uploads/`). |
| **Infraestructura y CI/CD** | Docker + Docker Compose + Nginx HTTPS (TLS 1.2/1.3) + GitHub Actions / GHCR | Contenerización estandarizada, proxy inverso en [`https://biblio-tk.duckdns.org`](https://biblio-tk.duckdns.org) y despliegue automatizado en VPS. |

---

## 👥 Información Académica y Equipo de Desarrollo

**Institución:** Universidad Tecnológica de Torreón (UTT)  
**Materia:** Desarrollo Web Integral  
**Profesor:** Jesús Del Toro Robledo  

**Integrantes del Equipo:**
- **José Enrique Güereca Muñoz** — *Product Owner*
- **Jesús Manuel De La Rosa Guillén** — *Scrum Master*
- **David Jonatan Castañeda Valenzuela** — *Development Team*
- **Iker Jesús Flores Luna** — *Development Team*
- **Jesús Emilio Olvera Cortinas** — *Development Team*
