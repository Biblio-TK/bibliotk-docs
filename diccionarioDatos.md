# Diccionario de Datos Oficial — Biblio-TK
**Motor de Base de Datos:** PostgreSQL | **ORM:** Drizzle ORM | **Arquitectura:** Offline-First

---

## A. Catálogo de Tipos de Datos Personalizados (ENUMs)
Tipos enumerados definidos a nivel de esquema en PostgreSQL para validar dominios de datos:

| Nombre del Tipo (ENUM) | Valores Permitidos | Propósito en el Sistema |
| :--- | :--- | :--- |
| `rol_usuario` | `'ADMIN'`, `'BIBLIOTECARIO'`, `'LECTOR'` | Define el nivel de privilegios y acceso a los portales del sistema. |
| `estado_cuenta` | `'PENDIENTE'`, `'ACTIVO'`, `'RECHAZADO'`, `'SUSPENDIDO'`, `'INACTIVO'` | Controla el ciclo de vida de la cuenta desde el registro hasta su aprobación o baja (RF-01, RF-02). |
| `tipo_adquisicion` | `'COMPRA'`, `'DONACION'`, `'OTRO'` | Clasifica la procedencia administrativa de cada ejemplar físico (RF-06). |
| `formato_material` | `'FISICO'`, `'DIGITAL'` | Distingue entre libros impresos en estantería y recursos electrónicos (E-books). |
| `estado_ejemplar` | `'DISPONIBLE'`, `'PRESTADO'`, `'SOLO_SALA'`, `'EN_REPARACION'`, `'EXTRAVIADO'`, `'BAJA'` | Controla la disponibilidad operativa en tiempo real de cada copia física (RF-12). |
| `estado_prestamo` | `'ACTIVO'`, `'DEVUELTO'`, `'VENCIDO'`, `'PERDIDO'` | Determina la situación vigente de una transacción de préstamo (RF-08 a RF-10). |
| `motivo_multa` | `'RETRASO'`, `'DANO_MATERIAL'`, `'PERDIDA_MATERIAL'` | Especifica la causa que originó una sanción económica al lector (RF-14). |
| `estado_multa` | `'PENDIENTE'`, `'PAGADA_EFECTIVO'`, `'CONDONADA'` | Registra el estatus de liquidación en caja o perdón administrativo (RF-16, RNF-05). |
| `nivel_log` | `'INFO'`, `'WARNING'`, `'CRITICO'`, `'SEGURIDAD'`, `'SYNC_OFFLINE'` | Clasifica la severidad de los eventos en el visor de auditoría del Administrador (RF-17). |

---

## B. Estructura Detallada de Entidades (Tablas)

