import React from 'react';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    drawCount: number;
    setDrawCount: (count: number) => void;
    groupCount: number;
    setGroupCount: (count: number) => void;
    onDraw: () => void;
    onReset: () => void;
    totalParticipants: number;
    remainingParticipants: number;
}

const Sidebar: React.FC<SidebarProps> = ({
    isOpen,
    setIsOpen,
    drawCount,
    setDrawCount,
    groupCount,
    setGroupCount,
    onDraw,
    onReset,
    totalParticipants,
    remainingParticipants,
}) => {
    return (
        <div
            className={`fixed top-0 right-0 h-full bg-white shadow-2xl transition-transform duration-300 z-50 ${isOpen ? 'translate-x-0' : 'translate-x-full'
                }`}
            style={{ width: '320px' }}
        >
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`absolute top-4 -left-12 bg-white p-2 rounded-l-lg shadow-md hover:bg-gray-50 text-gray-600 ${!isOpen ? 'hidden' : ''}`}
            >
                {isOpen ? 'Close' : 'Settings'}
            </button>

            <div className="p-6 h-full flex flex-col">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Settings</h2>

                <div className="space-y-6 flex-1">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            People per Group
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={drawCount}
                            onChange={(e) => setDrawCount(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-bcg-green focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Number of Groups
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="5"
                            value={groupCount}
                            onChange={(e) => setGroupCount(Math.min(5, Math.max(1, parseInt(e.target.value) || 1)))}
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-bcg-green focus:outline-none"
                        />
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Total Participants: <span className="font-bold">{totalParticipants}</span></p>
                        <p className="text-sm text-gray-600">Remaining: <span className="font-bold text-bcg-green">{remainingParticipants}</span></p>
                    </div>
                </div>

                <div className="space-y-4 mt-auto">
                    <button
                        onClick={onDraw}
                        disabled={remainingParticipants === 0}
                        className="w-full bg-bcg-green hover:bg-[#156943] text-white py-3 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Start Draw
                    </button>

                    <button
                        onClick={onReset}
                        className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                    >
                        Reset Winners
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
