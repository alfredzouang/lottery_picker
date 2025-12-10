"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    getParticipants: function () { return electron_1.ipcRenderer.invoke('getParticipants'); },
    addParticipant: function (participant) { return electron_1.ipcRenderer.invoke('addParticipant', participant); },
    deleteParticipant: function (id) { return electron_1.ipcRenderer.invoke('deleteParticipant', id); },
    clearParticipants: function () { return electron_1.ipcRenderer.invoke('clearParticipants'); },
    importParticipants: function (filePath) { return electron_1.ipcRenderer.invoke('importParticipants', filePath); },
});