### 1. Entidad: `usuarios` (Esquema: `public.usuarios`)
* **Descripción:** Almacena la información personal, credenciales de acceso, rol operativo, estado de aprobación y límites de préstamo tanto de lectores como del personal bibliotecario y administradores (RF-01, RF-02).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único universal del usuario. |
| `matricula_o_identificador` | VARCHAR(50) | — | NOT NULL, UNIQUE | Matrícula escolar del alumno o número de nómina del personal. |
| `nombre` | VARCHAR(100) | — | NOT NULL | Nombre(s) de pila del usuario. |
| `apellidos` | VARCHAR(100) | — | NOT NULL | Apellidos paterno y materno del usuario. |
| `email` | VARCHAR(150) | — | NOT NULL, UNIQUE | Correo electrónico institucional o personal para autenticación. |
| `password_hash` | TEXT | — | NOT NULL | Contraseña encriptada mediante algoritmo bcrypt. |
| `telefono` | VARCHAR(20) | — | NULL | Número telefónico de contacto del usuario. |
| `fotografia_url` | TEXT | — | NULL | Ruta o URL de la fotografía de perfil para la credencial digital. |
| `carrera_o_area` | VARCHAR(120) | — | NULL | Programa educativo del estudiante o departamento del trabajador. |
| `rol` | rol_usuario (ENUM) | — | NOT NULL, DEFAULT 'LECTOR' | Nivel de acceso asignado (ADMIN, BIBLIOTECARIO, LECTOR). |
| `estado` | estado_cuenta (ENUM) | — | NOT NULL, DEFAULT 'PENDIENTE' | Estado actual de la cuenta dentro del flujo de validación. |
| `limite_libros` | INT | — | NOT NULL, DEFAULT 3, CHECK (>= 0) | Cantidad máxima de libros prestados simultáneamente. |
| `dias_prestamo` | INT | — | NOT NULL, DEFAULT 14, CHECK (> 0) | Plazo máximo en días autorizado para devolver un ejemplar. |
| `aprobado_por_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Referencia al administrador/bibliotecario que aprobó la cuenta. |
| `fecha_aprobacion` | TIMESTAMPTZ | — | NULL | Fecha y hora exacta en que se autorizó el alta de la cuenta. |
| `motivo_rechazo_o_suspension` | TEXT | — | NULL | Justificación registrada en caso de rechazar o suspender al usuario. |
| `ultimo_acceso` | TIMESTAMPTZ | — | NULL | Fecha y hora del último inicio de sesión exitoso. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Marca de tiempo de creación del registro. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Marca de tiempo de última actualización (vía Trigger). |

---

### 2. Entidad: `credenciales_qr` (Esquema: `public.credenciales_qr`)
* **Descripción:** Gestiona las credenciales digitales con código QR único asignadas a cada usuario aprobado para agilizar los préstamos en mostrador y kioscos (RF-03).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único del registro de credencial. |
| `usuario_id` | UUID | FK | NOT NULL, UNIQUE, REFERENCES usuarios(id) ON DELETE CASCADE | Usuario titular de la credencial (relación 1:1 con usuarios). |
| `qr_token_hash` | TEXT | — | NOT NULL, UNIQUE | Token criptográfico único codificado dentro del código QR. |
| `esta_activa` | BOOLEAN | — | NOT NULL, DEFAULT TRUE | Indica si el código QR está habilitado para realizar operaciones. |
| `fecha_emision` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora en que se emitió el código QR. |
| `fecha_expiracion` | TIMESTAMPTZ | — | NULL | Fecha de vigencia límite de la credencial digital. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de última modificación del estado de la credencial (Trigger). |

---

### 3. Entidad: `categorias` (Esquema: `public.categorias`)
* **Descripción:** Catálogo de áreas temáticas o géneros literarios utilizados para clasificar los libros y alimentar los filtros del catálogo público (RF-11, RF-13).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | SERIAL (INT) | PK | NOT NULL, AUTO_INCREMENT | Identificador único secuencial de la categoría. |
| `nombre` | VARCHAR(80) | — | NOT NULL, UNIQUE | Nombre de la categoría (ej. Tecnología, Ciencias, Humanidades, Artes). |
| `descripcion` | TEXT | — | NULL | Descripción detallada de los temas que comprende la categoría. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora de creación de la categoría. |

---

### 4. Entidad: `autores` (Esquema: `public.autores`)
* **Descripción:** Catálogo normalizado de escritores e investigadores asociados al acervo bibliográfico (RF-11, RF-13).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | SERIAL (INT) | PK | NOT NULL, AUTO_INCREMENT | Identificador único secuencial del autor. |
| `nombre_completo` | VARCHAR(150) | — | NOT NULL | Nombre y apellidos del autor (indexado con pg_trgm para búsqueda rápida). |
| `biografia` | TEXT | — | NULL | Reseña biográfica o información académica del autor. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora de registro del autor. |

---

### 5. Entidad: `libros` (Esquema: `public.libros`)
* **Descripción:** Representa la ficha bibliográfica general de una obra (metadatos extraídos vía ISBN desde la API de Google Books o capturados manualmente) (RF-04, RF-05, RF-07).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único de la obra bibliográfica. |
| `isbn` | VARCHAR(20) | — | NULL, UNIQUE | Código ISBN-10 o ISBN-13 (permite NULL para obras antiguas sin código, RF-07). |
| `titulo` | VARCHAR(255) | — | NOT NULL | Título principal de la obra (indexado con GIN pg_trgm). |
| `subtitulo` | VARCHAR(255) | — | NULL | Subtítulo complementario del libro. |
| `editorial` | VARCHAR(120) | — | NULL | Casa editorial responsable de la publicación. |
| `anio_publicacion` | INT | — | NULL, CHECK (> 1000 AND <= YEAR(NOW())+1) | Año de publicación validado dentro de un rango lógico. |
| `edicion` | VARCHAR(50) | — | NULL | Número o nombre de la edición (ej. '3ra Edición'). |
| `idioma` | VARCHAR(40) | — | NULL, DEFAULT 'Español' | Idioma principal en el que está escrito el material. |
| `numero_paginas` | INT | — | NULL, CHECK (numero_paginas > 0) | Cantidad total de páginas de la obra. |
| `descripcion` | TEXT | — | NULL | Sinopsis o resumen del contenido del libro. |
| `portada_url` | TEXT | — | NULL | Enlace a la imagen de portada obtenida de la API externa o almacenamiento local. |
| `formato` | formato_material (ENUM) | — | NOT NULL, DEFAULT 'FISICO' | Tipo de material (FISICO o DIGITAL). |
| `url_recurso_digital` | TEXT | — | NULL | Enlace de acceso o descarga en caso de ser un recurso digital (E-book). |
| `categoria_id` | INT | FK | NULL, REFERENCES categorias(id) ON DELETE SET NULL | Categoría temática principal asignada al libro. |
| `extraido_de_api` | BOOLEAN | — | NOT NULL, DEFAULT FALSE | Indica si los metadatos provinieron de la API externa (TRUE) o captura manual (FALSE). |
| `registrado_por_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Bibliotecario o administrador que dio de alta la ficha bibliográfica. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de registro inicial del libro. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de última modificación de la ficha (Trigger). |

