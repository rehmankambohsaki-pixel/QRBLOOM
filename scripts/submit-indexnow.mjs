import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITEMAP_PATH = path.join(PUBLIC_DIR, 'sitemap.xml');

const SITE_HOST = 'qrbloom.online';
const INDEXNOW_KEY = '89bdfbff7b4e541e1e1e48c1a868cf78';
const KEY_FILE_PATH = path.join(PUBLIC_DIR, `${INDEXNOW_KEY}.txt`);
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

function readUrlsFromSitemap() {
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
  if (!fs.existsSync(KEY_FILE_PATH)) {
    throw new Error(`Missing IndexNow key file at ${KEY_FILE_PATH}`);
  }
  const keyOnDisk = fs.readFileSync(KEY_FILE_PATH, 'utf8').trim();
  if (keyOnDisk !== INDEXNOW_KEY) {
    throw new Error(`IndexNow key mismatch inside ${KEY_FILE_PATH}`);
  }

  const cliArgs = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  const dryRun = process.argv.includes('--dry-run');

  const urlList =
    cliArgs.length > 0
      ? cliArgs.map((u) => (u.startsWith('http') ? u : `https://${SITE_HOST}${u.startsWith('/') ? u : `/${u}`}`))
      : readUrlsFromSitemap();

  const payload = {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  if (dryRun) {
    console.log(`[indexnow] Dry run validated ${urlList.length} URLs for key ${INDEXNOW_KEY}`);
    return;
  }

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`[indexnow] Submission failed (${response.status}): ${body}`);
  }

  console.log(`[indexnow] Submitted ${urlList.length} URLs cleanly (HTTP ${response.status}).`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
