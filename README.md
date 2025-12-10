# BCG Lottery Picker

An Electron-based lottery picker application built with React, TypeScript, and Vite.

## Prerequisites for Windows

Before running this project on Windows, you need to install the following software:

### 1. Node.js and npm

**Node.js** is required to run this project. It includes **npm** (Node Package Manager) automatically.

- **Download**: Visit [https://nodejs.org/](https://nodejs.org/)
- **Version**: Download the **LTS (Long Term Support)** version (recommended)
- **Installation Steps**:
  1. Run the downloaded `.msi` installer
  2. Follow the installation wizard (accept the license agreement)
  3. Keep the default installation path (usually `C:\Program Files\nodejs\`)
  4. Make sure "Add to PATH" is checked (enabled by default)
  5. Click "Install" and wait for completion

- **Verify Installation**:
  Open Command Prompt (search "cmd" in Start menu) and run:
  ```bash
  node --version
  npm --version
  ```
  You should see version numbers (e.g., `v20.x.x` for Node and `10.x.x` for npm).

### 2. Git (Optional, but recommended)

If you plan to clone the repository or manage version control:

- **Download**: Visit [https://git-scm.com/download/win](https://git-scm.com/download/win)
- **Installation**: Run the installer and use the default settings
- **Verify**: Open Command Prompt and run `git --version`

### 3. Python (Required for native dependencies)

Python is required to build native Node.js modules like `better-sqlite3`.

- **Download**: Visit [https://www.python.org/downloads/](https://www.python.org/downloads/)
- **Version**: Python 3.8 or later
- **Installation Steps**:
  1. Run the installer
  2. **IMPORTANT**: Check "Add Python to PATH" at the bottom of the installer
  3. Click "Install Now"
  
- **Verify**: Open Command Prompt and run `python --version`

### 4. Visual Studio Build Tools (Required for native dependencies)

Windows Build Tools are required to compile native Node.js modules.

**Option A: Install via npm (Recommended)**
Open Command Prompt **as Administrator** and run:
```bash
npm install --global windows-build-tools
```

**Option B: Manual Installation**
1. Download Visual Studio Build Tools from [https://visualstudio.microsoft.com/downloads/](https://visualstudio.microsoft.com/downloads/)
2. Scroll down to "Tools for Visual Studio"
3. Download "Build Tools for Visual Studio 2022"
4. Run the installer and select "Desktop development with C++"

## Installation Steps

### Step 1: Navigate to Project Directory

Open Command Prompt and navigate to the project folder:
```bash
cd C:\path\to\lottery_picker
```

Replace `C:\path\to\lottery_picker` with the actual path where the project is located.

### Step 2: Install Dependencies

Run the following command to install all required packages:
```bash
npm install
```

This will:
- Download all dependencies listed in `package.json`
- Compile native modules like `better-sqlite3`
- Set up the project for development

**Note**: The first installation may take several minutes. You'll see a progress indicator.

### Step 3: Verify Installation

After installation completes, you should see a message like:
```
added XXX packages in XXs
```

If you see any errors related to `better-sqlite3` or `electron`, make sure Python and Windows Build Tools are properly installed.

## Running the Application

### Development Mode

To run the application in development mode with hot reload:

```bash
npm run dev
```

This will:
- Start the Vite development server (React frontend)
- Start the Express server (backend API)
- Both will run concurrently

The application will automatically open in your default browser at `http://localhost:5173`.

### Running as Electron App

To run the full Electron desktop application:

```bash
npm run dev:electron
```

This will:
- Start the Vite development server
- Wait for it to be ready
- Compile TypeScript files
- Launch the Electron desktop app

### Running Backend Server Only

To start just the backend server:

```bash
npm run server
```

The server will run on `http://localhost:3000`.

## Building for Production

### Build the Application

To create a production build:

```bash
npm run build
```

This will:
- Compile TypeScript
- Build the React app with Vite
- Package everything with Electron Builder

### Package for Windows

To create a standalone Windows package:

```bash
npm run package:win
```

This will:
- Build the application
- Create an executable in `dist-build/win-unpacked/`
- Create a ZIP file: `dist-build/BCG-Lottery-Picker-Windows.zip`

**The ZIP file can be distributed to other Windows computers without requiring Node.js or npm.**

## Project Structure

```
lottery_picker/
├── electron/           # Electron main process files
├── server/             # Express backend server
├── src/                # React frontend source code
├── public/             # Static assets
├── dist/               # Built frontend files
├── dist-electron/      # Compiled Electron files
├── dist-build/         # Final packaged application
├── lottery.db          # SQLite database
├── package.json        # Project dependencies and scripts
└── README.md           # This file
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Run both frontend and backend in development mode |
| `npm run dev:vite` | Run only the Vite development server |
| `npm run dev:electron` | Run the Electron desktop app |
| `npm run server` | Run only the backend server |
| `npm run build` | Build for production |
| `npm run package:win` | Package for Windows (creates ZIP) |
| `npm run lint` | Run ESLint to check code quality |
| `npm run preview` | Preview production build |

## Troubleshooting

### Error: "node is not recognized as an internal or external command"

**Solution**: Node.js is not in your PATH. Reinstall Node.js and make sure "Add to PATH" is checked.

### Error: "Cannot find module 'better-sqlite3'"

**Solution**: 
1. Make sure Python is installed and in your PATH
2. Install Windows Build Tools: `npm install --global windows-build-tools`
3. Delete `node_modules` folder and `package-lock.json`
4. Run `npm install` again

### Error: "gyp ERR! build error" or "MSBuild.exe failed"

**Solution**: Install Visual Studio Build Tools (see Prerequisites section above).

### Port 5173 or 3000 already in use

**Solution**: 
- Close any other applications using these ports
- Or change the port in `vite.config.ts` or `server/server.ts`

### Database file not found

**Solution**: 
- Make sure `lottery.db` exists in the project root
- If missing, the application will create it on first run

## Additional Information

### Database

This application uses SQLite (`lottery.db`) to store participant information. The database file is located in the project root directory.

### Avatar Crawling

The project includes a `crawl_avatars.js` script for extracting participant avatars from BCG internal profiles. This requires authentication to BCG's internal network.

### CSV Import

You can import participant data from CSV/Excel files. The application expects files with the following columns:
- Name
- Email - Primary Work
- Other participant details

## Support

For issues or questions, please contact the development team or check the project repository.