---

### 6. Entidad: `libros_autores` (Esquema: `public.libros_autores`)
* **Descripción:** Tabla intermedia (pivote) que resuelve la relación muchos a muchos (N:M) entre obras y autores, permitiendo identificar coautorías y alimentar el motor de recomendaciones (RF-13).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `libro_id` | UUID | PK, FK | NOT NULL, REFERENCES libros(id) ON DELETE CASCADE | Identificador del libro asociado. |
| `autor_id` | INT | PK, FK | NOT NULL, REFERENCES autores(id) ON DELETE CASCADE | Identificador del autor asociado. |
| `es_autor_principal` | BOOLEAN | — | NOT NULL, DEFAULT TRUE | Distingue al autor principal (TRUE) de los coautores o colaboradores (FALSE). |

---

### 7. Entidad: `ejemplares` (Esquema: `public.ejemplares`)
* **Descripción:** Representa cada copia física individual existente en la biblioteca, controlando su ubicación topográfica en estantería, estado de conservación y datos de adquisición (RF-06, RF-12).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único de la copia física. |
| `libro_id` | UUID | FK | NOT NULL, REFERENCES libros(id) ON DELETE CASCADE | Ficha bibliográfica general a la que pertenece este ejemplar. |
| `codigo_inventario` | VARCHAR(60) | — | NOT NULL, UNIQUE | Código de barras o identificador interno único adherido al ejemplar físico. |
| `signatura_topografica` | VARCHAR(60) | — | NOT NULL | Código de clasificación bibliotecaria (ej. QA76.73.C153 D76). |
| `pasillo` | VARCHAR(30) | — | NOT NULL | Pasillo físico donde se ubica el ejemplar dentro del recinto. |
| `estante` | VARCHAR(30) | — | NOT NULL | Anaquel o mueble específico dentro del pasillo. |
| `nivel_repisa` | VARCHAR(30) | — | NULL | Nivel o fila de la repisa para localización exacta. |
| `adquisicion` | tipo_adquisicion (ENUM) | — | NOT NULL, DEFAULT 'COMPRA' | Modalidad de ingreso del ejemplar (COMPRA, DONACION, OTRO). |
| `fecha_adquisicion` | DATE | — | NOT NULL, DEFAULT CURRENT_DATE | Fecha en que la biblioteca adquirió o recibió la copia física. |
| `costo_estimado` | DECIMAL(10, 2) | — | NULL, CHECK (costo_estimado >= 0) | Valor económico de compra o avalúo del ejemplar. |
| `donador_o_proveedor` | VARCHAR(150) | — | NULL | Nombre de la editorial proveedora o persona que donó el ejemplar. |
| `estado` | estado_ejemplar (ENUM) | — | NOT NULL, DEFAULT 'DISPONIBLE' | Disponibilidad actual de la copia (DISPONIBLE, PRESTADO, EN_REPARACION, etc.). |
| `observaciones_condicion` | TEXT | — | NULL | Notas sobre el estado físico de la pasta, hojas o lomo. |
| `registrado_por_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Personal que inventarió el ejemplar físico. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de alta en el inventario. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de última actualización del ejemplar (Trigger). |

---

### 8. Entidad: `prestamos` (Esquema: `public.prestamos`)
* **Descripción:** Registra el flujo transaccional de salidas y devoluciones manuales de ejemplares, integrando banderas de control para operaciones capturadas sin conexión a internet (RF-08, RF-09, RF-10, RF-18).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único del préstamo. |
| `usuario_id` | UUID | FK | NOT NULL, REFERENCES usuarios(id) ON DELETE RESTRICT | Lector que recibe el libro en préstamo. |
| `ejemplar_id` | UUID | FK | NOT NULL, REFERENCES ejemplares(id) ON DELETE RESTRICT | Copia física prestada (restringida por índice único si está ACTIVO o VENCIDO). |
| `bibliotecario_salida_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Personal que registró la salida (NULL si fue vía kiosco de autopréstamo). |
| `bibliotecario_recepcion_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Personal que inspeccionó físicamente el libro y procesó su devolución manual. |
| `fecha_prestamo` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora exacta en que se entregó el ejemplar. |
| `fecha_limite` | TIMESTAMPTZ | — | NOT NULL, CHECK (fecha_limite >= fecha_prestamo) | Fecha máxima de retorno antes de causar sanción por retraso. |
| `fecha_devolucion_real` | TIMESTAMPTZ | — | NULL | Fecha y hora real en que el ejemplar fue devuelto en mostrador. |
| `renovaciones_usadas` | INT | — | NOT NULL, DEFAULT 0, CHECK (>= 0) | Contador de extensiones de plazo solicitadas para este préstamo. |
| `estado` | estado_prestamo (ENUM) | — | NOT NULL, DEFAULT 'ACTIVO' | Estado del préstamo (ACTIVO, DEVUELTO, VENCIDO, PERDIDO). |
| `devuelto_con_danos` | BOOLEAN | — | NOT NULL, DEFAULT FALSE | Resultado de la revisión física obligatoria al devolver el libro (RF-09). |
| `notas_devolucion` | TEXT | — | NULL | Observaciones del bibliotecario sobre maltrato o incidentes en la entrega. |
| `creado_offline` | BOOLEAN | — | NOT NULL, DEFAULT FALSE | Indica si el préstamo se registró originalmente sin internet en IndexedDB. |
| `id_transaccion_local` | UUID | — | NULL, UNIQUE | UUID generado en el navegador para evitar duplicados al sincronizar la cola offline. |
| `fecha_sincronizacion` | TIMESTAMPTZ | — | NULL | Fecha y hora en que el servidor central recibió el registro desde la cola offline. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de creación del registro en el servidor. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de última modificación del préstamo (Trigger). |

---

### 9. Entidad: `multas` (Esquema: `public.multas`)
* **Descripción:** Controla los cargos económicos generados por retrasos, daños o pérdidas, gestionando su liquidación exclusivamente en efectivo o su condonación justificada (RF-14, RF-15, RF-16, RNF-05).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único de la multa. |
| `prestamo_id` | UUID | FK | NOT NULL, REFERENCES prestamos(id) ON DELETE RESTRICT | Préstamo que dio origen a la sanción. |
| `usuario_id` | UUID | FK | NOT NULL, REFERENCES usuarios(id) ON DELETE RESTRICT | Lector sancionado titular del adeudo. |
| `motivo` | motivo_multa (ENUM) | — | NOT NULL, DEFAULT 'RETRASO' | Causa de la sanción (RETRASO, DANO_MATERIAL, PERDIDA_MATERIAL). |
| `dias_retraso` | INT | — | NOT NULL, DEFAULT 0, CHECK (dias_retraso >= 0) | Días naturales de demora contabilizados a partir de fecha_limite. |
| `monto` | DECIMAL(10, 2) | — | NOT NULL, CHECK (monto >= 0) | Monto económico total a pagar en moneda nacional (MXN). |
| `estado` | estado_multa (ENUM) | — | NOT NULL, DEFAULT 'PENDIENTE' | Estado del cargo (PENDIENTE, PAGADA_EFECTIVO, CONDONADA). |
| `gestionada_por_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Bibliotecario o administrador que cobró la multa o autorizó su condonación. |
| `folio_recibo_efectivo` | VARCHAR(50) | — | NULL | Folio del comprobante físico/interno de pago en caja. |
| `justificacion_condonacion` | TEXT | — | NULL | Explicación obligatoria cuando se perdona una multa. |
| `fecha_resolucion` | TIMESTAMPTZ | — | NULL | Fecha y hora en que la multa fue pagada o condonada. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora de generación de la multa. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha de última modificación del registro (Trigger). |

