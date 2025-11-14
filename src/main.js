const { app, BrowserWindow, Menu, ipcMain, dialog, shell, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
const Store = require('electron-store');

// Initialize electron store for data persistence
const store = new Store();

class VerifiOneHub {
  constructor() {
    this.mainWindow = null;
    this.isDev = process.argv.includes('--dev');
    
    // Configure auto-updater
    this.setupAutoUpdater();
    
    // Initialize app
    this.init();
  }

  setupAutoUpdater() {
    // Configure auto-updater
    autoUpdater.checkForUpdatesAndNotify();
    
    // Auto-updater event handlers
    autoUpdater.on('checking-for-update', () => {
      console.log('Checking for update...');
    });

    autoUpdater.on('update-available', (info) => {
      console.log('Update available:', info);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update-available', info);
      }
    });

    autoUpdater.on('update-not-available', (info) => {
      console.log('Update not available:', info);
    });

    autoUpdater.on('error', (err) => {
      console.log('Error in auto-updater:', err);
    });

    autoUpdater.on('download-progress', (progressObj) => {
      let log_message = `Download speed: ${progressObj.bytesPerSecond}`;
      log_message += ` - Downloaded ${progressObj.percent}%`;
      log_message += ` (${progressObj.transferred}/${progressObj.total})`;
      console.log(log_message);
      
      if (this.mainWindow) {
        this.mainWindow.webContents.send('download-progress', progressObj);
      }
    });

    autoUpdater.on('update-downloaded', (info) => {
      console.log('Update downloaded:', info);
      if (this.mainWindow) {
        this.mainWindow.webContents.send('update-downloaded', info);
      }
      
      // Show notification
      new Notification({
        title: 'Update Ready',
        body: 'Verifi OneHub will restart to apply the update.',
        silent: false
      }).show();
      
      // Auto-install after 5 seconds
      setTimeout(() => {
        autoUpdater.quitAndInstall();
      }, 5000);
    });
  }

  init() {
    // App event listeners
    app.whenReady().then(() => {
      this.createMainWindow();
      this.setupMenu();
      this.setupIpcHandlers();
      
      // Check for updates after app is ready (only in production)
      if (!this.isDev) {
        setTimeout(() => {
          autoUpdater.checkForUpdatesAndNotify();
        }, 3000);
      }
    });

    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createMainWindow();
      }
    });
  }

  createMainWindow() {
    // Create the browser window with glassmorphic styling support
    this.mainWindow = new BrowserWindow({
      width: 1400,
      height: 900,
      minWidth: 1000,
      minHeight: 700,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        enableRemoteModule: false,
        webviewTag: true,
        preload: path.join(__dirname, 'preload.js')
      },
      titleBarStyle: 'hidden',
      titleBarOverlay: {
        color: 'rgba(15, 15, 15, 0.9)',
        symbolColor: '#ffffff',
        height: 40
      },
      backgroundColor: '#0a0a0a',
      show: false,
      frame: false,
      vibrancy: 'ultra-dark', // macOS
      transparent: true
    });

    // Load the app
    this.mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

    // Show window when ready
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow.show();
      
      if (this.isDev) {
        this.mainWindow.webContents.openDevTools();
      }
    });

    // Handle window closed
    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });
  }

  setupMenu() {
    const template = [
      {
        label: 'File',
        submenu: [
          {
            label: 'New Workspace',
            accelerator: 'CmdOrCtrl+N',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'new-workspace');
            }
          },
          {
            label: 'Save Workspace',
            accelerator: 'CmdOrCtrl+S',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'save-workspace');
            }
          },
          { type: 'separator' },
          {
            label: 'Settings',
            accelerator: 'CmdOrCtrl+,',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'open-settings');
            }
          },
          { type: 'separator' },
          {
            label: 'Quit',
            accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
            click: () => {
              app.quit();
            }
          }
        ]
      },
      {
        label: 'View',
        submenu: [
          {
            label: 'Reload',
            accelerator: 'CmdOrCtrl+R',
            click: () => {
              this.mainWindow.reload();
            }
          },
          {
            label: 'Force Reload',
            accelerator: 'CmdOrCtrl+Shift+R',
            click: () => {
              this.mainWindow.webContents.reloadIgnoringCache();
            }
          },
          {
            label: 'Toggle Developer Tools',
            accelerator: process.platform === 'darwin' ? 'Alt+Cmd+I' : 'Ctrl+Shift+I',
            click: () => {
              this.mainWindow.webContents.toggleDevTools();
            }
          },
          { type: 'separator' },
          {
            label: 'Toggle Fullscreen',
            accelerator: process.platform === 'darwin' ? 'Ctrl+Cmd+F' : 'F11',
            click: () => {
              this.mainWindow.setFullScreen(!this.mainWindow.isFullScreen());
            }
          }
        ]
      },
      {
        label: 'Workspace',
        submenu: [
          {
            label: 'Add Website',
            accelerator: 'CmdOrCtrl+Plus',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'add-website');
            }
          },
          {
            label: 'Split View',
            accelerator: 'CmdOrCtrl+D',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'split-view');
            }
          },
          {
            label: 'Take Screenshot',
            accelerator: 'CmdOrCtrl+Shift+S',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'screenshot');
            }
          },
          {
            label: 'Open Notes',
            accelerator: 'CmdOrCtrl+Shift+N',
            click: () => {
              this.mainWindow.webContents.send('menu-action', 'open-notes');
            }
          }
        ]
      }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  setupIpcHandlers() {
    // Handle data storage operations
    ipcMain.handle('store-get', (event, key) => {
      return store.get(key);
    });

    ipcMain.handle('store-set', (event, key, value) => {
      store.set(key, value);
      return true;
    });

    ipcMain.handle('store-delete', (event, key) => {
      store.delete(key);
      return true;
    });

    // Handle workspace operations
    ipcMain.handle('save-workspace', async (event, workspace) => {
      const workspaces = store.get('workspaces', []);
      const existingIndex = workspaces.findIndex(w => w.id === workspace.id);
      
      if (existingIndex >= 0) {
        workspaces[existingIndex] = workspace;
      } else {
        workspaces.push(workspace);
      }
      
      store.set('workspaces', workspaces);
      return workspace;
    });

    ipcMain.handle('get-workspaces', () => {
      return store.get('workspaces', []);
    });

    ipcMain.handle('delete-workspace', async (event, workspaceId) => {
      const workspaces = store.get('workspaces', []);
      const filtered = workspaces.filter(w => w.id !== workspaceId);
      store.set('workspaces', filtered);
      return true;
    });

    // Handle file operations
    ipcMain.handle('save-screenshot', async (event, dataURL, filename) => {
      try {
        const { filePath } = await dialog.showSaveDialog(this.mainWindow, {
          defaultPath: filename || 'screenshot.png',
          filters: [
            { name: 'PNG Images', extensions: ['png'] },
            { name: 'All Files', extensions: ['*'] }
          ]
        });

        if (filePath) {
          const fs = require('fs');
          const base64Data = dataURL.replace(/^data:image\/png;base64,/, '');
          fs.writeFileSync(filePath, base64Data, 'base64');
          return { success: true, path: filePath };
        }
        
        return { success: false, cancelled: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });

    // Handle external links
    ipcMain.handle('open-external', async (event, url) => {
      shell.openExternal(url);
    });

    // Handle update operations
    ipcMain.handle('check-for-updates', async () => {
      if (!this.isDev) {
        return autoUpdater.checkForUpdatesAndNotify();
      }
      return { updateInfo: null, cancelled: false };
    });

    ipcMain.handle('install-update', async () => {
      autoUpdater.quitAndInstall();
    });

    ipcMain.handle('get-app-version', () => {
      return app.getVersion();
    });
  }
}

// Initialize the app
new VerifiOneHub();