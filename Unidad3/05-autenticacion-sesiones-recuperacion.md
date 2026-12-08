# 05 — Autenticación, Multisesiones y Recuperación de Contraseña

Cubre los rubros *Autenticación de Usuario*, *Manejo de Multisesiones* y *Recuperación de Contraseñas* de la rúbrica.

---

## 1. Autenticación de usuario

**Factores:** identificador (correo **o** matrícula) + contraseña + **JWT** + **MFA TOTP** obligatorio para el personal (`ADMIN`, `BIBLIOTECARIO`).

```mermaid
sequenceDiagram
  participant U as Usuario
  participant FE as Angular (/login)
  participant API as NestJS /auth
  participant DB as PostgreSQL
  U->>FE: correo o matrícula + contraseña
  FE->>API: POST /auth/login (máx. 5 intentos/min)
  API->>DB: buscar usuario y comparar bcrypt
  alt LECTOR activo
    API-->>FE: accessToken (JWT 8h)
  else Personal sin MFA configurado
    API-->>FE: mfaSetupRequired + mfaToken (5 min)
    FE->>API: POST /auth/mfa/setup → QR otpauth://
    FE->>API: POST /auth/mfa/activate (código TOTP)
    API-->>FE: accessToken + 10 códigos de respaldo
  else Personal con MFA
    API-->>FE: mfaRequired + mfaToken (5 min)
    FE->>API: POST /auth/mfa/login (TOTP o código de respaldo)
    API-->>FE: accessToken
  end
```

| Control | Implementación |
| :--- | :--- |
| Contraseñas | `bcrypt` con 10 rondas (`auth.service.ts`); política robusta obligatoria (`backend#51`, `frontend#64`) |
| Cuentas no activas | `PENDIENTE`, `RECHAZADO`, `SUSPENDIDO` o `INACTIVO` no obtienen token; el intento se audita |
| Fuerza bruta | `@Throttle` en login (5/min), MFA con `MFA_MAX_ATTEMPTS=5` y bloqueo de `MFA_LOCK_MINUTES=15` |
| Token de acceso | JWT firmado con `JWT_SECRET` (mínimo 16 caracteres, validado con Zod), `scope: 'access'`, expira en `JWT_EXPIRES_IN=8h` |
| Token temporal MFA | `mfaToken` de 5 minutos, solo válido para `/auth/mfa/*` |
| Secretos TOTP | Cifrados con AES-256-GCM (`mfa-crypto.util.ts`) con clave fuera de la BD (`MFA_ENCRYPTION_KEY`) |
| *Step-up* | 14 endpoints sensibles exigen `X-MFA-Proof` de un solo uso y corta vigencia (`MFA_STEPUP_TTL_SECONDS`) |
| Recuperación de MFA | Reinicio administrativo del MFA de un bibliotecario con *step-up* del ADMIN (`POST /auth/mfa/usuarios/:id/reset`, `backend#81`, `frontend#125`) |

### Control de acceso y sesión en el cliente (`frontend#128`)

- La sesión solo es válida si el JWT **no ha vencido** (`jwt.util.ts` lee `exp`); al llegar a `exp` se cierra sola.
- Un `401` cierra la sesión **una sola vez** aunque fallen varias peticiones a la vez, y lleva a `/login?sesion=expirada&returnUrl=...` con el aviso *"Tu sesión expiró. Inicia sesión nuevamente."*.
- `roleGuard` toma el rol **del JWT**, no del `localStorage`: editar el usuario guardado no da acceso a otro portal.
- Al abrir la app se consulta `GET /auth/me` para revalidar la sesión con el servidor.

---

## 2. Manejo de multisesiones

| Capacidad que pide la rúbrica | Estado actual | Seguimiento |
| :--- | :--- | :--- |
| Varias sesiones concurrentes (varios dispositivos) | ✅ Permitido: cada login emite un JWT independiente | — |
| Invalidar todas las sesiones de un usuario | ✅ Al restablecer la contraseña, `password_actualizado_en` invalida todos los JWT emitidos antes (`JwtStrategy`) | `backend#83` |
| Listado de sesiones activas | 🚧 En desarrollo | `bibliotk-backend#85`, `bibliotk-frontend#129` |
| Cerrar sesiones remotas y control de dispositivos | 🚧 En desarrollo | `bibliotk-backend#85`, `bibliotk-frontend#129` |

**Diseño en curso:** tabla `sesiones_usuario` (`bibliotk-infra#26`, migración `V10`) con `jti`, dispositivo, IP, última actividad y fecha de revocación. El `JwtStrategy` rechazará los tokens cuya sesión esté revocada; se agregan `GET /auth/sesiones`, `DELETE /auth/sesiones/:id`, `POST /auth/sesiones/cerrar-otras` y `POST /auth/logout`, y una pantalla de "Sesiones activas" en el perfil.

> Actualizar esta sección con capturas y endpoints definitivos al cerrar `bibliotk-backend#85`.

---

## 3. Recuperación de contraseña

| Método | Estado | Evidencia |
| :--- | :--- | :--- |
| **Correo electrónico** (enlace con token de un solo uso) | ✅ Implementado | `backend#83`, `infra#25` (`V9`), `frontend#126` |
| **Pregunta secreta** | 🚧 En desarrollo | `bibliotk-backend#86`, `bibliotk-frontend#130` |
| SMS / llamada telefónica | ⛔ Fuera de alcance | Requiere un proveedor de telefonía de pago; la interfaz quedará preparada en `backend#86` |

### Flujo por correo (implementado)

1. `/recuperar-password` → `POST /auth/password/solicitar` (máx. 3 solicitudes cada 15 min por IP).
2. Respuesta **siempre** `200` con mensaje neutro, exista o no la cuenta (evita enumerar correos).
3. Si la cuenta está `ACTIVO`: se genera un token de 32 bytes aleatorios; en BD se guarda **solo su hash SHA-256** en `tokens_recuperacion_password`, con vigencia de `PASSWORD_RESET_TTL_MINUTES` (30 min por defecto) y se invalidan solicitudes previas.
4. Se envía el enlace `/restablecer-password?token=...` por SMTP (Nodemailer; Mailpit en desarrollo).
5. `POST /auth/password/restablecer` valida token, vigencia y política de contraseña robusta; actualiza el hash, marca el token como usado y actualiza `password_actualizado_en`, lo que **cierra todas las sesiones anteriores**. El MFA del usuario no se desactiva.
6. Cada solicitud y restablecimiento queda en `logs_sistema`.

Pruebas: `test/password-reset.e2e-spec.ts` (6 casos) y specs de `recuperar-password` / `restablecer-password` en el frontend.

---

Documento anterior: [04 — Patrones de diseño](./04-patrones-diseno.md) · Siguiente: [06 — Seguridad y rutas protegidas](./06-seguridad-rutas-owasp.md)
