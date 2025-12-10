import type { Participant, ImportResult } from '../types';

const API_URL = 'http://localhost:3000/api';

export const api = {
    getParticipants: async (): Promise<Participant[]> => {
        if (window.electronAPI) {
            return window.electronAPI.getParticipants();
        }
        const res = await fetch(`${API_URL}/participants`);
        return res.json();
    },

    addParticipant: async (participant: Omit<Participant, 'id'>): Promise<void> => {
        if (window.electronAPI) {
            return window.electronAPI.addParticipant(participant);
        }
        await fetch(`${API_URL}/participants`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(participant),
        });
    },

    updateParticipant: async (participant: Participant): Promise<void> => {
        if (window.electronAPI) {
            return window.electronAPI.updateParticipant(participant);
        }
        await fetch(`${API_URL}/participants/${participant.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(participant),
        });
    },

    deleteParticipant: async (id: number): Promise<void> => {
        if (window.electronAPI) {
            return window.electronAPI.deleteParticipant(id);
        }
        await fetch(`${API_URL}/participants/${id}`, { method: 'DELETE' });
    },

    clearParticipants: async (): Promise<void> => {
        if (window.electronAPI) {
            return window.electronAPI.clearParticipants();
        }
        await fetch(`${API_URL}/participants`, { method: 'DELETE' });
    },

    importParticipants: async (fileOrPath: File | string): Promise<ImportResult> => {
        if (window.electronAPI && typeof fileOrPath === 'string') {
            return window.electronAPI.importParticipants(fileOrPath);
        }

        // Web mode: Upload file
        if (fileOrPath instanceof File) {
            const formData = new FormData();
            formData.append('file', fileOrPath);

            const res = await fetch(`${API_URL}/import`, {
                method: 'POST',
                body: formData,
            });
            return res.json();
        }

        return { success: false, count: 0, message: 'Invalid input for import' };
    }
};
