// ============================================================
// preload.js - the SAFE BRIDGE between the page and main.js
// It runs before the page loads and exposes ONLY two functions.
// ============================================================

const { contextBridge, ipcRenderer } = require('electron');

// The page will be able to use window.expenseAPI.loadTransactions()
// and window.expenseAPI.saveTransactions(list) - nothing else.
contextBridge.exposeInMainWorld('expenseAPI', {
  loadTransactions: function () {
    return ipcRenderer.invoke('transactions:load');
  },

  saveTransactions: function (transactions) {
    return ipcRenderer.invoke('transactions:save', transactions);
  }
});
