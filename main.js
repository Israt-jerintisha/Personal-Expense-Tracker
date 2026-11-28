// ============================================================
// main.js - the Electron MAIN PROCESS
// It creates the window and is the only part that touches files.
// ============================================================

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// Where the transactions are saved on the computer.
// app.getPath('userData') is a folder Electron makes for our app
// (on Windows: C:\Users\<name>\AppData\Roaming\personal-expense-tracker).
function getDataFilePath() {
  return path.join(app.getPath('userData'), 'transactions.json');
}

// ------------------------------------------------------------
// Creating the window
// ------------------------------------------------------------
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 800,
    minHeight: 600,
    title: 'Personal Expense Tracker',
    backgroundColor: '#0f172a',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),  // the safe bridge
      contextIsolation: true,                       // page is kept separate from Electron
      nodeIntegration: false                        // page cannot use Node.js directly
    }
  });

  mainWindow.loadFile('index.html');
}

// ------------------------------------------------------------
// Loading and saving data (called from the page through preload.js)
// ------------------------------------------------------------

// The page asks: "give me the saved transactions"
ipcMain.handle('transactions:load', function () {
  const filePath = getDataFilePath();

  // First run: no file yet, so there are no transactions
  if (!fs.existsSync(filePath)) {
    return [];
  }

  try {
    const text = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(text);

    if (Array.isArray(data)) {
      return data;
    }
    return [];
  } catch (error) {
    // The file exists but is damaged. Keep a copy so nothing is lost,
    // then start with an empty list.
    console.error('Could not read the transactions file:', error);
    try {
      fs.renameSync(filePath, filePath + '.broken');
    } catch (renameError) {
      console.error('Could not back up the damaged file:', renameError);
    }
    return [];
  }
});

// The page says: "save this list of transactions"
ipcMain.handle('transactions:save', function (event, transactions) {
  if (!Array.isArray(transactions)) {
    return { success: false, message: 'Invalid data.' };
  }

  try {
    const filePath = getDataFilePath();
    const tempPath = filePath + '.tmp';

    fs.mkdirSync(app.getPath('userData'), { recursive: true });

    // Write to a temporary file first, then rename it.
    // This way a crash in the middle of saving cannot ruin the real file.
    fs.writeFileSync(tempPath, JSON.stringify(transactions, null, 2), 'utf8');
    fs.renameSync(tempPath, filePath);

    return { success: true };
  } catch (error) {
    console.error('Could not save the transactions file:', error);
    return { success: false, message: error.message };
  }
});

// ------------------------------------------------------------
// App life cycle
// ------------------------------------------------------------
app.whenReady().then(function () {
  createWindow();

  // macOS only: re-open a window if the app icon is clicked and none is open
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
