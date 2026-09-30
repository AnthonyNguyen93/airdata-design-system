const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src', 'components');
const DIST_DIR = path.join(ROOT_DIR, 'dist', 'components');

function copyCssFiles(src, dist) {
  if (!fs.existsSync(src)) return;
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const distPath = path.join(dist, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(distPath, { recursive: true });
      copyCssFiles(srcPath, distPath);
    } else if (entry.name.endsWith('.css')) {
      fs.copyFileSync(srcPath, distPath);
    }
  }
}

copyCssFiles(SRC_DIR, DIST_DIR);
console.log('[Airdata Components] Copied component CSS files to dist/components/');
