const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  /**
   * Opens a file dialog to select a CSV file.
   * Returns the selected file path or null if cancelled.
   */
  selectCsv: async () => {
    return await ipcRenderer.invoke('select-csv');
  },

  /**
   * Opens a file dialog, reads the CSV, parses it to JSON, and assigns it
   * to the corresponding main-process global variable (data1/data2/data3).
   *
   * Returns { filePath, data } or null if cancelled.
   */
  selectAndLoadCsv: async (slot) => {
    return await ipcRenderer.invoke('select-and-load-csv', slot);
  },

  /**
   * Triggers processing of data1, data2, and data3 on the main process.
   * Returns { filePath } for the generated CSV.
   */
  processData: async () => {
    return await ipcRenderer.invoke('process-data');
  }
});

