import { contextBridge } from 'electron';

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // Add any APIs you want to expose to the renderer process here
  // Example:
  // send: (channel: string, data: any) => {
  //   ipcRenderer.send(channel, data);
  // }
});
