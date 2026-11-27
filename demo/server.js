const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = parseInt(process.env.PORT || '3847', 10);
const HOST = '127.0.0.1'; // Strictly bind to IPv4 loopback only
const ROOT_DIR = path.resolve(__dirname, '..');
const DEMO_DIR = path.join(ROOT_DIR, 'demo');
const SCREENSHOTS_DIR = path.join(DEMO_DIR, 'screenshots');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

// Explicit allowlist of permissible file paths relative to ROOT_DIR
const EXACT_ALLOWLIST = new Set([
  'demo/index.html',
  'demo/demo.css',
  'demo/dist/bundle.js',
  'packages/design-system/styles.css',
  'packages/design-system/fonts/airdata-ui.woff2',
  'packages/design-system/fonts/airdata-ui-italic.woff2',
  'packages/design-system/node_modules/react/umd/react.production.min.js',
  'packages/design-system/node_modules/react-dom/umd/react-dom.production.min.js',
]);

function normalizeRoute(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p === '/' || p === '/demo' || p === '/demo/') {
    return 'demo/index.html';
  }
  // Strip leading slash
  if (p.startsWith('/')) {
    p = p.substring(1);
  }
  return p;
}

function isPathContained(baseDir, targetPath) {
  const rel = path.relative(baseDir, targetPath);
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

const server = http.createServer((req, res) => {
  // Reject non-GET / non-HEAD requests
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const rawRoute = normalizeRoute(req.url);

  // Security check: reject any request containing dotfile/dotdirectory segments (.git, .bridge-session.json, etc.)
  const segments = rawRoute.split(/[/\\]/);
  if (segments.some(seg => seg.startsWith('.'))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: Dotfile access is prohibited');
    return;
  }

  let isAllowed = false;

  // 1. Check exact allowlist
  if (EXACT_ALLOWLIST.has(rawRoute)) {
    isAllowed = true;
  }

  // 2. Check screenshots allowlist (/demo/screenshots/<name>.png only)
  if (!isAllowed && rawRoute.startsWith('demo/screenshots/')) {
    const filename = path.basename(rawRoute);
    if (/^[a-zA-Z0-9_-]+\.png$/.test(filename) && rawRoute === `demo/screenshots/${filename}`) {
      isAllowed = true;
    }
  }

  if (!isAllowed) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found: Resource not in demo allowlist');
    return;
  }

  // Resolve absolute path and verify directory containment
  const filePath = path.resolve(ROOT_DIR, rawRoute);
  if (!isPathContained(ROOT_DIR, filePath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: Path containment check failed');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Server Error');
    });
    stream.pipe(res);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Demo server listening on http://${HOST}:${PORT}/demo/`);
});
