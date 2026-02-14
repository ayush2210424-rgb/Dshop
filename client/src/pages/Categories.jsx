import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../api/categories';
import { getProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchProducts();
    }
  }, [selectedCategory, page]);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await getProducts({
        page,
        limit: 12,
        category: selectedCategory,
      });
      setProducts(response.data.products);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-white font-heading">Explore Categories</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
        {categories.map((category) => (
          <button
            key={category._id}
            onClick={() => {
              setSelectedCategory(category._id);
              setPage(1);
            }}
            className={`p-6 rounded-2xl shadow-lg text-center transition-all duration-300 transform hover:scale-105 ${selectedCategory === category._id
                ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white ring-2 ring-white/50 shadow-glow'
                : 'bg-white/5 backdrop-blur-md border border-white/10 text-secondary-300 hover:bg-white/10 hover:text-white hover:border-white/30'
              }`}
          >
            <p className="font-bold text-lg tracking-wide">{category.name}</p>
          </button>
        ))}
      </div>

      {selectedCategory && (
        <div className="animate-fade-in">
          <h2 className="text-3xl font-bold mb-8 text-white flex items-center gap-3">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              {categories.find(c => c._id === selectedCategory)?.name}
            </span>
            <span className="text-2xl text-secondary-500 font-normal">Collection</span>
          </h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white/5 rounded-2xl p-4 h-96 animate-pulse border border-white/10"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24 bg-black/40 backdrop-blur-md rounded-3xl border border-white/10">
              <div className="text-6xl mb-4 opacity-50">📦</div>
              <p className="text-xl text-secondary-400 font-medium">No products found in this category</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
              <div className="mt-12">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Categories;

