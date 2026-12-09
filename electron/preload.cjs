const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("paintDesktop", {
  /** Path handed to the app by Windows (double-click / Open with), consumed once. */
  takeInitialFile: () => ipcRenderer.invoke("desktop:take-file"),
  /** Read a local file the OS asked us to open. */
  readFile: (filePath) => ipcRenderer.invoke("desktop:read-file", filePath),
  /** Save a rendered document through the native file picker. */
  saveFile: (name, data) => ipcRenderer.invoke("desktop:save-file", { name, data }),
  /** Another image opened while the app is already running. */
  onOpenFile: (callback) => {
    ipcRenderer.on("desktop:open-file", (_event, filePath) => callback(filePath));
  },
  /** File → Open… from the native menu. */
  onChooseFile: (callback) => {
    ipcRenderer.on("desktop:choose-file", () => callback());
  },
});
