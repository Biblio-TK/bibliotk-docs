// Capturas de la interfaz de Unidad 4 contra el entorno local y reportes HTML de cobertura.
//
// Requisitos: `make up-db` en bibliotk-infra, backend en :3000 con el seed (`npm run db:seed`) y
// SMTP_HOST=localhost/SMTP_PORT=1025 (Mailpit), frontend en :4200 (`npm start`) y los reportes
// generados con `npm run test:cov` en backend y frontend.
// Uso (desde la carpeta que contiene los cuatro repos), con playwright-core instalado fuera del repo:
//   npm i --prefix "$TMP/pw" playwright-core
//   PW="$TMP/pw/node_modules/playwright-core" node bibliotk-docs/Unidad4/evidencias/capturas-ui.mjs [coverage,catalogo,login,recuperar,lector,bibliotecario,admin]
// Las cuentas son las del seed de desarrollo (bibliotk-backend/src/database/seed.ts), nunca las de producción.
// El paso "bibliotecario" quita el MFA del bibliotecario SOLO en la BD local de Docker (las E2E lo habilitan).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// PW apunta a una instalación de playwright-core fuera del repo (ver uso arriba).
const { chromium } = await import(
  process.env.PW ? pathToFileURL(path.join(process.env.PW, 'index.mjs')).href : 'playwright-core'
);

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(AQUI, 'capturas');
const SOLO = process.argv[2]; // opcional: lista separada por comas
const RAIZ = path.resolve(AQUI, '../../..');
const FRONT = 'http://localhost:4200';
const MAILPIT = 'http://localhost:8025';
// Cuentas del seed de desarrollo (bibliotk-backend/src/database/seed.ts)
const CUENTAS = {
  admin: ['admin@bibliotk.utt.edu.mx', 'AdminBiblio2026!'],
  bibliotecario: ['bibliotecario@bibliotk.utt.edu.mx', 'BiblioStaff2026!'],
  lector: ['lector@bibliotk.utt.edu.mx', 'LectorBiblio2026!'],
};
fs.mkdirSync(OUT, { recursive: true });
const fecha = new Date().toISOString();

const browser = await chromium.launch({ channel: process.env.CANAL || 'msedge' });

async function nuevoContexto() {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 }, locale: 'es-MX', colorScheme: 'light' });
  return [ctx, await ctx.newPage()];
}

async function foto(page, { selector, full = false, wait = 1500 } = {}) {
  await page.waitForTimeout(wait);
  if (selector) {
    const el = page.locator(selector).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    return el.screenshot();
  }
  return page.screenshot({ fullPage: full });
}

async function combinar(file, partes) {
  const html = `<html><body style="margin:0;font-family:Segoe UI,Arial;background:#e5e7eb">${partes
    .map(
      (p) =>
        `<div style="padding:10px 16px;background:#111827;color:#fff;font-size:15px">${p.titulo}</div>` +
        `<div style="padding:${p.pad ?? 0}px;background:#fff"><img style="display:block;max-width:1366px" src="data:image/png;base64,${p.buf.toString('base64')}"></div>`,
    )
    .join('')}</body></html>`;
  const [ctx, p2] = await nuevoContexto();
  await p2.setContent(html, { waitUntil: 'load' });
  await p2.screenshot({ path: path.join(OUT, file), fullPage: true });
  await ctx.close();
  console.log('ok', file);
}

