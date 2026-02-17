# Table Cruncher

Simple NodeJS/Electron app (no React) with a single window and three buttons to select CSV files.

## Prerequisites

- **Node.js** (LTS recommended) installed on Windows
- **npm** (comes with Node.js)

## Install dependencies

Open a terminal in the project folder:

```bash
cd c:\projects\table-cruncher
npm install
```

This installs Electron and electron-builder locally.

## Run the app in development

```bash
npm start
```

What this does:

- Starts Electron and opens the main window.
- The window shows a single screen with **three buttons**.
- Each button opens a file dialog to pick a **CSV file**.
- The selected path is shown next to the button.

## Build a Windows installer

From the same project folder:

```bash
npm run dist
```

This uses **electron-builder** to:

- Package the Electron app.
- Create a Windows installer (NSIS) under the `dist` folder.

After it completes, check `dist` for an installer file named similar to:

- `Table Cruncher Setup 1.0.0.exe`

Run that `.exe` to install Table Cruncher on Windows.

## Notes

- The UI is intentionally simple and does **not** use React.
- Only one window/screen is used.
- The app currently just lets you select and view paths for three CSV files; further CSV processing can be added later without changing the installer setup.

