const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("tsosDesktop", {
  isDesktop: true,
  platform: process.platform,
});
