'use strict';
const fs = require('node:fs');
const path = require('node:path');
process.env.ENABLE_VULNERABLE_LABS = '1';
const { route } = require('./server');
const outDir = path.join(__dirname, 'evidence-pages');
fs.mkdirSync(outDir, { recursive: true });
const cases = [
  ['01-home', '/'],
  ['02-recon-search', '/search?q=lamp'],
  ['03-sqli-lab', '/lab/sqli?q=lamp'],
  ['04-xss-lab', '/lab/xss?name=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E'],
  ['05-access-control', '/lab/access'],
  ['06-admin-denied', '/admin'],
  ['07-remediation-output-encoding', '/feedback?name=%3Cb%3Evisitor%3C%2Fb%3E'],
];
for (const [name, url] of cases) {
  const req = { method: 'GET', url, headers: {} };
  const res = {
    status: 0,
    writeHead(status) { this.status = status; },
    end(body) { this.body = body; },
  };
  route(req, res);
  const banner = `<div style="font:13px system-ui;color:#526078;border-bottom:1px solid #d6dce5;padding:8px 0;margin-bottom:18px">Local project route snapshot · ${res.status} · ${url}</div>`;
  const html = String(res.body).replace('<body>', `<body>${banner}`);
  fs.writeFileSync(path.join(outDir, `${name}.html`), html, 'utf8');
}
