import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Participant } from '../types';
import { api } from '../services/api';

const Management: React.FC = () => {
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newParticipant, setNewParticipant] = useState({ name: '', department: '', email: '', avatar: '' });
    const [editingId, setEditingId] = useState<number | null>(null);
    const navigate = useNavigate();

    const loadParticipants = async () => {
        try {
            const data = await api.getParticipants();
            setParticipants(data);
        } catch (error) {
            console.error('Failed to load participants:', error);
        }
    };

    useEffect(() => {
        loadParticipants();
    }, []);

    const handleImport = async () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx, .xls, .csv';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                try {
                    // Pass the File object directly to the API service
                    // It handles switching between Electron (path) and Web (upload) logic internally if needed,
                    // but for Web mode we need the File object.
                    const result = await api.importParticipants(file);

                    if (result.success) {
                        alert(`Successfully imported ${result.count} participants`);
                        loadParticipants();
                    } else {
                        alert(`Import failed: ${result.message}`);
                    }
                } catch (error: any) {
                    alert(`Import error: ${error.message}`);
                }
            }
        };
        input.click();
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this participant?')) {
            await api.deleteParticipant(id);
            loadParticipants();
        }
    };

    const handleClear = async () => {
        if (confirm('Are you sure you want to delete ALL participants? This cannot be undone.')) {
            await api.clearParticipants();
            loadParticipants();
        }
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewParticipant(prev => ({ ...prev, avatar: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = (participant: Participant) => {
        setNewParticipant({
            name: participant.name,
            department: participant.department || '',
            email: participant.email || '',
            avatar: participant.avatar || ''
        });
        setEditingId(participant.id);
        setIsModalOpen(true);
    };

    const handleAddOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newParticipant.name) return;

        if (editingId) {
            await api.updateParticipant({ ...newParticipant, id: editingId });
        } else {
            await api.addParticipant(newParticipant);
        }

        setNewParticipant({ name: '', department: '', email: '', avatar: '' });
        setEditingId(null);
        setIsModalOpen(false);
        loadParticipants();
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="w-full max-w-[95%] mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    <h1 className="text-4xl font-bold text-bcg-dark tracking-tight">
                        Participant <span className="text-bcg-green">Management</span>
                    </h1>
                    <button
                        onClick={() => navigate('/lottery')}
                        className="bg-white border-2 border-bcg-green text-bcg-green hover:bg-green-50 px-6 py-3 rounded-full shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 font-semibold"
                    >
                        Go to Lottery &rarr;
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
                    <div className="flex flex-wrap gap-4 mb-8">
                        <button
                            onClick={handleImport}
                            className="bg-white border-2 border-bcg-green text-bcg-green hover:bg-green-50 px-6 py-2 rounded-lg transition font-medium flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                            Import Excel
                        </button>
                        <button
                            onClick={() => {
                                setNewParticipant({ name: '', department: '', email: '', avatar: '' });
                                setEditingId(null);
                                setIsModalOpen(true);
                            }}
                            className="bg-white border-2 border-bcg-green text-bcg-green hover:bg-green-50 px-6 py-2 rounded-lg transition font-medium flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            Add Participant
                        </button>
                        <button
                            onClick={handleClear}
                            className="bg-red-50 text-red-600 hover:bg-red-100 px-6 py-2 rounded-lg transition font-medium ml-auto"
                        >
                            Clear All
                        </button>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50/50 border-b border-gray-100">
                                        <th className="p-4 font-semibold text-gray-500 uppercase text-xs tracking-wider">ID</th>
                                        <th className="p-4 font-semibold text-gray-500 uppercase text-xs tracking-wider">Avatar</th>
                                        <th className="p-4 font-semibold text-gray-500 uppercase text-xs tracking-wider">Name</th>
                                        <th className="p-4 font-semibold text-gray-500 uppercase text-xs tracking-wider">Business Title</th>
                                        <th className="p-4 font-semibold text-gray-500 uppercase text-xs tracking-wider">Email</th>
                                        <th className="p-4 font-semibold text-gray-500 uppercase text-xs tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {participants.map((p) => (
                                        <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="p-4 text-gray-400 font-mono text-sm">#{p.id}</td>
                                            <td className="p-4">
                                                {p.avatar ? (
                                                    <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-sm" />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-bcg-green to-bcg-light flex items-center justify-center text-white font-bold shadow-sm">
                                                        {p.name[0]}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-4 font-semibold text-gray-800">{p.name}</td>
                                            <td className="p-4 text-gray-600">
                                                <span className="px-3 py-1 rounded-full bg-gray-100 text-xs font-medium text-gray-600">
                                                    {p.department || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-500 text-sm">{p.email || '-'}</td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={() => handleEdit(p)}
                                                    className="text-gray-400 hover:text-bcg-green transition p-2 hover:bg-green-50 rounded-full mr-2"
                                                    title="Edit"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(p.id)}
                                                    className="text-gray-400 hover:text-red-500 transition p-2 hover:bg-red-50 rounded-full"
                                                    title="Delete"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {participants.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="p-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-gray-400">
                                                    <svg className="w-16 h-16 mb-4 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                                    <p className="text-lg font-medium text-gray-500">No participants yet</p>
                                                    <p className="text-sm">Import an Excel file to get started</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {isModalOpen && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all scale-100">
                            <h2 className="text-2xl font-bold mb-6 text-bcg-dark">{editingId ? 'Edit Participant' : 'Add Participant'}</h2>
                            <form onSubmit={handleAddOrUpdate}>
                                <div className="mb-4">
                                    <label className="block text-gray-700 font-medium mb-2">Name</label>
                                    <input
                                        type="text"
                                        value={newParticipant.name}
                                        onChange={(e) => setNewParticipant({ ...newParticipant, name: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-bcg-green focus:border-transparent transition"
                                        required
                                        placeholder="Enter name"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-gray-700 font-medium mb-2">Business Title</label>
                                    <input
                                        type="text"
                                        value={newParticipant.department}
                                        onChange={(e) => setNewParticipant({ ...newParticipant, department: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-bcg-green focus:border-transparent transition"
                                        placeholder="Enter business title (optional)"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-gray-700 font-medium mb-2">Email</label>
                                    <input
                                        type="email"
                                        value={newParticipant.email}
                                        onChange={(e) => setNewParticipant({ ...newParticipant, email: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-bcg-green focus:border-transparent transition"
                                        placeholder="Enter email (optional)"
                                    />
                                </div>
                                <div className="mb-8">
                                    <label className="block text-gray-700 font-medium mb-2">Avatar (Image or Base64)</label>
                                    <div className="flex flex-col gap-3">
                                        <div className="flex items-center gap-4">
                                            {newParticipant.avatar && (
                                                <img src={newParticipant.avatar} alt="Preview" className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0" />
                                            )}
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleAvatarChange}
                                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-bcg-green hover:file:bg-green-100"
                                            />
                                        </div>
                                        <div className="text-center text-gray-400 text-sm font-medium">- OR -</div>
                                        <input
                                            type="text"
                                            value={newParticipant.avatar}
                                            onChange={(e) => setNewParticipant({ ...newParticipant, avatar: e.target.value })}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bcg-green focus:border-transparent transition"
                                            placeholder="Paste base64 string or image URL here..."
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => { setIsModalOpen(false); setEditingId(null); setNewParticipant({ name: '', department: '', email: '', avatar: '' }); }}
                                        className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-white border-2 border-bcg-green text-bcg-green rounded-lg hover:bg-green-50 font-medium shadow-lg hover:shadow-xl transition"
                                    >
                                        {editingId ? 'Save Changes' : 'Add Participant'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Management;
