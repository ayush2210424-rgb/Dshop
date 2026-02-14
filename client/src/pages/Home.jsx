import { useState, useEffect } from 'react';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Hero from '../components/Hero';
import Recommendations from '../components/Recommendations';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, filters]);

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
      const params = {
        page,
        limit: 12,
        ...filters,
      };
      const response = await getProducts(params);
      setProducts(response.data.products);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <Hero />

      <Recommendations />

      <div id="products-grid" className="flex flex-col md:flex-row justify-between items-end mb-8 relative z-10">
        <div>
          <h2 className="text-3xl font-bold font-heading text-white drop-shadow-md">Featured Products</h2>
          <p className="text-secondary-400 mt-1">Explore our handpicked selection items</p>
        </div>
      </div>

      {/* Filters */}
      <div className="glass p-6 rounded-2xl shadow-soft mb-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="relative group">
            <input
              type="text"
              name="search"
              placeholder="Search products..."
              value={filters.search}
              onChange={handleFilterChange}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-1 focus:ring-white/30 focus:border-white/30 outline-none transition-all placeholder-white/30 text-white group-hover:bg-white/10"
            />
            <svg className="w-5 h-5 absolute left-3 top-3.5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>

          <div className="relative group">
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="w-full p-3 pl-4 bg-white/5 border border-white/10 rounded-xl focus:ring-1 focus:ring-white/30 focus:border-white/30 outline-none transition-all appearance-none text-white [&>option]:bg-black [&>option]:text-white group-hover:bg-white/10"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white/40">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
            </div>
          </div>

          <div className="flex space-x-2">
            <input
              type="number"
              name="minPrice"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={handleFilterChange}
              className="w-1/2 p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-1 focus:ring-white/30 focus:border-white/30 outline-none transition-all text-white placeholder-white/30 hover:bg-white/10"
            />
            <input
              type="number"
              name="maxPrice"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              className="w-1/2 p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-1 focus:ring-white/30 focus:border-white/30 outline-none transition-all text-white placeholder-white/30 hover:bg-white/10"
            />
          </div>

          <div className="relative lg:col-span-1 group">
            <select
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
              className="w-full p-3 bg-white/5 border border-white/10 rounded-xl focus:ring-1 focus:ring-white/30 focus:border-white/30 outline-none transition-all appearance-none text-white [&>option]:bg-black [&>option]:text-white group-hover:bg-white/10"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-white/40">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
            </div>
          </div>

          <div className="flex items-center justify-end">
            <button
              onClick={() => setFilters({ search: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' })}
              className="text-white/60 font-medium hover:text-white text-sm py-2 px-4 rounded-lg hover:bg-white/10 transition-colors border border-transparent hover:border-white/10"
            >
              Reset Filters
            </button>
          </div>

        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-white/5 rounded-2xl p-4 h-96 animate-pulse border border-white/10">
              <div className="bg-white/10 h-48 rounded-xl mb-4"></div>
              <div className="h-6 bg-white/10 rounded w-3/4 mb-3"></div>
              <div className="h-4 bg-white/10 rounded w-1/2 mb-6"></div>
              <div className="flex justify-between mt-auto">
                <div className="h-8 bg-white/10 rounded w-1/3"></div>
                <div className="h-8 bg-white/10 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 bg-black/40 backdrop-blur-md rounded-3xl border border-white/10 relative z-10">
          <div className="text-6xl mb-4 opacity-50">🔍</div>
          <h3 className="text-xl font-bold text-white mb-2">No products found</h3>
          <p className="text-secondary-400">Try adjusting your filters or search query</p>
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
  );
};

export default Home;

