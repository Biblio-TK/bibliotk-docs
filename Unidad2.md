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

El equipo implementó el modelo **GitHub Flow**, adaptado a las necesidades de entrega continua y desarrollo modular del sistema Biblio-TK:

## A. Estructura y Nomenclatura de Ramas

* **\`main\` (Producción / Release):** Contiene exclusivamente código verificado, estable y funcional. Se encuentra estrictamente protegida contra modificaciones directas (*direct push*). Todo cambio debe integrarse a través de un Pull Request aprobado.  
* **\`feature/\<nombre-modulo\>\`:** Ramas temporales creadas a partir de **\`main\`** para el desarrollo de nuevas funcionalidades (ejemplos: **\`feature/modulo-offline\`**, **\`feature/escaneo-isbn\`**, **\`feature/credencial-qr\`**).  
* **\`fix/\<nombre-incidencia\>\`:** Ramas dedicadas a la resolución de fallos o inconsistencias detectadas durante pruebas operativas (ejemplo: **\`fix/calculo-multas\`**, **\`fix/sync-indexeddb\`**).  
* **\`docs/\<seccion\>\`:** Ramas exclusivas para la redacción y actualización de documentación técnica en el repositorio (ejemplo: **\`docs/arquitectura-sistema\`**).

## B. Ciclo Operativo de Desarrollo

1. **Sincronización:** Cada desarrollador parte de la versión más reciente ejecutando **\`git checkout main && git pull origin main\`**.  
2. **Aislamiento:** Se crea una rama descriptiva siguiendo la convención acordada: **\`git checkout \-b feature/nombre-tarea\`**.  
3. **Commits Estructurados:** Los cambios se registran mediante commits atómicos y descriptivos siguiendo *Conventional Commits*:  
   1. **\`feat: implementar persistencia offline de prestamos en indexeddb\`**  
   2. **\`fix: resolver discrepancia en calculo automatico de multas por mora\`**  
4. **Publicación y Pull Request:** Se sube la rama al repositorio remoto (**\`git push origin feature/...\`**) y se abre un Pull Request hacia **\`main\`**, vinculando la tarea correspondiente del Sprint y detallando los cambios implementados.  
5. **Revisión por Pares (Peer Review):** Es requisito indispensable contar con la aprobación técnica de al menos un miembro del equipo antes de autorizar la fusión.  
6. **Combinación y Limpieza:** El código se integra mediante la política de *Squash and Merge* o *Merge Commit*, procediendo a la eliminación inmediata de la rama de trabajo para conservar un árbol de control limpio y trazable.

# Configuración y parámetros del entorno de versiones

Para asegurar la integridad, trazabilidad y confidencialidad en el desarrollo colaborativo de Biblio-TK, se establecieron los siguientes parámetros y controles técnicos en el entorno de versiones:

## A. Parámetros Iniciales del Repositorio

* **Rama Principal Predeterminada:** Configuración de main como rama de despliegue estable con políticas de protección activa (Branch Protection Rules), exigiendo obligatoriamente al menos una aprobación por Pull Request y bloqueando la eliminación accidental o reescrituras forzadas (force push).  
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
* Aplicacion rigurosa de GitHub Flow mediante ramas feature/ creadas a partir de main, combinadas exclusivamente a traves de Pull Requests aprobados tras revision de codigo por pares.  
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

