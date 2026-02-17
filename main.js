const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { parseCsv, buildResultCsv } = require('./src/main/csvUtils');

// Global variables (main process)
globalThis.data1 = null;
globalThis.data2 = null;
globalThis.data3 = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false
    }
  });

  win.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('select-csv', async () => {
  const result = await dialog.showOpenDialog({
    title: 'Select CSV file',
    properties: ['openFile'],
    filters: [
      { name: 'CSV Files', extensions: ['csv'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
    return null;
  }

  return result.filePaths[0];
});

ipcMain.handle('select-and-load-csv', async (_event, slot) => {
  if (![1, 2, 3].includes(slot)) {
    throw new Error('slot must be 1, 2, or 3');
  }

  const result = await dialog.showOpenDialog({
    title: `Select CSV file (data${slot})`,
    properties: ['openFile'],
    filters: [
      { name: 'CSV Files', extensions: ['csv'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
    return null;
  }

  const filePath = result.filePaths[0];
  const csvText = await fs.readFile(filePath, 'utf8');
  const data = parseCsv(csvText);

  globalThis[`data${slot}`] = data;

  return { filePath, data };
});

ipcMain.handle('process-data', async () => {
  if (!globalThis.data1 || !globalThis.data2 || !globalThis.data3) {
    throw new Error('All three data sets (data1, data2, data3) must be loaded before processing.');
  }

  const csvOutput = buildResultCsv(globalThis.data1, globalThis.data2, globalThis.data3);

  const baseDir = path.join(app.getPath('appData'), 'table-cruncher');
  await fs.mkdir(baseDir, { recursive: true });

  const stamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')
    .replace('T', '_')
    .replace('Z', '');

  const filePath = path.join(baseDir, `result-${stamp}.csv`);
  await fs.writeFile(filePath, csvOutput, 'utf8');

  // Open File Explorer at the location and highlight the file
  shell.showItemInFolder(filePath);

  return { filePath };
});

