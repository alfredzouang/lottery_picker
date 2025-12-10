import express from 'express';
import cors from 'cors';
import multer from 'multer';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const XLSX = require('xlsx');
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Database Setup
const dbPath = path.join(__dirname, '../lottery.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
    CREATE TABLE IF NOT EXISTS participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    avatar TEXT,
    department TEXT,
    email TEXT
  )
`);

// File Upload Setup
const upload = multer({ dest: 'uploads/' });

// Routes

// Get all participants
app.get('/api/participants', (req, res) => {
    try {
        const participants = db.prepare('SELECT * FROM participants').all();
        res.json(participants);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Add participant
app.post('/api/participants', (req, res) => {
    try {
        const { name, avatar, department, email } = req.body;
        const stmt = db.prepare('INSERT INTO participants (name, avatar, department, email) VALUES (@name, @avatar, @department, @email)');
        const result = stmt.run({
            name,
            avatar: avatar || '',
            department: department || '',
            email: email || ''
        });
        res.json({ id: result.lastInsertRowid });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update participant
app.put('/api/participants/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { name, avatar, department, email } = req.body;
        console.log(`Updating participant ${id}:`, { name, department, email, avatarLength: avatar?.length });

        const stmt = db.prepare('UPDATE participants SET name = @name, avatar = @avatar, department = @department, email = @email WHERE id = @id');
        const info = stmt.run({
            id,
            name,
            avatar: avatar || '',
            department: department || '',
            email: email || ''
        });
        console.log('Update result:', info);

        res.json({ success: true });
    } catch (error: any) {
        console.error('Update error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Delete participant
app.delete('/api/participants/:id', (req, res) => {
    try {
        const { id } = req.params;
        const stmt = db.prepare('DELETE FROM participants WHERE id = ?');
        stmt.run(id);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Clear all participants
app.delete('/api/participants', (req, res) => {
    try {
        const stmt = db.prepare('DELETE FROM participants');
        stmt.run();
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Import Excel
app.post('/api/import', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    try {
        const workbook = XLSX.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet) as any[];

        const insert = db.prepare('INSERT INTO participants (name, avatar, department, email) VALUES (@name, @avatar, @department, @email)');
        const insertMany = db.transaction((participants) => {
            for (const p of participants) {
                insert.run({
                    name: p.Name || p.name || p['姓名'],
                    avatar: p.Avatar || p.avatar || p['头像'] || '',
                    department: p['Business Title'] || p.Department || p.department || p['部门'] || '',
                    email: p['Email - Primary Work'] || p.Email || p.email || p['邮箱'] || ''
                });
            }
        });

        insertMany(data);

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.json({ success: true, count: data.length });
    } catch (error: any) {
        console.error('Import error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
