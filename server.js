'use strict';

const http = require('node:http');
const { URL } = require('node:url');

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 3000);
const LABS_ENABLED = process.env.ENABLE_VULNERABLE_LABS === '1';

const products = [
  { id: 1, name: 'Canvas tote', category: 'bags', price: 18 },
  { id: 2, name: 'Steel bottle', category: 'outdoors', price: 24 },
  { id: 3, name: 'Desk lamp', category: 'home', price: 32 },
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

function send(res, status, body, type = 'text/html; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': type,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function page(title, body) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>body{font:16px system-ui;max-width:850px;margin:3rem auto;padding:0 1rem;color:#172033}code,pre{background:#f1f4f8;padding:.2rem .4rem;border-radius:4px}a{color:#0759a5}li{margin:.5rem 0}.note{background:#fff4d6;padding:1rem}</style><body><h1>${escapeHtml(title)}</h1>${body}</body></html>`;
}

function home() {
  return page('Marketplace security review lab', `<p>A local-only course project showing common web security flaws and their mitigations.</p>
    <h2>Secure examples</h2><ul><li><a href="/search?q=lamp">Product search</a></li><li><a href="/feedback?name=visitor">Feedback preview</a></li><li><a href="/account">Account page</a></li><li><a href="/admin">Admin area</a></li></ul>
    <h2>Review helpers</h2><ul><li><a href="/health">Health and server headers</a></li><li><a href="/robots.txt">robots.txt</a></li><li><a href="/sitemap.xml">Sitemap</a></li></ul>
    <p class="note">Vulnerability demonstrations are disabled by default. Enable them only on this loopback demo with <code>ENABLE_VULNERABLE_LABS=1</code>, then visit <code>/lab</code>.</p>`);
}

function labIndex() {
  if (!LABS_ENABLED) return page('Labs disabled', '<p>Set <code>ENABLE_VULNERABLE_LABS=1</code> to enable the isolated demonstrations.</p>');
  return page('Isolated vulnerability demonstrations', `<p class="note">This demo binds to 127.0.0.1 by default. Do not expose it to a network.</p><ul><li><a href="/lab/sqli?q=lamp">SQL injection: unsafe query construction vs parameter binding</a></li><li><a href="/lab/xss?name=visitor">XSS: raw reflection vs output encoding</a></li><li><a href="/lab/access">Access control: missing vs enforced role check</a></li></ul>`);
}

function route(req, res) {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const q = url.searchParams.get('q') || '';
  if (req.method !== 'GET') return send(res, 405, page('Method not allowed', '<p>Only GET is supported.</p>'));
  if (url.pathname === '/') return send(res, 200, home());
  if (url.pathname === '/health') return send(res, 200, JSON.stringify({ status: 'ok', mode: 'local-demo' }), 'application/json; charset=utf-8');
  if (url.pathname === '/robots.txt') return send(res, 200, 'User-agent: *\nDisallow: /admin\n', 'text/plain; charset=utf-8');
  if (url.pathname === '/sitemap.xml') return send(res, 200, '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>/</loc></url><url><loc>/search</loc></url></urlset>', 'application/xml; charset=utf-8');

  if (url.pathname === '/search') {
    const matches = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
    const rows = matches.map((p) => `<li>${escapeHtml(p.name)} — $${p.price}</li>`).join('') || '<li>No matching products.</li>';
    return send(res, 200, page('Product search', `<form><label>Search <input name="q" value="${escapeHtml(q)}"></label><button>Search</button></form><ul>${rows}</ul><p>Query values are treated as data, not executable SQL. A database implementation should use parameterized queries.</p>`));
  }
  if (url.pathname === '/feedback') {
    const name = url.searchParams.get('name') || 'visitor';
    return send(res, 200, page('Feedback preview', `<p>Hello, ${escapeHtml(name)}. Your feedback can be submitted below.</p><form><label>Feedback <input name="message"></label><button>Preview</button></form><p>Output encoding keeps submitted text in a text context.</p>`));
  }
  if (url.pathname === '/account') return send(res, 200, page('Account', '<p>Demo account: guest. Account data is not connected to a real identity store.</p>'));
  if (url.pathname === '/admin') {
    if (req.headers['x-demo-role'] !== 'admin') return send(res, 403, page('Forbidden', '<p>Admin role required. This server enforces the role check on the requested resource.</p>'));
    return send(res, 200, page('Admin area', '<p>Authorized demo admin content.</p>'));
  }
  if (url.pathname === '/lab') return send(res, 200, labIndex());

  if (url.pathname.startsWith('/lab/')) {
    if (!LABS_ENABLED) return send(res, 404, page('Not found', '<p>Enable the local labs to use this route.</p>'));
    if (url.pathname === '/lab/sqli') {
      const value = url.searchParams.get('q') || 'lamp';
      const unsafeExample = `SELECT id, name FROM products WHERE name = '${value}'`;
      return send(res, 200, page('SQL injection demonstration', `<p><strong>Input shown as text:</strong> <code>${escapeHtml(value)}</code></p><p><strong>Unsafe string construction (display only; never executed):</strong></p><pre>${escapeHtml(unsafeExample)}</pre><p><strong>Mitigation:</strong> bind the value as a parameter, for example <code>SELECT id, name FROM products WHERE name = ?</code>, with <code>[value]</code> supplied separately. This demo intentionally has no database and executes no user-built SQL.</p>`));
    }
    if (url.pathname === '/lab/xss') {
      const name = url.searchParams.get('name') || 'visitor';
      return send(res, 200, page('XSS output encoding demonstration', `<h2>Unsafe output (escaped for safe display in this report)</h2><pre>Raw HTML insertion would place this value in markup: ${escapeHtml(name)}</pre><h2>Safe output</h2><p>${escapeHtml(name)}</p><p>The application uses context-appropriate HTML encoding and a restrictive Content Security Policy.</p>`));
    }
    if (url.pathname === '/lab/access') {
      const role = req.headers['x-demo-role'] || 'guest';
      const enforcedAllows = role === 'admin';
      return send(res, 200, page('Access control demonstration', `<p>Current demo role: <code>${escapeHtml(role)}</code></p><p>Broken design: trusting a client-side display check would make this route reachable without server authorization (illustrative only).</p><p>Correct server-side decision: <strong>${enforcedAllows ? 'allowed' : 'denied'}</strong>. Try <code>/admin</code>; it returns 403 unless the request has <code>X-Demo-Role: admin</code>.</p><p>For real systems, derive the role from a verified session and check authorization for every requested object and action.</p>`));
    }
  }
  return send(res, 404, page('Not found', '<p>That route does not exist.</p>'));
}

if (require.main === module) {
  http.createServer(route).listen(PORT, HOST, () => {
    console.log(`Marketplace security review demo listening at http://${HOST}:${PORT}`);
    console.log(`Vulnerable demonstrations: ${LABS_ENABLED ? 'enabled (loopback only)' : 'disabled'}`);
  });
} else {
  module.exports = { route };
}
