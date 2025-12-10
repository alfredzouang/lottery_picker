import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'lottery.db');
const db = new Database(dbPath);

const count = db.prepare("SELECT count(*) as c FROM participants WHERE email IS NOT NULL AND email != ''").get();
console.log('Count:', count.c);

const sample = db.prepare('SELECT name, email FROM participants WHERE email IS NOT NULL LIMIT 1').get();
console.log('Sample:', sample);
