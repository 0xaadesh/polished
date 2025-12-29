const { app, BrowserWindow, globalShortcut, clipboard, ipcMain, Notification, Tray, nativeImage, Menu } = require('electron');
const path = require('path');
const { correctGrammar } = require('./grammar-service');
const { loadSettings, saveSettings, DEFAULT_SETTINGS } = require('./settings-store');

let mainWindow;
let tray = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // Handle window close - minimize to tray instead
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  // Handle window minimize - minimize to tray
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow.hide();
  });

  // Open DevTools in development (optional)
  // mainWindow.webContents.openDevTools();
}

// Register global shortcuts
function registerGlobalShortcuts() {
  // Ctrl + Alt + J: Get text from clipboard, correct it, and paste corrected text back to clipboard
  globalShortcut.register('Control+Alt+J', async () => {
    if (mainWindow) {
      try {
        const clipboardText = clipboard.readText();
        if (!clipboardText || !clipboardText.trim()) {
          showNotification('No text in clipboard', 'Please copy some text to clipboard first.');
          return;
        }

        // Correct the grammar
        const correctedText = await correctGrammar(clipboardText);

        // Copy corrected text to clipboard
        clipboard.writeText(correctedText);

        // Show completion notification
        showNotification('Processing Complete', 'Corrected text has been copied to clipboard.');
      } catch (error) {
        console.error('Error in global shortcut:', error);
        showNotification('Error', 'Failed to correct grammar: ' + error.message);
      }
    }
  });
}

// Create tray icon
function createTray() {
  // Try to load icon from file, otherwise use empty icon
  const iconPath = path.join(__dirname, '../../assets/icon.png');
  let trayIcon = nativeImage.createFromPath(iconPath);
  
  if (trayIcon.isEmpty()) {
    // Use empty icon if file not found
    trayIcon = nativeImage.createEmpty();
  }

  tray = new Tray(trayIcon.resize({ width: 16, height: 16 }));

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      }
    },
    {
      label: 'Hide',
      click: () => {
        mainWindow.hide();
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('Polished');
  tray.setContextMenu(contextMenu);

  // Show window on tray icon click
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// Show Windows notification
function showNotification(title, body) {
  if (Notification.isSupported()) {
    new Notification({
      title: title,
      body: body,
      silent: false
    }).show();
  }
}

// Handle IPC message from renderer to correct grammar
ipcMain.on('correct-grammar', async (event, text) => {
  try {
    const correctedText = await correctGrammar(text);
    event.reply('grammar-corrected', correctedText);
  } catch (error) {
    console.error('Grammar correction error:', error);
    event.reply('grammar-error', error.message || 'Failed to correct grammar');
  }
});

// Handle IPC message from renderer to copy text to clipboard
ipcMain.on('copy-to-clipboard', (event, text) => {
  if (text && text.trim()) {
    clipboard.writeText(text.trim());
  }
});

// Handle IPC messages for settings
ipcMain.on('get-settings', (event) => {
  const settings = loadSettings();
  event.reply('settings-loaded', settings);
});

ipcMain.on('save-settings', (event, settings) => {
  const success = saveSettings(settings);
  event.reply('settings-saved', success);
});

ipcMain.on('get-default-prompt', (event) => {
  event.reply('default-prompt', DEFAULT_SETTINGS.systemPrompt);
});

app.whenReady().then(() => {
  // Request notification permission
  if (process.platform === 'win32' || process.platform === 'linux') {
    app.setAppUserModelId('com.polished.app');
  }

  createWindow();
  createTray();
  registerGlobalShortcuts();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
});

// Unregister all shortcuts when app quits
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  // Don't quit on Windows/Linux - keep running in tray
  // Only quit on macOS if all windows are closed
  if (process.platform === 'darwin') {
    app.quit();
  }
});

