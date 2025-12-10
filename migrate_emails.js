import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'lottery.db');
const db = new Database(dbPath);
const csvPath = path.join(__dirname, 'Year End Gala_Registration List SHZ.csv');

function migrateEmails() {
    console.log('Reading CSV...');
    const workbook = XLSX.readFile(csvPath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet);

    console.log(`Found ${data.length} records in CSV.`);

    const update = db.prepare('UPDATE participants SET email = ? WHERE name = ?');

    let updatedCount = 0;
    const transaction = db.transaction((records) => {
        for (const record of records) {
            const name = record.Name || record.name || record['姓名'];
            const email = record['Email - Primary Work'] || record.Email || record.email || record['邮箱'];

            if (name && email) {
                const result = update.run(email, name);
                if (result.changes > 0) {
                    updatedCount++;
                }
            }
        }
    });

    transaction(data);
    console.log(`Updated ${updatedCount} participants with emails.`);
}

migrateEmails();
