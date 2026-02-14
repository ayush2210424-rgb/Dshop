import { useState, useEffect } from 'react';
import { getRecommendations } from '../api/recommendations';
import { useAuth } from '../context/AuthContext';
import ProductCard from './ProductCard';

const Recommendations = () => {
    const { user } = useAuth();
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState('Recommended for You');

    useEffect(() => {
        if (user && user.role === 'buyer') {
            fetchRecommendations();
        } else {
            setLoading(false);
        }
    }, [user]);

    const fetchRecommendations = async () => {
        try {
            const { data } = await getRecommendations(4);
            setRecommendations(data.recommendations || []);
            if (data.method === 'popular') {
                setTitle('Popular Products You Might Like');
            } else if (data.method === 'collaborative_filtering') {
                setTitle('Recommended Based on Your Taste');
            }
        } catch (error) {
            console.error('Error fetching recommendations:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !user || user.role !== 'buyer' || recommendations.length === 0) {
        return null;
    }

    return (
        <div className="mb-12 animate-fade-in relative z-10">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg shadow-glow">
                    <span className="text-xl">✨</span>
                </div>
                <div>
                    <h2 className="text-2xl font-bold font-heading text-white">{title}</h2>
                    <p className="text-secondary-400 text-sm">Personalized picks just for you</p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {recommendations.map((product) => (
                    <ProductCard key={product._id} product={product} />
                ))}
            </div>
        </div>
    );
};

export default Recommendations;
