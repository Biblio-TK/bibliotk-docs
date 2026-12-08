# 04 — Uso de Patrones de Diseño

En la [Unidad 1 §14](../Unidad1.md#14-selección-de-patrones-de-diseño) se eligieron cuatro patrones (MVC adaptado a API, Repository, Inyección de Dependencias y Observer). Esta sección muestra **dónde quedaron implementados** y añade los patrones que surgieron durante el desarrollo.

| # | Patrón | Tipo | Dónde está | Por qué se usó |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **MVC adaptado a API** | Arquitectónico | Backend: `*.controller.ts` (entrada HTTP) → `*.service.ts` (reglas de negocio) → `*.repository.ts` / `schema` (datos). Frontend: componentes como vista y servicios como modelo | Separa transporte, negocio y persistencia: un cambio en la UI o en la BD no toca las reglas de préstamo o multas |
| 2 | **Repository** | Estructural | `books.repository.ts`, `autoprestamo.repository.ts`, `auditoria.repository.ts`, `mfa.repository.ts`, `password-reset.repository.ts`, `logs.repository.ts`, entre otros | Encapsula Drizzle ORM: los servicios piden "préstamos vencidos de X", no escriben SQL. Permite probar servicios con repositorios simulados (`jest.fn()`) |
| 3 | **Inyección de Dependencias** | Creacional | NestJS (`@Injectable()`, providers en cada `*.module.ts`, `database.provider.ts`) y Angular (`inject()` en componentes, guards e interceptores) | Desacopla implementaciones: en E2E se sustituye `MAIL_TRANSPORTER` e `IsbnMetadataProvider` por *stubs* sin tocar el código de negocio |
| 4 | **Observer** | De comportamiento | Frontend: `connectivity-observer.service.ts` combina `fromEvent(window, 'online' / 'offline')` con sondeo de `/health` (RxJS); `offline-sync.service.ts` reacciona a la reconexión; *signals* y `effect` en `AuthService` | La sincronización offline (RF-20) debe dispararse sola cuando vuelve la red, sin que cada pantalla pregunte por el estado |
| 5 | **Strategy** | De comportamiento | `auth/strategies/jwt.strategy.ts` (Passport); `isbn-metadata.provider.ts` con proveedores Google Books, OpenLibrary y Crossref | Passport permite cambiar la forma de autenticar sin tocar controladores; los proveedores de ISBN se intercambian y encadenan cuando uno no tiene el libro (riesgo R1 de la Unidad 1) |
| 6 | **Chain of Responsibility (middleware)** | De comportamiento | Backend: `ThrottlerGuard` → `JwtAuthGuard` → `RolesGuard` → `MfaGuard` → `ValidationPipe`. Frontend: `authInterceptor` → `mfaStepUpInterceptor` | Cada eslabón decide si la petición continúa; la seguridad se aplica por defecto sin repetir código en cada endpoint |
| 7 | **Decorator** | Estructural | `@Public()`, `@Roles(...)`, `@RequireMfa()`, `@CurrentUser()` en `src/auth/**/decorators` | Declara la política de acceso junto al endpoint y la lee el guard correspondiente |
| 8 | **Singleton** | Creacional | Servicios `providedIn: 'root'` en Angular (`AuthService`, `OfflineQueueDbService`) y providers por defecto de NestJS | Una sola sesión y una sola conexión a `IndexedDB` / BD por aplicación |
| 9 | **DTO (Data Transfer Object)** | Estructural | `src/**/dto/*.dto.ts` y modelos generados en `src/app/core/api/models` | Fija el contrato entre capas, valida la entrada y evita exponer columnas internas (ej. `password_hash`) |

---

## Ejemplo: cómo colaboran en un préstamo

```mermaid
sequenceDiagram
  participant C as Componente (Vista)
  participant I as Interceptores (Chain)
  participant G as Guards (Chain + Decorator)
  participant S as PrestamosService (Modelo / DI)
  participant R as Repository
  C->>I: registrarPrestamo(qr, isbn)
  I->>G: POST /prestamos + Bearer
  G->>S: usuario autenticado con rol de personal (ROLES_PERSONAL_BIBLIOTECA)
  S->>R: transacción: préstamo + ejemplar + bitácora
  R-->>S: filas persistidas
  S-->>C: PrestamoResponseDto
```

Si no hay red, el componente no llama a la API: `OfflineQueueDbService` guarda la operación y `ConnectivityObserverService` (Observer) avisa a `OfflineSyncService` para enviarla cuando vuelva la conexión.

---

Documento anterior: [03 — Arquitectura](./03-arquitectura-front-back-bd.md) · Siguiente: [05 — Autenticación, sesiones y recuperación](./05-autenticacion-sesiones-recuperacion.md)
