// Capturas públicas de Unidad 4: Actions y GHCR, tablero de issues y producción con detalle TLS.
//
// Uso (desde la carpeta que contiene los cuatro repos), con playwright-core instalado fuera del repo:
//   npm i --prefix "$TMP/pw" playwright-core
//   PW="$TMP/pw/node_modules/playwright-core" node bibliotk-docs/Unidad4/evidencias/capturas-publicas.mjs
// Usa el navegador instalado (CANAL=msedge por defecto; CANAL=chrome también sirve).
import tls from 'node:tls';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// PW apunta a una instalación de playwright-core fuera del repo (ver uso arriba).
const { chromium } = await import(
  process.env.PW ? pathToFileURL(path.join(process.env.PW, 'index.mjs')).href : 'playwright-core'
);

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(AQUI, 'capturas');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: process.env.CANAL || 'msedge' });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, locale: 'es-MX', colorScheme: 'light' });
const page = await ctx.newPage();

async function shot(url, file, { full = false, wait = 2500, h } = {}) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(wait);
  const buf = await page.screenshot({ fullPage: full, clip: h ? { x: 0, y: 0, width: 1366, height: h } : undefined });
  return buf;
}

// Combina varias capturas en una sola imagen vertical con títulos.
async function combinar(file, partes) {
  const html = `<html><body style="margin:0;font-family:Segoe UI,Arial;background:#f3f4f6">${partes
    .map(
      (p) =>
        `<div style="padding:10px 16px;background:#111827;color:#fff;font-size:15px">${p.titulo}</div>` +
        (p.html ?? `<img style="display:block;width:1366px" src="data:image/png;base64,${p.buf.toString('base64')}">`),
    )
    .join('')}</body></html>`;
  const p2 = await ctx.newPage();
  await p2.setViewportSize({ width: 1366, height: 800 });
  await p2.setContent(html, { waitUntil: 'load' });
  await p2.screenshot({ path: path.join(OUT, file), fullPage: true });
  await p2.close();
  console.log('ok', file);
}

const fecha = new Date().toISOString();

// 1) CI: Actions de los tres repos + paquetes GHCR de la organización
const partesCi = [];
for (const repo of ['bibliotk-backend', 'bibliotk-frontend', 'bibliotk-infra']) {
  partesCi.push({
    titulo: `github.com/Biblio-TK/${repo}/actions — ${fecha}`,
    buf: await shot(`https://github.com/Biblio-TK/${repo}/actions`, null, { h: 760 }),
  });
}
partesCi.push({
  titulo: `github.com/orgs/Biblio-TK/packages (GHCR) — ${fecha}`,
  buf: await shot('https://github.com/orgs/Biblio-TK/packages', null, { h: 700 }),
});
await combinar('ci-actions-ghcr.png', partesCi);

// 2) Tablero de issues: cerradas de bug/security y abiertas
const partesIss = [];
for (const [repo, q] of [
  ['bibliotk-frontend', 'is:issue is:closed label:bug'],
  ['bibliotk-backend', 'is:issue is:closed'],
  ['bibliotk-infra', 'is:issue'],
]) {
  partesIss.push({
    titulo: `github.com/Biblio-TK/${repo}/issues?q=${q} — ${fecha}`,
    buf: await shot(`https://github.com/Biblio-TK/${repo}/issues?q=${encodeURIComponent(q)}`, null, { h: 820, wait: 3500 }),
  });
}
await combinar('github-issues-tablero.png', partesIss);

// 3) Producción con certificado TLS
const host = 'biblio-tk.duckdns.org';
const cert = await new Promise((res, rej) => {
  const s = tls.connect({ host, port: 443, servername: host }, () => {
    const c = s.getPeerCertificate();
    res({ autorizado: s.authorized, error: s.authorizationError, protocolo: s.getProtocol(), cifrado: s.getCipher().name, c });
    s.end();
  });
  s.on('error', rej);
});
const prod = await shot(`https://${host}/`, null, { h: 760, wait: 4000 });
const filas = [
  ['URL', `https://${host}/`],
  ['Certificado válido (cadena verificada por Node)', cert.autorizado ? 'Sí' : `No (${cert.error})`],
  ['Sujeto (CN)', cert.c.subject?.CN],
  ['SAN', cert.c.subjectaltname],
  ['Emisor', `${cert.c.issuer?.O ?? ''} — ${cert.c.issuer?.CN ?? ''}`],
  ['Válido desde', cert.c.valid_from],
  ['Válido hasta', cert.c.valid_to],
  ['Protocolo / cifrado', `${cert.protocolo} / ${cert.cifrado}`],
  ['Huella SHA-256', cert.c.fingerprint256],
];
await combinar('produccion-https-candado.png', [
  {
    titulo: `Detalle TLS de ${host} (tls.connect, ${fecha})`,
    html: `<table style="margin:12px 16px;border-collapse:collapse;font-size:14px;background:#fff">${filas
      .map(([k, v]) => `<tr><td style="border:1px solid #d1d5db;padding:6px 10px;font-weight:600">${k}</td><td style="border:1px solid #d1d5db;padding:6px 10px;font-family:Consolas">${v}</td></tr>`)
      .join('')}</table>`,
  },
  { titulo: `https://${host}/ en Chromium — ${fecha}`, buf: prod },
]);

// 4) GitHub Releases v1.0.0 de los tres repos
const partesRel = [];
for (const repo of ['bibliotk-backend', 'bibliotk-frontend', 'bibliotk-infra']) {
  partesRel.push({
    titulo: `github.com/Biblio-TK/${repo}/releases/tag/v1.0.0 — ${fecha}`,
    buf: await shot(`https://github.com/Biblio-TK/${repo}/releases/tag/v1.0.0`, null, { h: 900, wait: 3000 }),
  });
}
await combinar('github-release-v1.png', partesRel);

await browser.close();
