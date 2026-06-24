import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, '../../data/config.json');

let cached = null;

export function getAppConfig() {
  if (!cached) {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    cached = JSON.parse(raw);
  }
  return cached;
}

export function getBranding() {
  return getAppConfig().branding;
}

export function getScheduling() {
  return getAppConfig().scheduling;
}
