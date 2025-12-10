import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    getParticipants: () => ipcRenderer.invoke('getParticipants'),
    addParticipant: (participant: any) => ipcRenderer.invoke('addParticipant', participant),
    updateParticipant: (participant: any) => ipcRenderer.invoke('updateParticipant', participant),
    deleteParticipant: (id: number) => ipcRenderer.invoke('deleteParticipant', id),
    clearParticipants: () => ipcRenderer.invoke('clearParticipants'),
    importParticipants: (filePath: string) => ipcRenderer.invoke('importParticipants', filePath),
});
