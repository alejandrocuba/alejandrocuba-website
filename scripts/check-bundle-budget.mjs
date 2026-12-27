import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const MAX_RAW_JS_BYTES = 15 * 1024;
const MAX_GZIP_JS_BYTES = 6 * 1024;

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist/ directory not found. Run pnpm run build first.');
  process.exit(1);
}

const files = fs.readdirSync(DIST_DIR);
const jsFiles = files.filter((f) => f.endsWith('.js'));

let totalRaw = 0;
let totalGzip = 0;

for (const file of jsFiles) {
  const buf = fs.readFileSync(path.join(DIST_DIR, file));
  const gz = zlib.gzipSync(buf, { level: 9 });
  totalRaw += buf.length;
  totalGzip += gz.length;
  console.log(`  ${file}: ${buf.length} B raw / ${gz.length} B gzip`);
}

console.log(`Total JS: ${totalRaw} B raw / ${totalGzip} B gzip`);

if (totalRaw > MAX_RAW_JS_BYTES || totalGzip > MAX_GZIP_JS_BYTES) {
  console.error(
    `JS budget exceeded! Limit: ${MAX_RAW_JS_BYTES} B raw / ${MAX_GZIP_JS_BYTES} B gzip`
  );
  process.exit(1);
}

console.log('Bundle budget passed.');
