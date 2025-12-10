import React, { useEffect, useState, useRef } from 'react';
import type { Participant } from '../types';
import Sidebar from '../components/Sidebar';
import WinnerCard from '../components/WinnerCard';
import { api } from '../services/api';

const Lottery: React.FC = () => {

    const [participants, setParticipants] = useState<Participant[]>([]);
    const [winners, setWinners] = useState<Participant[]>([]);
    const [currentBatch, setCurrentBatch] = useState<Participant[]>([]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [drawCount, setDrawCount] = useState(1);
    const [groupCount, setGroupCount] = useState(1);

    const [isDrawing, setIsDrawing] = useState(false);

    const [drawConfig, setDrawConfig] = useState({ drawCount: 1, groupCount: 1 });

    // For animation
    const [displayCandidates, setDisplayCandidates] = useState<Participant[]>([]);
    const animationRef = useRef<number | null>(null);

    useEffect(() => {
        loadParticipants();
        // Auto-hide sidebar on mount
        setIsSidebarOpen(false);
    }, []);

    const loadParticipants = async () => {
        const data = await api.getParticipants();
        setParticipants(data);
    };

    const availableParticipants = participants.filter(
        p => !winners.some(w => w.id === p.id)
    );

    const handleDraw = () => {
        const totalToDraw = drawCount * groupCount;
        console.log('handleDraw called', { totalToDraw, available: availableParticipants.length, drawCount, groupCount });
        if (availableParticipants.length < totalToDraw) {
            alert('Not enough participants remaining!');
            return;
        }

        setDrawConfig({ drawCount, groupCount }); // Snapshot settings for rendering
        setIsDrawing(true);
        setIsSidebarOpen(false); // Auto hide

        // Animation logic
        let duration = 3000; // 3 seconds
        const startTime = Date.now();

        const animate = () => {
            const now = Date.now();
            if (now - startTime < duration) {
                // Show random candidates
                const randoms = [];
                for (let i = 0; i < totalToDraw; i++) {
                    const randomIndex = Math.floor(Math.random() * availableParticipants.length);
                    randoms.push(availableParticipants[randomIndex]);
                }
                setDisplayCandidates(randoms);
                animationRef.current = requestAnimationFrame(animate);
            } else {
                // Finalize
                finalizeDraw(totalToDraw);
            }
        };

        animate();
    };

    const finalizeDraw = (count: number) => {
        if (animationRef.current) cancelAnimationFrame(animationRef.current);

        // Select actual winners
        const shuffled = [...availableParticipants].sort(() => 0.5 - Math.random());
        const newWinners = shuffled.slice(0, count);

        setWinners(prev => [...prev, ...newWinners]);
        setCurrentBatch(newWinners);
        setDisplayCandidates(newWinners);
        setIsDrawing(false);
    };

    const handleReset = () => {
        if (confirm('Reset all winners?')) {
            setWinners([]);
            setCurrentBatch([]);
            setDisplayCandidates([]);
        }
    };

    // Adaptive Layout Logic
    const getLayoutRows = (count: number) => {
        if (count <= 0) return [];

        // Strategy: Try to create a balanced grid
        // Max columns per row based on screen width (approximate logic here, or just hard caps)
        const maxCols = 5;

        // If small count, just return it
        if (count <= maxCols) return [count];

        // Calculate number of rows needed
        const numRows = Math.ceil(count / maxCols);
        const rows = [];
        let remaining = count;

        // Distribute evenly
        const basePerRow = Math.floor(count / numRows);
        const extra = count % numRows;

        for (let i = 0; i < numRows; i++) {
            // Distribute extra items to the first few rows
            const countInRow = basePerRow + (i < extra ? 1 : 0);
            rows.push(countInRow);
            remaining -= countInRow;
        }

        return rows;
    };

    // Auto-scale logic with constraints
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    useEffect(() => {
        const handleResize = () => {
            if (containerRef.current && contentRef.current) {
                const container = containerRef.current;
                const content = contentRef.current;

                // Reset scale to 1 to get natural dimensions
                content.style.transform = 'scale(1)';

                const containerWidth = container.clientWidth;
                const containerHeight = container.clientHeight;
                const contentWidth = content.scrollWidth;
                const contentHeight = content.scrollHeight;

                // Add some padding/margin safety
                const paddingX = 40;
                const paddingY = 100; // More vertical padding for header/footer

                const scaleX = (containerWidth - paddingX) / contentWidth;
                const scaleY = (containerHeight - paddingY) / contentHeight;

                // Calculate scale with min/max constraints
                let newScale = Math.min(scaleX, scaleY);

                // Constrain scale to prevent too small or too large
                newScale = Math.max(0.6, Math.min(1.2, newScale));

                setScale(newScale);
            }
        };

        // Debounce slightly
        const timeout = setTimeout(handleResize, 50);
        window.addEventListener('resize', handleResize);

        return () => {
            clearTimeout(timeout);
            window.removeEventListener('resize', handleResize);
        };
    }, [currentBatch, isDrawing, displayCandidates, drawConfig]);

    // Trigger resize when content changes
    useEffect(() => {
        // Small delay to allow DOM to render
        const timer = setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 50);
        return () => clearTimeout(timer);
    }, [currentBatch, isDrawing, displayCandidates]);

    const renderWinners = () => {
        const items = isDrawing ? displayCandidates : currentBatch;
        if (items.length === 0) return null;

        // Use snapshot config if available, otherwise fallback to current state (shouldn't happen during draw)
        const config = isDrawing || currentBatch.length > 0 ? drawConfig : { drawCount, groupCount };

        // Split items into groups
        const groups = [];
        for (let i = 0; i < items.length; i += config.drawCount) {
            groups.push(items.slice(i, i + config.drawCount));
        }

        return (
            <div
                ref={contentRef}
                className="flex flex-col gap-12 items-center w-full max-w-[95%] mx-auto origin-center transition-transform duration-300 ease-out"
                style={{ transform: `scale(${scale})` }}
            >
                {groups.map((groupItems, groupIndex) => {
                    const rows = getLayoutRows(groupItems.length);
                    let currentIndex = 0;

                    return (
                        <div key={groupIndex} className="w-full flex flex-col items-center animate-fade-in">
                            {groups.length > 1 && (
                                <div className="flex items-center gap-4 mb-8 w-full max-w-4xl">
                                    <div className="h-px bg-gray-200 flex-grow"></div>
                                    <span className="text-bcg-green font-bold text-xl uppercase tracking-widest bg-green-50 px-4 py-1 rounded-full border border-green-100">
                                        Group {groupIndex + 1}
                                    </span>
                                    <div className="h-px bg-gray-200 flex-grow"></div>
                                </div>
                            )}

                            <div className="flex flex-col gap-8 md:gap-10 items-center w-full">
                                {rows.map((countInRow, rowIndex) => {
                                    const rowItems = groupItems.slice(currentIndex, currentIndex + countInRow);
                                    currentIndex += countInRow;
                                    return (
                                        <div key={rowIndex} className="flex flex-wrap gap-4 md:gap-8 lg:gap-12 justify-center w-full">
                                            {rowItems.map((p, i) => (
                                                <div key={i} className="w-[180px] md:w-[220px] lg:w-[260px] aspect-[3/4]">
                                                    <WinnerCard
                                                        participant={p}
                                                        index={currentIndex + i}
                                                        totalWinners={winners.length}
                                                        onRepick={() => handleRepick(p)}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const handleRepick = (winnerToReplace: Participant) => {
        // Get all current winner IDs to exclude them from the pool
        const currentWinnerIds = new Set(winners.map(w => w.id));

        // Filter available participants (those who haven't won yet)
        const availableParticipants = participants.filter(p => !currentWinnerIds.has(p.id));

        if (availableParticipants.length === 0) {
            alert('No more participants available to pick from!');
            return;
        }

        // Pick a random new winner
        const randomIndex = Math.floor(Math.random() * availableParticipants.length);
        const newWinner = availableParticipants[randomIndex];

        // Replace the old winner with the new one
        setWinners(prevWinners => prevWinners.map(w => w.id === winnerToReplace.id ? newWinner : w));

        // Also update currentBatch if the winner is in it
        setCurrentBatch(prevBatch => prevBatch.map(w => w.id === winnerToReplace.id ? newWinner : w));
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-bcg-green/5 blur-3xl"></div>
                <div className="absolute top-[40%] -left-[10%] w-[50%] h-[50%] rounded-full bg-bcg-light/10 blur-3xl"></div>
            </div>

            <div className="container mx-auto px-4 py-4 flex-1 flex flex-col relative z-10 h-full overflow-hidden">
                {/* Header */}
                <div className="absolute top-4 left-4 z-50">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="bg-white/90 hover:bg-white text-gray-700 px-4 py-1.5 rounded-full shadow-sm border border-gray-200 transition flex items-center gap-2 text-sm font-medium backdrop-blur-sm"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        Draw
                    </button>
                </div>

                {/* Main Content Area */}
                <div ref={containerRef} className="flex-1 flex flex-col justify-center items-center min-h-0 w-full h-full overflow-hidden">
                    {isDrawing || currentBatch.length > 0 ? (
                        renderWinners()
                    ) : (
                        <div className="text-center animate-fade-in">
                            <h1 className="text-5xl md:text-6xl font-extrabold text-bcg-dark mb-4 tracking-tight">
                                <span className="text-bcg-green">BCG</span> Year End Gala Dinner
                            </h1>
                            <p className="text-gray-500 text-lg font-light">
                                Ready to draw winners. Click 'Draw' to start.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                drawCount={drawCount}
                setDrawCount={setDrawCount}
                groupCount={groupCount}
                setGroupCount={setGroupCount}
                onDraw={handleDraw}
                onReset={handleReset}
                totalParticipants={participants.length}
                remainingParticipants={availableParticipants.length}
            />
        </div>
    );
};

export default Lottery;
