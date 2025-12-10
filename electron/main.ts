import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import { createRequire } from 'module';
import * as XLSX from 'xlsx';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
    app.quit();
}

let mainWindow: BrowserWindow | null = null;
let db: Database.Database | null = null;

// Set app name to match productName so userData path uses "BCG Lottery Picker"
// instead of the package.json "name" field (lottery_picker)
app.setName('BCG Lottery Picker');

const createWindow = () => {
    // Create the browser window.
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    // In production, load the index.html.
    // In development, load the Vite dev server URL.
    if (!app.isPackaged) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
};


// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.on('ready', () => {
    // Initialize Database
    const dbPath = app.isPackaged
        ? path.join(app.getPath('userData'), 'lottery.db')
        : './lottery.db';

    // In production, copy the bundled database if it doesn't exist
    if (app.isPackaged) {
        const fs = require('fs');
        if (!fs.existsSync(dbPath)) {
            // Copy the bundled database to userData
            // Database is in app.asar.unpacked since we added it to asarUnpack
            const bundledDbPath = path.join(process.resourcesPath, 'app.asar.unpacked', 'lottery.db');
            if (fs.existsSync(bundledDbPath)) {
                fs.copyFileSync(bundledDbPath, dbPath);
                console.log('Copied bundled database to:', dbPath);
            } else {
                console.log('Bundled database not found at:', bundledDbPath);
            }
        }
    }

    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');

    // Create table if not exists (in case database wasn't bundled)
    db.exec(`
    CREATE TABLE IF NOT EXISTS participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      avatar TEXT,
      department TEXT,
      email TEXT
    )
  `);

    createWindow();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

// IPC Handlers
ipcMain.handle('getParticipants', () => {
    if (!db) return [];
    return db.prepare('SELECT * FROM participants').all();
});

ipcMain.handle('addParticipant', (_, participant) => {
    if (!db) return;
    const stmt = db.prepare('INSERT INTO participants (name, avatar, department, email) VALUES (@name, @avatar, @department, @email)');
    return stmt.run({
        ...participant,
        email: participant.email || ''
    });
});

ipcMain.handle('updateParticipant', (_, participant) => {
    if (!db) return;
    const stmt = db.prepare('UPDATE participants SET name = @name, avatar = @avatar, department = @department, email = @email WHERE id = @id');
    return stmt.run({
        ...participant,
        email: participant.email || ''
    });
});

ipcMain.handle('deleteParticipant', (_, id) => {
    if (!db) return;
    const stmt = db.prepare('DELETE FROM participants WHERE id = ?');
    return stmt.run(id);
});

ipcMain.handle('clearParticipants', () => {
    if (!db) return;
    const stmt = db.prepare('DELETE FROM participants');
    return stmt.run();
});

ipcMain.handle('importParticipants', (_, filePath) => {
    if (!db) return { success: false, count: 0, message: 'Database not initialized' };
    try {
        const workbook = XLSX.readFile(filePath);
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
        return { success: true, count: data.length };
    } catch (error: any) {
        console.error('Import error:', error);
        return { success: false, count: 0, message: error.message };
    }
});