async function login(page, rol) {
  const [id, pw] = CUENTAS[rol];
  await page.goto(`${FRONT}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[formcontrolname="identifier"]', id);
  await page.fill('input[formcontrolname="password"]', pw);
  await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(2500);
}

const titulo = (t) => `${t} — entorno local (seed de desarrollo), ${fecha}`;
const quiero = (n) => !SOLO || SOLO.split(',').includes(n);

// 1) Cobertura HTML
if (quiero('coverage')) {
  for (const [file, ruta, nombre] of [
    ['coverage-backend-html.png', `${RAIZ}/bibliotk-backend/coverage/lcov-report/index.html`, 'bibliotk-backend/coverage/lcov-report/index.html (npm run test:cov)'],
    ['coverage-frontend-html.png', `${RAIZ}/bibliotk-frontend/coverage/bibliotk-frontend/index.html`, 'bibliotk-frontend/coverage/bibliotk-frontend/index.html (npm run test:cov)'],
  ]) {
    const [ctx, page] = await nuevoContexto();
    await page.goto(pathToFileURL(ruta).href);
    await combinar(file, [{ titulo: `${nombre} — ${fecha}`, buf: await foto(page, { full: true, wait: 500 }) }]);
    await ctx.close();
  }
}

// 2) Catálogo público
if (quiero('catalogo')) {
  const [ctx, page] = await nuevoContexto();
  await page.goto(`${FRONT}/catalogo`, { waitUntil: 'networkidle' });
  const lista = await foto(page, { wait: 2500 });
  const idLibro = execSync(
    `docker exec bibliotk-db psql -U admin -d app_db -tAc "select id from libros order by (portada_url is null), titulo limit 1"`,
  ).toString().trim();
  await page.goto(`${FRONT}/catalogo/${idLibro}`, { waitUntil: 'networkidle' });
  const detalle = await foto(page, { wait: 2500 });
  await combinar('ui-catalogo-publico.png', [
    { titulo: titulo('/catalogo'), buf: lista },
    { titulo: titulo(new URL(page.url()).pathname), buf: detalle },
  ]);
  await ctx.close();
}

// 3) Login y paso MFA (cuenta de bibliotecario con MFA habilitado)
if (quiero('login')) {
  const [ctx, page] = await nuevoContexto();
  await page.goto(`${FRONT}/login`, { waitUntil: 'networkidle' });
  const vacio = await foto(page, { wait: 1500 });
  await login(page, 'bibliotecario');
  const mfa = await foto(page, { wait: 1000 });
  await combinar('ui-login-mfa.png', [
    { titulo: titulo('/login'), buf: vacio },
    { titulo: titulo('/login — paso de verificación MFA (TOTP o código de respaldo)'), buf: mfa },
  ]);
  await ctx.close();
}

// 4) Recuperación de contraseña por correo (Mailpit) y pantalla de restablecer
if (quiero('recuperar')) {
  await fetch(`${MAILPIT}/api/v1/messages`, { method: 'DELETE' });
  const [ctx, page] = await nuevoContexto();
  await page.goto(`${FRONT}/recuperar-password`, { waitUntil: 'networkidle' });
  const form = await foto(page, { wait: 1500 });
  await page.fill('input[formcontrolname="email"]', CUENTAS.lector[0]);
  await page.locator('button[type="submit"]').first().click();
  const enviado = await foto(page, { wait: 3000 });
  let correo = null;
  for (let i = 0; i < 40 && !correo; i++) {
    const r = await (await fetch(`${MAILPIT}/api/v1/messages`)).json();
    correo = r.messages?.[0];
    if (!correo) await page.waitForTimeout(1000);
  }
  await page.goto(`${MAILPIT}/view/${correo.ID}`, { waitUntil: 'networkidle' });
  const bandeja = await foto(page, { wait: 1500 });
  const msg = await (await fetch(`${MAILPIT}/api/v1/message/${correo.ID}`)).json();
  const enlace = (msg.Text.match(/https?:\/\/\S*restablecer-password\S*/) || [])[0];
  await page.goto(enlace.replace(/^https?:\/\/[^/]+/, FRONT), { waitUntil: 'networkidle' });
  const restablecer = await foto(page, { wait: 1500 });
  await combinar('ui-recuperar-password.png', [
    { titulo: titulo('/recuperar-password'), buf: form },
    { titulo: titulo('/recuperar-password — solicitud enviada'), buf: enviado },
    { titulo: titulo('Mailpit (SMTP de desarrollo) — correo de recuperación recibido'), buf: bandeja },
    { titulo: titulo('/restablecer-password?token=… (enlace del correo)'), buf: restablecer },
  ]);
  await ctx.close();
}

// 5) Lector: panel, credencial QR y autopréstamo
if (quiero('lector')) {
  const [ctx, page] = await nuevoContexto();
  await login(page, 'lector');
  const partes = [];
  for (const ruta of ['/lector', '/lector/credencial', '/lector/autoprestamo']) {
    await page.goto(`${FRONT}${ruta}`, { waitUntil: 'networkidle' });
    partes.push({ titulo: titulo(ruta), buf: await foto(page, { wait: 2500 }) });
  }
  await combinar('ui-lector-credencial-autoprestamo.png', partes);
  await ctx.close();
}

// 6) Bibliotecario: mostrador, alta de material y modo offline
if (quiero('bibliotecario')) {
  // El seed deja al bibliotecario sin MFA; las pruebas E2E lo habilitan con un secreto propio.
  // Se quita solo en la BD local para poder entrar con la cuenta de prueba.
  execSync(
    `docker exec bibliotk-db psql -U admin -d app_db -c "delete from mfa_credenciales where usuario_id=(select id from usuarios where email='${CUENTAS.bibliotecario[0]}')"`,
  );
  const [ctx, page] = await nuevoContexto();
  await login(page, 'bibliotecario');
  const partes = [];
  for (const ruta of ['/bibliotecario/mostrador', '/bibliotecario/catalogacion/nueva']) {
    await page.goto(`${FRONT}${ruta}`, { waitUntil: 'networkidle' });
    partes.push({ titulo: titulo(ruta), buf: await foto(page, { wait: 2500 }) });
  }
  await page.getByText('Buffer y Modo Offline').first().click();
  partes.push({ titulo: titulo('/bibliotecario — Buffer y Modo Offline'), buf: await foto(page, { wait: 2500 }) });
  await combinar('ui-bibliotecario-mostrador-offline.png', partes);
  await ctx.close();
}

// 7) Administrador: personal/MFA, configuración global y bitácora
if (quiero('admin')) {
  const [ctx, page] = await nuevoContexto();
  await login(page, 'admin');
  await page.goto(`${FRONT}/admin`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const general = await foto(page, { wait: 500 });
  // Encabezado fijo fuera del flujo para que no tape los recortes por sección.
  await page.addStyleTag({ content: 'header{position:static !important}' });
  const personal = await foto(page, { selector: 'app-personal-admin' });
  const tarifas = await foto(page, { selector: 'app-configuracion-tarifas' });
  const mfa = await foto(page, { selector: '#mfa-seguridad-section' });
  await combinar('ui-admin-panel.png', [
    { titulo: titulo('/admin'), buf: general },
    { titulo: titulo('/admin — Gestión de personal'), buf: personal, pad: 12 },
    { titulo: titulo('/admin — Configuración global (tarifas y plazos)'), buf: tarifas, pad: 12 },
    { titulo: titulo('/admin — MFA, pregunta secreta y sesiones activas'), buf: mfa, pad: 12 },
  ]);
  const bitacora = await foto(page, { selector: 'app-auditoria-logs' });
  await combinar('ui-auditoria-logs.png', [{ titulo: titulo('/admin — Bitácora de auditoría'), buf: bitacora, pad: 12 }]);
  await ctx.close();
}

await browser.close();
