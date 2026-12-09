const { app, BrowserWindow, Menu, shell, ipcMain, dialog } = require("electron");
const path = require("node:path");
const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pdf": "application/pdf",
  ".gz": "application/gzip",
  ".traineddata": "application/octet-stream",
};

const distDir = path.join(app.getAppPath(), "dist");

function createServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const url = new URL(req.url || "/", "http://127.0.0.1");
        let rel = decodeURIComponent(url.pathname);
        if (rel.endsWith("/")) rel += "index.html";
        const file = path.normalize(path.join(distDir, rel));
        if (!file.startsWith(distDir)) {
          res.writeHead(403).end("Forbidden");
          return;
        }
        const body = await fsp.readFile(file);
        res.writeHead(200, {
          "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
          "Cache-Control": "no-cache",
        });
        res.end(body);
      } catch {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
      }
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

let server;
let mainWindow = null;
let pendingFile = null;

/** The image Windows passed via "Open with", double-click or the command line. */
function fileFromArgv(argv) {
  const args = argv.slice(app.isPackaged ? 1 : 2);
  for (const arg of args) {
    if (!arg || arg.startsWith("-")) continue;
    try {
      if (fs.statSync(arg).isFile()) return path.resolve(arg);
    } catch {
      /* not a path */
    }
  }
  return null;
}

async function createWindow(origin) {
  const icon = path.join(app.getAppPath(), "dist", "favicon-192.png");
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: "#f3f3f3",
    title: "Classic Paint Web",
    icon: fs.existsSync(icon) ? icon : undefined,
    autoHideMenuBar: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http")) shell.openExternal(url);
    return { action: "deny" };
  });

  await win.loadURL(new URL("app.html", origin).href);
  return win;
}

function buildMenu() {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: "File",
        submenu: [
          {
            label: "Open…",
            accelerator: "CmdOrCtrl+O",
            click: () => mainWindow?.webContents.send("desktop:choose-file"),
          },
          { role: "reload" },
          { type: "separator" },
          { role: "quit" },
        ],
      },
      {
        label: "View",
        submenu: [
          { role: "resetZoom" },
          { role: "zoomIn" },
          { role: "zoomOut" },
          { type: "separator" },
          { role: "toggleDevTools" },
          { role: "togglefullscreen" },
        ],
      },
    ]),
  );
}

ipcMain.handle("desktop:take-file", () => {
  const file = pendingFile;
  pendingFile = null;
  return file;
});

ipcMain.handle("desktop:read-file", async (_event, filePath) => {
  if (typeof filePath !== "string") throw new Error("No file path");
  const resolved = path.resolve(filePath);
  const data = await fsp.readFile(resolved);
  return { name: path.basename(resolved), data };
});

ipcMain.handle("desktop:save-file", async (_event, { name, data }) => {
  if (typeof name !== "string" || !(data instanceof Uint8Array)) {
    throw new Error("Invalid file data");
  }
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    defaultPath: path.basename(name),
    filters: [{ name: "Supported files", extensions: ["png", "jpg", "jpeg", "bmp", "gif", "tiff", "webp", "pdf"] }],
  });
  if (canceled || !filePath) return { canceled: true };
  await fsp.writeFile(filePath, data);
  return { canceled: false, filePath };
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  pendingFile = fileFromArgv(process.argv);

  app.on("second-instance", (_event, argv) => {
    const file = fileFromArgv(argv);
    if (file && mainWindow) mainWindow.webContents.send("desktop:open-file", file);
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    server = await createServer();
    const { port } = server.address();
    buildMenu();
    mainWindow = await createWindow(`http://127.0.0.1:${port}/`);
    app.on("activate", async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = await createWindow(`http://127.0.0.1:${port}/`);
      }
    });
  });

  app.on("window-all-closed", () => {
    server?.close();
    if (process.platform !== "darwin") app.quit();
  });
}
