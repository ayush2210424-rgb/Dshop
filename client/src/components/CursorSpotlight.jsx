import { useEffect, useState } from 'react';

const CursorSpotlight = () => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isPointer, setIsPointer] = useState(false);

    useEffect(() => {
        const handleMouseMove = (e) => {
            setPosition({ x: e.clientX, y: e.clientY });

            // Check if hovering over clickable element
            const target = e.target;
            const isClickable = target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('button') || target.closest('a');
            setIsPointer(!!isClickable);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <div
            className="fixed pointer-events-none z-50 transition-opacity duration-300 mix-blend-difference"
            style={{
                left: 0,
                top: 0,
                transform: `translate(${position.x}px, ${position.y}px)`,
            }}
        >
            {/* Main Glow */}
            <div
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-[20px] bg-white transition-all duration-300 ${isPointer ? 'w-32 h-32 opacity-20' : 'w-16 h-16 opacity-10'}`}
            ></div>

            {/* Core Dot (Optional, behaves like a cursor) */}
            <div className="absolute -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full"></div>
        </div>
    );
};

export default CursorSpotlight;
