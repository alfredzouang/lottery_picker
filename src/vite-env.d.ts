/// <reference types="vite/client" />

import { Participant, ImportResult } from './types';

interface ElectronAPI {
    getParticipants: () => Promise<Participant[]>;
    addParticipant: (participant: Omit<Participant, 'id'>) => Promise<void>;
    updateParticipant: (participant: Participant) => Promise<void>;
    deleteParticipant: (id: number) => Promise<void>;
    clearParticipants: () => Promise<void>;
    importParticipants: (filePath: string) => Promise<ImportResult>;
}

declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}
