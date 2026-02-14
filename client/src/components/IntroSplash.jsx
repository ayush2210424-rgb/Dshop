import { useEffect, useState } from 'react';

const IntroSplash = ({ onComplete }) => {
    const [stage, setStage] = useState(0);

    useEffect(() => {
        // Timeline
        const timers = [
            setTimeout(() => setStage(1), 500),  // Line draws horizontally
            setTimeout(() => setStage(2), 1500), // Lines split open
            setTimeout(() => setStage(3), 2000), // Logo reveals
            setTimeout(() => onComplete(), 5500) // End (extended slightly for readability)
        ];

        return () => timers.forEach(clearTimeout);
    }, [onComplete]);

    return (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden">

            {/* Top Split Line */}
            <div
                className="absolute bg-white/50 left-0 right-0 h-[1px] transition-all duration-[1500ms] ease-in-out"
                style={{
                    width: stage >= 1 ? '100%' : '0%',
                    top: stage >= 2 ? '25%' : '50%',
                    left: '50%',
                    transform: 'translate(-50%, 0)',
                    opacity: stage >= 4 ? 0 : 0.8 // Fade out at flash
                }}
            />

            {/* Bottom Split Line */}
            <div
                className="absolute bg-white/50 left-0 right-0 h-[1px] transition-all duration-[1500ms] ease-in-out"
                style={{
                    width: stage >= 1 ? '100%' : '0%',
                    top: stage >= 2 ? '75%' : '50%',
                    left: '50%',
                    transform: 'translate(-50%, 0)',
                    opacity: stage >= 4 ? 0 : 0.8
                }}
            />

            {/* Logo Container */}
            <div className={`relative z-10 text-center transition-all duration-1000 transform ${stage >= 3 ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
                }`}>
                {/* Liquid Crystal Logo */}
                <h1
                    className="text-8xl md:text-9xl font-bold font-heading tracking-tighter"
                    style={{
                        // Chrome/Silver Gradient
                        background: 'linear-gradient(to bottom, #ffffff 0%, #a1a1aa 40%, #ffffff 50%, #d4d4d8 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        // Bright Glow
                        filter: 'drop-shadow(0 0 30px rgba(255,255,255,0.5))',
                    }}
                >
                    VENDO
                </h1>

                <p className={`text-sm font-mono text-cyan-100 mt-8 tracking-[1.5em] uppercase transition-all duration-1000 delay-500 ${stage >= 3 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}>
                    System Initialized
                </p>
            </div>

            {/* The Flash Removed per user request */}
        </div>
    );
};

export default IntroSplash;
