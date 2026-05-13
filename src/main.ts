// @ts-nocheck
const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, screen } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;

const createWindow = () => {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
  
  mainWindow = new BrowserWindow({
    width: 420,
    height: 540,
    x: screenWidth - 440,
    y: screenHeight - 560,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: false,
    focusable: true,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  console.log('[GameSound FX] 窗口已创建，全屏悬浮功能已启用');
};

const createTray = () => {
  try {
    const iconPath = path.join(__dirname, '../public/icon.png');
    tray = new Tray(iconPath);
  } catch (err) {
    console.log('[GameSound FX] 托盘图标未找到，跳过托盘创建');
    return;
  }
  
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示窗口', click: () => mainWindow?.show() },
    { label: '隐藏窗口', click: () => mainWindow?.hide() },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() },
  ]);
  tray.setContextMenu(contextMenu);
  tray.setToolTip('GameSound FX - 游戏音效助手');
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow?.show();
    }
  });
};

app.whenReady().then(() => {
  createWindow();
  
  try {
    createTray();
  } catch (err) {
    console.log('[GameSound FX] 托盘创建失败:', err);
  }

  globalShortcut.register('Ctrl+Shift+`', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
      console.log('[GameSound FX] 窗口已隐藏');
    } else {
      mainWindow?.show();
      mainWindow?.focus();
      console.log('[GameSound FX] 窗口已显示');
    }
  });

  ipcMain.on('minimize-window', () => {
    mainWindow?.hide();
  });

  ipcMain.on('close-window', () => {
    app.quit();
  });

  ipcMain.on('register-shortcut', (event, shortcut, soundId) => {
    try {
      globalShortcut.register(shortcut, () => {
        event.sender.send('shortcut-triggered', soundId);
      });
      console.log(`[GameSound FX] 快捷键已注册: ${shortcut}`);
    } catch (err) {
      console.log(`[GameSound FX] 快捷键注册失败: ${shortcut}`, err);
    }
  });

  ipcMain.on('unregister-shortcut', (_event, shortcut) => {
    try {
      globalShortcut.unregister(shortcut);
      console.log(`[GameSound FX] 快捷键已注销: ${shortcut}`);
    } catch (err) {
      console.log(`[GameSound FX] 快捷键注销失败: ${shortcut}`, err);
    }
  });

  console.log('[GameSound FX] 应用已启动 - 支持全屏游戏悬浮使用');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
