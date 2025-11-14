const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Store operations
  store: {
    get: (key) => ipcRenderer.invoke('store-get', key),
    set: (key, value) => ipcRenderer.invoke('store-set', key, value),
    delete: (key) => ipcRenderer.invoke('store-delete', key)
  },

  // Workspace operations
  workspace: {
    save: (workspace) => ipcRenderer.invoke('save-workspace', workspace),
    getAll: () => ipcRenderer.invoke('get-workspaces'),
    delete: (workspaceId) => ipcRenderer.invoke('delete-workspace', workspaceId)
  },

  // File operations
  file: {
    saveScreenshot: (dataURL, filename) => ipcRenderer.invoke('save-screenshot', dataURL, filename)
  },

  // System operations
  system: {
    openExternal: (url) => ipcRenderer.invoke('open-external', url)
  },

  // Menu actions listener
  onMenuAction: (callback) => {
    ipcRenderer.on('menu-action', (event, action) => callback(action));
  },

  // Remove menu action listener
  removeMenuActionListener: () => {
    ipcRenderer.removeAllListeners('menu-action');
  }
});