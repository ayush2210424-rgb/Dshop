import { useEffect, useRef } from 'react';

const BackgroundSkeleton = () => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
            {/* Ambient Glows - "The Night Sky" */}
            <div className="absolute top-[-20%] left-[-20%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[150px] animate-pulse-slow"></div>
            <div className="absolute bottom-[-20%] right-[-20%] w-[50%] h-[50%] bg-gray-800/20 rounded-full blur-[150px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

            {/* Grid Pattern */}
            <div
                className="absolute inset-0 opacity-30"
                style={{
                    backgroundImage: `linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)`,
                    backgroundSize: '40px 40px',
                    animation: 'skeletonMove 40s linear infinite',
                }}
            ></div>

            {/* Moving Particles (Simulating dust) */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000000_90%)] z-10"></div>
        </div>
    );
};

export default BackgroundSkeleton;
