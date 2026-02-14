import { Link } from 'react-router-dom';
import { Watch, Headphones, Shirt, Laptop } from 'lucide-react';

const CategoryCard = ({ icon, label, delay, color }) => {
    const icons = {
        watch: <Watch size={32} />,
        headphones: <Headphones size={32} />,
        shirt: <Shirt size={32} />,
        laptop: <Laptop size={32} />
    };

    return (
        <div
            className="group relative bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center gap-4 hover:bg-white/10 hover:border-white/30 transition-all duration-300 hover:-translate-y-2 hover:shadow-card cursor-pointer"
            style={{ animationDelay: delay }}
        >
            <div className={`p-4 rounded-full bg-white/5 ${color} group-hover:scale-110 transition-transform duration-300`}>
                {icons[icon]}
            </div>
            <span className="text-white font-medium tracking-wide text-sm">{label}</span>
        </div>
    );
};

const Hero = () => {
    return (
        <div className="relative overflow-hidden mb-12 border-b border-white/10 pb-12">
            <div className="container mx-auto px-6 py-12 lg:py-20 flex flex-col md:flex-row items-center justify-between z-10 relative">
                <div className="md:w-1/2 space-y-8">
                    <div className="inline-block px-4 py-1 bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-widest uppercase mb-4 rounded-full shadow-glow">
                        Collection 2026
                    </div>

                    <h1 className="text-6xl md:text-8xl font-bold font-heading leading-none text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] mb-6">
                        DEFINITIVE <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-primary-200 to-primary-500">STYLE.</span>
                    </h1>

                    <p className="text-xl text-white/60 max-w-lg leading-relaxed font-light">
                        Curated essentials for the modern gentleman.
                        Timeless design, illuminated by quality.
                    </p>

                    <div className="flex gap-6 pt-6">
                        <button
                            onClick={() => document.getElementById('products-grid').scrollIntoView({ behavior: 'smooth' })}
                            className="group relative px-8 py-3 bg-white text-black font-bold rounded-full overflow-hidden hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.6)]"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                Shop Now
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 group-hover:translate-x-1 transition-transform">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                </svg>
                            </span>
                        </button>
                        <Link
                            to="/categories"
                            className="px-8 py-3 rounded-full border border-white/30 text-white font-medium hover:bg-white/10 hover:border-white hover:text-white transition-all duration-300 backdrop-blur-md flex items-center gap-2 group"
                        >
                            Explore
                            <span className="w-2 h-2 bg-white rounded-full group-hover:scale-150 transition-transform"></span>
                        </Link>
                    </div>
                </div>

                {/* Decorative Element - Category Grid */}
                <div className="md:w-1/2 mt-16 md:mt-0 flex justify-end relative h-[500px] items-center perspective-[1000px]">
                    <div className="grid grid-cols-2 gap-6 relative z-10 w-full max-w-[500px] animate-float">
                        <CategoryCard icon="watch" label="Watches" delay="0s" color="text-amber-400" />
                        <CategoryCard icon="headphones" label="Audio" delay="1s" color="text-cyan-400" />
                        <CategoryCard icon="shirt" label="Fashion" delay="2s" color="text-pink-400" />
                        <CategoryCard icon="laptop" label="Tech" delay="3s" color="text-emerald-400" />

                        {/* Background Glow */}
                        <div className="absolute inset-0 bg-white/5 blur-[80px] -z-10 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Hero;
