import { useState, useEffect } from 'react';
import {
  getStats,
  getUsers,
  deleteUser,
  approveSeller,
  rejectSeller,
  getCategories,
  createCategory,
  getAdminProducts,
  createAdminProduct,
  deleteAdminProduct,
  getAdminOrders,
} from '../api/admin';
import Pagination from '../components/Pagination';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [productForm, setProductForm] = useState({
    title: '',
    description: '',
    price: '',
    images: '',
    inventoryCount: '',
    categoryId: '',
    sellerId: '',
  });

  useEffect(() => {
    fetchStats();
    fetchData();
  }, [activeTab, page]);

  const fetchStats = async () => {
    try {
      const response = await getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'users':
          const usersRes = await getUsers({ page, limit: 10 });
          console.log('Users response:', usersRes.data);
          setUsers(usersRes.data.users || []);
          setTotalPages(usersRes.data.pages || 1);
          break;
        case 'sellers':
          const sellersRes = await getUsers({ page, limit: 10, role: 'seller' });
          console.log('Sellers response:', sellersRes.data);
          setUsers(sellersRes.data.users || []);
          setTotalPages(sellersRes.data.pages || 1);
          break;
        case 'categories':
          const catsRes = await getCategories();
          setCategories(catsRes.data);
          break;
        case 'products':
          const prodsRes = await getAdminProducts({ page, limit: 10 });
          setProducts(prodsRes.data.products);
          setTotalPages(prodsRes.data.pages);
          break;
        case 'orders':
          const ordersRes = await getAdminOrders({ page, limit: 10 });
          setOrders(ordersRes.data.orders);
          setTotalPages(ordersRes.data.pages);
          break;
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? They will need to register again.')) return;
    try {
      await deleteUser(userId);
      fetchData();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting user');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await createCategory({ name: categoryName });
      setCategoryName('');
      setShowCategoryForm(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating category');
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();

    // Validate price and inventory
    const priceNum = parseFloat(productForm.price);
    const inventoryNum = parseInt(productForm.inventoryCount);

    if (isNaN(priceNum) || priceNum < 0) {
      alert('Price must be a positive number');
      return;
    }

    if (isNaN(inventoryNum) || inventoryNum < 0) {
      alert('Inventory count must be a positive number');
      return;
    }

    try {
      const productData = {
        ...productForm,
        price: priceNum,
        inventoryCount: inventoryNum,
        images: productForm.images.split(',').map(url => url.trim()).filter(Boolean),
      };

      await createAdminProduct(productData);

      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm({
        title: '',
        description: '',
        price: '',
        images: '',
        inventoryCount: '',
        categoryId: '',
        sellerId: '',
      });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteAdminProduct(id);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting product');
    }
  };

  const handleApproveSeller = async (userId) => {
    try {
      await approveSeller(userId);
      fetchData();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || 'Error approving seller');
    }
  };

  const handleRejectSeller = async (userId) => {
    if (!window.confirm('Are you sure you want to reject this seller? They will not be able to login again with this email.')) return;
    try {
      await rejectSeller(userId);
      fetchData();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || 'Error rejecting seller');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-white font-heading">Admin Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg">
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Total Users</p>
            <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg">
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Total Products</p>
            <p className="text-3xl font-bold text-white">{stats.totalProducts}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg">
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Total Orders</p>
            <p className="text-3xl font-bold text-white">{stats.totalOrders}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg">
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Buyers</p>
            <p className="text-3xl font-bold text-white">{stats.totalBuyers}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg">
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Sellers</p>
            <p className="text-3xl font-bold text-white">{stats.totalSellers}</p>
          </div>
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Total Returns/Replaces</p>
            <p className="text-3xl font-bold text-white">{stats.totalReturns || 0}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/10 shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Pending Returns</p>
            <p className="text-3xl font-bold text-yellow-400">{stats.pendingReturns || 0}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-green-500/10 shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Approved Returns</p>
            <p className="text-3xl font-bold text-green-400">{stats.approvedReturns || 0}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <p className="text-secondary-400 text-sm font-bold uppercase tracking-wider mb-2">Completed Returns</p>
            <p className="text-3xl font-bold text-white">{stats.completedReturns || 0}</p>
          </div>
        </div>
      )}

      <div className="flex space-x-2 mb-8 bg-white/5 p-2 rounded-xl backdrop-blur-md border border-white/10 w-fit">
        {['users', 'sellers', 'categories', 'products', 'orders'].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setPage(1);
            }}
            className={`px-6 py-2 rounded-lg capitalize font-bold transition-all duration-300 ${activeTab === tab ? 'bg-white text-black shadow-lg scale-105' : 'text-secondary-400 hover:text-white hover:bg-white/10'
              }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'users' && (
        <>
          <h2 className="text-2xl font-bold mb-6 text-white">All Users</h2>
          {loading ? (
            <div className="text-center py-12 text-secondary-400 animate-pulse">Loading...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-secondary-500">No users found</div>
          ) : (
            <>
              <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white/10">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((user) => (
                      <tr key={user._id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-white font-medium">{user.name}</td>
                        <td className="px-6 py-4 text-secondary-300">{user.email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${user.role === 'admin' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' :
                              user.role === 'seller' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                                'bg-gray-500/20 text-gray-300 border-gray-500/30'
                            }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {user.role === 'seller' && (
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${user.approvalStatus === 'approved' ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                                user.approvalStatus === 'pending' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                                  'bg-red-500/20 text-red-300 border-red-500/30'
                              }`}>
                              {user.approvalStatus}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-4">
                            <span className="text-xs text-secondary-500 font-mono">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </span>
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="text-red-400 hover:text-red-300 text-sm font-bold transition-colors hover:bg-red-500/10 px-3 py-1 rounded-lg"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </>
      )}

      {activeTab === 'sellers' && (
        <>
          <h2 className="text-2xl font-bold mb-6 text-white">Seller Approvals</h2>
          {loading ? (
            <div className="text-center py-12 text-secondary-400 animate-pulse">Loading...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-secondary-500">No sellers found</div>
          ) : (
            <>
              <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white/10">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Store Name</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((user) => (
                      <tr key={user._id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-white font-medium">{user.name}</td>
                        <td className="px-6 py-4 text-secondary-300">{user.email}</td>
                        <td className="px-6 py-4 text-white">{user.sellerProfile?.storeName || 'N/A'}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${user.approvalStatus === 'approved' ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                              user.approvalStatus === 'pending' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                                'bg-red-500/20 text-red-300 border-red-500/30'
                            }`}>
                            {user.approvalStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            {user.approvalStatus === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApproveSeller(user._id)}
                                  className="bg-green-600/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-lg text-xs font-bold hover:bg-green-600 hover:text-white transition-all"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleRejectSeller(user._id)}
                                  className="bg-red-600/20 text-red-400 border border-red-500/30 px-3 py-1 rounded-lg text-xs font-bold hover:bg-red-600 hover:text-white transition-all"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {user.approvalStatus === 'approved' && (
                              <button
                                onClick={() => handleRejectSeller(user._id)}
                                className="bg-red-600/20 text-red-400 border border-red-500/30 px-3 py-1 rounded-lg text-xs font-bold hover:bg-red-600 hover:text-white transition-all"
                              >
                                Reject
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="text-secondary-400 hover:text-white text-xs font-bold px-3 py-1 hover:bg-white/10 rounded-lg transition-all"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </>
      )}

      {activeTab === 'categories' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Categories</h2>
            <button
              onClick={() => setShowCategoryForm(true)}
              className="bg-white text-black px-6 py-2 rounded-xl font-bold hover:shadow-glow hover:scale-105 transition-all text-sm uppercase tracking-wider"
            >
              Add Category
            </button>
          </div>

          {showCategoryForm && (
            <form onSubmit={handleCreateCategory} className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 mb-8 animate-slide-up">
              <div className="flex space-x-4">
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Category name"
                  required
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all placeholder:text-white/20"
                />
                <button type="submit" className="bg-blue-600 text-white px-6 rounded-xl font-bold hover:bg-blue-500 transition-colors">
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryForm(false);
                    setCategoryName('');
                  }}
                  className="bg-white/10 text-white px-6 rounded-xl font-bold hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white/10">
            <table className="w-full">
              <thead className="bg-white/5 border-b border-white/10">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Slug</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 text-white font-medium">{cat.name}</td>
                    <td className="px-6 py-4 text-secondary-300">{cat.slug}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'products' && (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Products</h2>
          </div>

          {showProductForm && (
            <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-8 mb-8 animate-slide-up">
              <h3 className="text-xl font-bold text-white mb-6">Product Form</h3>
              <form onSubmit={handleProductSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Title *</label>
                    <input
                      type="text"
                      value={productForm.title}
                      onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                      required
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Price *</label>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      required
                      min="0"
                      step="0.01"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Description *</label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    required
                    rows="4"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Category *</label>
                    <select
                      value={productForm.categoryId}
                      onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                      required
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all appearance-none [&>option]:bg-black"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Seller ID *</label>
                    <input
                      type="text"
                      value={productForm.sellerId}
                      onChange={(e) => setProductForm({ ...productForm, sellerId: e.target.value })}
                      required
                      placeholder="Seller user ID"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Inventory Count *</label>
                    <input
                      type="number"
                      value={productForm.inventoryCount}
                      onChange={(e) => setProductForm({ ...productForm, inventoryCount: e.target.value })}
                      required
                      min="0"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block mb-2 font-bold text-sm text-secondary-400 uppercase tracking-wider">Images (comma-separated)</label>
                    <input
                      type="text"
                      value={productForm.images}
                      onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                  </div>
                </div>
                <div className="flex space-x-4 pt-4">
                  <button type="submit" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all hover:bg-blue-500">
                    Create Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="bg-white/10 text-white px-8 py-3 rounded-xl font-bold hover:bg-white/20 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-secondary-400 animate-pulse">Loading...</div>
          ) : (
            <>
              <div className="bg-white/5 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden border border-white/10">
                <table className="w-full">
                  <thead className="bg-white/5 border-b border-white/10">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Product</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Price</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Seller</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-secondary-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {products.map((product) => (
                      <tr key={product._id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-white/5 rounded-lg overflow-hidden border border-white/10">
                              <img
                                src={product.images?.[0] || 'https://via.placeholder.com/50'}
                                alt={product.title}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-bold text-white">{product.title}</p>
                              <p className="text-xs text-secondary-500 uppercase tracking-wider">{product.categoryId?.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-white font-mono">${product.price}</td>
                        <td className="px-6 py-4 text-secondary-300 text-sm">{product.sellerId?.name}</td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleDeleteProduct(product._id)}
                              className="text-red-400 hover:text-red-300 text-xs font-bold px-3 py-1 hover:bg-red-500/10 rounded-lg transition-all"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </>
      )}

      {activeTab === 'orders' && (
        <>
          <h2 className="text-2xl font-bold mb-6 text-white">Orders</h2>
          {loading ? (
            <div className="text-center py-12 text-secondary-400 animate-pulse">Loading...</div>
          ) : (
            <>
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order._id} className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 hover:border-white/20 transition-all shadow-lg">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <p className="font-bold text-xl text-white mb-1">Order #{order._id.slice(-8).toUpperCase()}</p>
                        <p className="text-sm text-secondary-500 font-mono mb-2">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                        <div className="flex space-x-6 text-sm">
                          <p className="text-secondary-400">Buyer: <span className="text-white font-bold">{order.userId?.name}</span></p>
                          <p className="text-secondary-400">Seller: <span className="text-white font-bold">{order.sellerId?.name}</span></p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-2xl text-white mb-2">${order.totalAmount.toFixed(2)}</p>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${order.status === 'Delivered'
                              ? 'bg-green-500/20 text-green-300 border-green-500/30'
                              : order.status === 'Shipped'
                                ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                                : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                            }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                    <div className="border-t border-white/10 pt-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between mb-2 text-sm">
                          <span className="text-secondary-300">{item.productId?.title}</span>
                          <span className="text-white font-mono">
                            {item.quantity} × ${item.unitPrice} = $
                            {(item.quantity * item.unitPrice).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