---

### 10. Entidad: `cola_sincronizacion_offline` (Esquema: `public.cola_sincronizacion_offline`)
* **Descripción:** Bitácora técnica de recepción de paquetes JSON encolados en IndexedDB durante caídas de red, utilizada para auditar la sincronización y resolver colisiones por marca de tiempo (RF-19, RF-20).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | PK | NOT NULL, DEFAULT gen_random_uuid() | Identificador único del registro de sincronización en servidor. |
| `id_transaccion_local` | UUID | — | NOT NULL, UNIQUE | UUID generado en el cliente PWA al momento de operar sin red. |
| `terminal_origen` | VARCHAR(100) | — | NOT NULL | Identificador del equipo de cómputo o navegador que encoló la operación. |
| `bibliotecario_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Personal que tenía la sesión activa en la terminal durante el modo offline. |
| `tipo_operacion` | VARCHAR(50) | — | NOT NULL, CHECK (IN ('PRESTAMO', 'DEVOLUCION')) | Tipo de transacción encolada localmente. |
| `payload_datos` | JSONB | — | NOT NULL | Cuerpo íntegro de datos capturados en local durante la desconexión. |
| `timestamp_evento_local` | TIMESTAMPTZ | — | NOT NULL | Fecha y hora exacta en que ocurrió la acción física (criterio de desempate). |
| `sincronizado_exitosamente` | BOOLEAN | — | NOT NULL, DEFAULT TRUE | Indica si la transacción se aplicó sin errores de integridad en PostgreSQL. |
| `mensaje_error_conflicto` | TEXT | — | NULL | Detalle del conflicto si dos terminales operaron el mismo ejemplar sin red. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Momento exacto en que el servidor recibió y procesó el paquete. |

---

### 11. Entidad: `logs_sistema` (Esquema: `public.logs_sistema`)
* **Descripción:** Bitácora de auditoría inmutable para el rol Administrador que almacena instantáneas (snapshots en JSONB) del antes y después de cada acción crítica del personal (RF-17).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | BIGSERIAL (BIGINT) | PK | NOT NULL, AUTO_INCREMENT | Identificador secuencial de alta capacidad para eventos de auditoría. |
| `usuario_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Usuario o miembro del personal que ejecutó la acción. |
| `rol_en_momento` | rol_usuario (ENUM) | — | NULL | Rol que poseía el usuario en el instante exacto de ejecutar la operación. |
| `nivel` | nivel_log (ENUM) | — | NOT NULL, DEFAULT 'INFO' | Categoría de criticidad (INFO, WARNING, CRITICO, SEGURIDAD, SYNC_OFFLINE). |
| `modulo` | VARCHAR(50) | — | NOT NULL | Módulo del sistema involucrado (ej. AUTH, INVENTARIO, PRESTAMOS, MULTAS). |
| `accion` | VARCHAR(100) | — | NOT NULL | Verbo o identificador de la operación realizada (ej. CONDONAR_MULTA). |
| `entidad_afectada` | VARCHAR(50) | — | NULL | Nombre de la tabla de base de datos impactada. |
| `entidad_id` | UUID | — | NULL | Identificador UUID del registro específico modificado. |
| `datos_anteriores` | JSONB | — | NULL | Estado del registro en formato JSON antes de sufrir el cambio. |
| `datos_nuevos` | JSONB | — | NULL | Estado resultante del registro en formato JSON tras la modificación. |
| `detalles_adicionales` | TEXT | — | NULL | Descripción legible o contexto adicional del evento. |
| `direccion_ip` | VARCHAR(45) | — | NULL | Dirección IPv4 o IPv6 desde donde se realizó la petición HTTP. |
| `user_agent` | TEXT | — | NULL | Identificador del navegador y sistema operativo del cliente. |
| `created_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora exacta del suceso. |

---

### 12. Entidad: `configuracion_sistema` (Esquema: `public.configuracion_sistema`)
* **Descripción:** Almacena variables y reglas de negocio globales parametrizables en caliente desde el panel del Administrador (monto de multa diaria, días de préstamo, máximo de libros y renovaciones).

| Nombre del Campo | Tipo de Dato | Llave | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `clave` | VARCHAR(60) | PK | NOT NULL | Identificador único de la variable de configuración (ej. MONTO_MULTA_DIARIA). |
| `valor` | VARCHAR(255) | — | NOT NULL | Valor asignado al parámetro en formato texto. |
| `tipo_dato` | VARCHAR(20) | — | NOT NULL, DEFAULT 'NUMBER', CHECK (STRING/NUMBER/BOOLEAN/JSON) | Tipo primitivo al que el backend NestJS debe convertir el valor. |
| `descripcion` | TEXT | — | NOT NULL | Explicación del impacto operativo del parámetro en la plataforma. |
| `actualizado_por_id` | UUID | FK | NULL, REFERENCES usuarios(id) ON DELETE SET NULL | Administrador que modificó el parámetro por última vez. |
| `updated_at` | TIMESTAMPTZ | — | NOT NULL, DEFAULT NOW() | Fecha y hora de la última modificación (Trigger). |

---

### 13. Entidad: `mfa_credenciales` (Esquema: `public.mfa_credenciales`)
*Secreto TOTP cifrado y estado anti-fuerza-bruta por usuario (migración `V5__add_mfa.sql`). La ausencia de fila indica "usuario no enrolado".*

| Columna | Tipo de Dato | Valor por Defecto | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | `gen_random_uuid()` | PK | Identificador único. |
| `usuario_id` | UUID | — | NOT NULL, UNIQUE, FK → `usuarios(id)` ON DELETE CASCADE | Usuario titular. |
| `secreto_cifrado` | TEXT | — | NOT NULL | Secreto TOTP cifrado con AES-256-GCM (`iv.tag.cifrado`). |
| `habilitado` | BOOLEAN | `FALSE` | NOT NULL | `TRUE` tras verificar el primer código. |
| `ultimo_paso_totp` | BIGINT | — | — | Último contador TOTP aceptado (anti-replay). |
| `intentos_fallidos` | INTEGER | `0` | NOT NULL, CHECK `>= 0` | Fallos consecutivos de verificación. |
| `bloqueado_hasta` | TIMESTAMPTZ | — | — | Bloqueo temporal por exceso de intentos. |
| `fecha_activacion` | TIMESTAMPTZ | — | — | Momento de activación. |
| `created_at` / `updated_at` | TIMESTAMPTZ | `NOW()` | NOT NULL | Auditoría de registro (trigger de actualización). |

### 14. Entidad: `mfa_codigos_respaldo` (Esquema: `public.mfa_codigos_respaldo`)

| Columna | Tipo de Dato | Valor por Defecto | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | UUID | `gen_random_uuid()` | PK | Identificador único. |
| `usuario_id` | UUID | — | NOT NULL, FK → `usuarios(id)` ON DELETE CASCADE | Usuario titular. |
| `codigo_hash` | TEXT | — | NOT NULL | Hash bcrypt del código de recuperación. |
| `usado_en` | TIMESTAMPTZ | — | — | Fecha de uso (un solo uso). |
| `created_at` | TIMESTAMPTZ | `NOW()` | NOT NULL | Fecha de emisión. |

### 15. Entidad: `mfa_pruebas_consumidas` (Esquema: `public.mfa_pruebas_consumidas`)

| Columna | Tipo de Dato | Valor por Defecto | Restricciones | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `jti` | UUID | — | PK | Identificador de la prueba step-up ya utilizada (garantiza uso único). |
| `usuario_id` | UUID | — | NOT NULL, FK → `usuarios(id)` ON DELETE CASCADE | Usuario que la consumió. |
| `expira_en` | TIMESTAMPTZ | — | NOT NULL, índice | Vencimiento; se purga diariamente. |

## C. Reglas de Integridad Adicionales (Índices y Triggers)

| Elemento en BD | Nombre | Tabla Asociada | Propósito Técnico |
| :--- | :--- | :--- | :--- |
| **Índice Único Parcial** | `idx_unico_ejemplar_prestado` | `prestamos` | Impide a nivel de motor que un mismo `ejemplar_id` tenga dos préstamos con estado `'ACTIVO'` o `'VENCIDO'` simultáneamente. |
| **Índice GIN (pg_trgm)** | `idx_libros_titulo_trgm` / `idx_autores_nombre_trgm` | `libros` / `autores` | Acelera las búsquedas por similitud de texto y coincidencias parciales en el Catálogo Público (RF-11). |
| **Triggers de Auditoría** | `trg_*_updated_at` | `usuarios`, `credenciales_qr`, `libros`, `ejemplares`, `prestamos`, `multas`, `configuracion_sistema` | Ejecuta automáticamente la función `actualizar_timestamp_modificacion()` antes de cada `UPDATE` para mantener la trazabilidad temporal. |