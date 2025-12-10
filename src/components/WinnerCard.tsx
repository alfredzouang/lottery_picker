import React, { useState } from 'react';
import type { Participant } from '../types';

interface WinnerCardProps {
    participant: Participant;
    index: number;
    totalWinners: number;
    onRepick?: () => void;
}

export const WinnerCard: React.FC<WinnerCardProps> = ({ participant, onRepick }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            className="relative group flex flex-col items-center p-4 transition-transform duration-500 hover:scale-105"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Avatar */}
            <div className="relative mb-4">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-bcg-green shadow-lg relative z-10 bg-gray-200">
                    {participant.avatar ? (
                        <img
                            src={participant.avatar}
                            alt={participant.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-bcg-green text-white text-4xl font-bold">
                            {participant.name.charAt(0)}
                        </div>
                    )}
                </div>

                {/* Re-pick Overlay Button */}
                {onRepick && isHovered && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onRepick();
                        }}
                        className="absolute inset-0 z-20 flex items-center justify-center bg-black/50 rounded-full backdrop-blur-sm animate-fade-in cursor-pointer group/btn"
                        title="Re-pick this winner"
                    >
                        <div className="bg-white text-bcg-dark p-3 rounded-full shadow-lg transform transition-transform group-hover/btn:scale-110">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </div>
                    </button>
                )}
            </div>

            {/* Name */}
            <h3 className="text-xl md:text-2xl font-bold text-bcg-dark text-center mb-1 leading-tight">
                {participant.name}
            </h3>
            {/* Business Title (Department) */}
            <p className="text-sm md:text-base text-gray-600 text-center font-medium italic break-words w-full px-2">
                {participant.department || '\u00A0'}
            </p>
        </div >
    );
};

export default WinnerCard;
