import { useState, useEffect } from 'react';
import { getSellerProducts, createProduct, updateProduct, deleteProduct, getSellerOrders, updateOrderStatus, getSellerReturns, updateReturnStatus } from '../api/seller';
import { getCategories } from '../api/categories';
import Pagination from '../components/Pagination';
import { BASE_URL } from '../api/axios';
import { useAuth } from '../context/AuthContext';

const SellerDashboard = () => {
  const { user, fetchUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeTab, setActiveTab] = useState('products');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    inventoryCount: '',
    categoryId: '',
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [keepExistingImages, setKeepExistingImages] = useState(false);

  useEffect(() => {
    // Refresh user data to get latest approval status when component mounts
    fetchUser();
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [page]);

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'returns') {
      fetchReturns();
    }
  }, [activeTab, page]);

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
      const response = await getSellerProducts({ page, limit: 10 });
      setProducts(response.data.products);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getSellerOrders({ page, limit: 10 });
      setOrders(response.data.orders);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReturns = async () => {
    setLoading(true);
    try {
      const response = await getSellerReturns();
      setReturns(response.data);
    } catch (error) {
      console.error('Error fetching returns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check approval status before submitting
    if (user?.approvalStatus !== 'approved') {
      alert('Your seller account is pending approval. You cannot add products until approved.');
      return;
    }

    // Validate price and inventory
    const priceNum = parseFloat(formData.price);
    const inventoryNum = parseInt(formData.inventoryCount);

    if (isNaN(priceNum) || priceNum < 0) {
      alert('Price must be a positive number');
      return;
    }

    if (isNaN(inventoryNum) || inventoryNum < 0) {
      alert('Inventory count must be a positive number');
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', priceNum);
      formDataToSend.append('inventoryCount', inventoryNum);
      formDataToSend.append('categoryId', formData.categoryId);

      if (editingProduct) {
        formDataToSend.append('keepExistingImages', keepExistingImages.toString());
      }

      // Append images (only if provided)
      if (selectedImages.length > 0) {
        selectedImages.forEach((image) => {
          formDataToSend.append('images', image);
        });
      }

      if (editingProduct) {
        await updateProduct(editingProduct._id, formDataToSend);
      } else {
        await createProduct(formDataToSend);
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setFormData({
        title: '',
        description: '',
        price: '',
        inventoryCount: '',
        categoryId: '',
      });
      setSelectedImages([]);
      setExistingImages([]);
      setKeepExistingImages(false);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving product');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      description: product.description,
      price: product.price,
      inventoryCount: product.inventoryCount,
      categoryId: product.categoryId._id || product.categoryId,
    });
    setExistingImages(product.images || []);
    setSelectedImages([]);
    setKeepExistingImages(true);
    setShowProductForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await deleteProduct(id);
      fetchProducts();
    } catch (error) {
      alert(error.response?.data?.message || 'Error deleting product');
    }
  };

  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating order status');
    }
  };

  // Debug: Log user approval status
  useEffect(() => {
    if (user) {
      console.log('Seller Dashboard - User approval status:', user.approvalStatus);
      console.log('Seller Dashboard - Full user object:', user);
    }
  }, [user]);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Seller Dashboard</h1>
      {user && (
        <div className="mb-4 text-sm text-gray-600">
          Approval Status: <span className="font-semibold">{user.approvalStatus || 'Not set'}</span>
        </div>
      )}

      <div className="flex space-x-4 mb-6 bg-white/5 p-2 rounded-xl w-fit border border-white/10">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'products' ? 'bg-white text-black shadow-lg' : 'text-secondary-400 hover:text-white hover:bg-white/5'
            }`}
        >
          Products
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'orders' ? 'bg-white text-black shadow-lg' : 'text-secondary-400 hover:text-white hover:bg-white/5'
            }`}
        >
          Orders
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'returns' ? 'bg-white text-black shadow-lg' : 'text-secondary-400 hover:text-white hover:bg-white/5'
            }`}
        >
          Returns
        </button>
      </div>

      {activeTab === 'products' && (
        <>
          {user?.approvalStatus === 'pending' && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-200 p-6 rounded-xl mb-6 backdrop-blur-sm">
              <p className="font-bold text-lg mb-1">Waiting for Admin Approval</p>
              <p className="text-white/80">Your seller account is pending approval. You cannot add products until an admin approves your account.</p>
            </div>
          )}
          {user?.approvalStatus === 'rejected' && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-200 p-6 rounded-xl mb-6 backdrop-blur-sm">
              <p className="font-bold text-lg mb-1">Account Rejected</p>
              <p className="text-white/80">Your seller account has been rejected by an admin. Please contact support for more information.</p>
            </div>
          )}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold font-heading text-white">My Products</h2>
            {user?.approvalStatus === 'approved' && (
              <button
                onClick={() => {
                  setShowProductForm(true);
                  setEditingProduct(null);
                  setFormData({
                    title: '',
                    description: '',
                    price: '',
                    inventoryCount: '',
                    categoryId: '',
                  });
                  setSelectedImages([]);
                  setExistingImages([]);
                  setKeepExistingImages(false);
                }}
                className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:shadow-glow hover:scale-[1.02] transition-all"
              >
                Add Product
              </button>
            )}
          </div>

          {showProductForm && (
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 mb-8 animate-fade-in shadow-xl">
              <h3 className="text-2xl font-bold text-white mb-6">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>
                <div>
                  <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows="4"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Price *</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                    <p className="text-xs text-secondary-500 mt-2">Price cannot be negative</p>
                  </div>
                  <div>
                    <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Inventory Count *</label>
                    <input
                      type="number"
                      name="inventoryCount"
                      value={formData.inventoryCount}
                      onChange={handleChange}
                      required
                      min="0"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all"
                    />
                    <p className="text-xs text-secondary-500 mt-2">Stock cannot be negative</p>
                  </div>
                </div>
                <div>
                  <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Category *</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all appearance-none"
                  >
                    <option value="" className="bg-black text-white">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id} className="bg-black text-white">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">
                    Product Images {!editingProduct && '*'}
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      required={!editingProduct}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50 transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20"
                    />
                  </div>
                  <p className="text-xs text-secondary-500 mt-2">
                    {editingProduct
                      ? 'Optional: Select new images to add or replace existing ones (max 5)'
                      : 'You can select multiple images (max 5)'}
                  </p>
                  {editingProduct && existingImages.length > 0 && (
                    <div className="mt-6 bg-black/20 p-4 rounded-xl border border-white/5">
                      <label className="flex items-center space-x-3 mb-4 cursor-pointer w-fit p-2 rounded-lg hover:bg-white/5 transition-colors">
                        <input
                          type="checkbox"
                          checked={keepExistingImages}
                          onChange={(e) => setKeepExistingImages(e.target.checked)}
                          className="w-5 h-5 accent-white rounded"
                        />
                        <span className="text-white font-bold text-sm">Keep existing images</span>
                      </label>
                      <div className="grid grid-cols-4 gap-4">
                        {existingImages.map((img, idx) => (
                          <div key={idx} className="aspect-square relative group overflow-hidden rounded-lg border border-white/10">
                            <img
                              src={img?.startsWith('http') ? img : (img?.startsWith('/uploads') ? `${BASE_URL}${img}` : img)}
                              alt={`Existing ${idx + 1}`}
                              className="w-full h-full object-cover transition-transform group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-xs text-white font-mono">Image {idx + 1}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:shadow-glow hover:scale-[1.02] transition-all"
                  >
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowProductForm(false);
                      setEditingProduct(null);
                    }}
                    className="bg-transparent text-white border border-white/20 px-8 py-3 rounded-xl hover:bg-white/10 transition-all font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <div className="text-center py-12 text-secondary-400">Loading...</div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-secondary-500 border border-dashed border-white/10 rounded-2xl bg-white/5">
              <p className="text-xl">No products found</p>
              <p className="text-sm mt-2">Get started by adding your first product!</p>
            </div>
          ) : (
            <>
              <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-black/40 border-b border-white/10">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-secondary-400 uppercase tracking-wider">Product</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-secondary-400 uppercase tracking-wider">Price</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-secondary-400 uppercase tracking-wider">Stock</th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-secondary-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {products.map((product) => (
                        <tr key={product._id} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-4">
                              <img
                                src={product.images?.[0]?.startsWith('http') ? product.images[0] : (product.images?.[0] ? `${BASE_URL}${product.images[0]}` : 'https://via.placeholder.com/50')}
                                alt={product.title}
                                className="w-16 h-16 object-cover rounded-lg border border-white/10"
                              />
                              <div>
                                <p className="font-bold text-white mb-1">{product.title}</p>
                                <span className="inline-block px-2 py-0.5 rounded text-xs bg-white/10 text-secondary-300 border border-white/5">
                                  {product.categoryId?.name}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-white font-mono">${product.price}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${product.inventoryCount > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                              {product.inventoryCount} in stock
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex space-x-3">
                              <button
                                onClick={() => handleEdit(product)}
                                className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(product._id)}
                                className="text-red-400 hover:text-red-300 font-medium transition-colors"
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
              </div>
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </>
      )}

      {activeTab === 'orders' && (
        <>
          <h2 className="text-2xl font-bold font-heading text-white mb-6">Orders</h2>
          {loading ? (
            <div className="text-center py-12 text-secondary-400">Loading...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-secondary-500 border border-dashed border-white/10 rounded-2xl bg-white/5">No orders found</div>
          ) : (
            <>
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order._id} className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 hover:border-white/20 transition-all">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <p className="font-bold text-lg text-white">Order #{order._id.slice(-8).toUpperCase()}</p>
                          <span className="text-xs text-secondary-500 font-mono">{new Date(order.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-secondary-400">Buyer: <span className="text-white font-medium">{order.userId?.name}</span></p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <p className="font-bold text-xl text-white font-mono">${order.totalAmount.toFixed(2)}</p>
                        <div className="relative">
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatusUpdate(order._id, e.target.value)}
                            className={`pl-3 pr-8 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider appearance-none cursor-pointer outline-none focus:ring-2 ring-white/20 transition-all ${order.status === 'Delivered'
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                : order.status === 'Shipped'
                                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                              }`}
                          >
                            <option value="Placed" className="bg-black text-white">Placed</option>
                            <option value="Shipped" className="bg-black text-white">Shipped</option>
                            <option value="Delivered" className="bg-black text-white">Delivered</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current opacity-70">
                            <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-white/10 pt-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between mb-2 p-2 rounded hover:bg-white/5 transition-colors">
                          <span className="text-secondary-300 text-sm font-medium">{item.productId?.title}</span>
                          <span className="text-white font-mono text-sm">
                            {item.quantity} × ${item.unitPrice} = <span className="font-bold">${(item.quantity * item.unitPrice).toFixed(2)}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </>
      )}

      {activeTab === 'returns' && (
        <>
          <h2 className="text-2xl font-bold font-heading text-white mb-6">Return/Replace Requests</h2>
          {loading ? (
            <div className="text-center py-12 text-secondary-400">Loading...</div>
          ) : returns.length === 0 ? (
            <div className="text-center py-12 text-secondary-500 border border-dashed border-white/10 rounded-2xl bg-white/5">No return/replace requests found</div>
          ) : (
            <div className="space-y-6">
              {returns.map((returnReq) => (
                <div key={returnReq._id} className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 hover:border-white/20 transition-all">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-bold text-lg text-white">
                          {returnReq.type === 'return' ? 'Return' : 'Replace'} Request
                        </p>
                        <span className="text-xs text-secondary-500 font-mono">
                          Order #{returnReq.orderId?._id?.slice(-8).toUpperCase() || returnReq.orderId?.slice(-8).toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-secondary-400">Buyer: <span className="text-white">{returnReq.userId?.name}</span></p>
                      <p className="text-sm text-secondary-400">
                        Requested: {new Date(returnReq.requestDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${returnReq.status === 'approved'
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                            : returnReq.status === 'rejected'
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : returnReq.status === 'completed'
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          }`}
                      >
                        {returnReq.status}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-4 bg-black/20 rounded-xl p-4 mt-4">
                    <h3 className="font-bold text-white mb-3 text-xs uppercase tracking-wider">Items Affected</h3>
                    <div className="space-y-3">
                      {returnReq.items.map((item, idx) => (
                        <div key={idx} className="flex items-start justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <img
                              src={item.productId?.images?.[0]?.startsWith('http') ? item.productId.images[0] : (item.productId?.images?.[0] ? `${BASE_URL}${item.productId.images[0]}` : 'https://via.placeholder.com/50')}
                              alt={item.productId?.title}
                              className="w-12 h-12 object-cover rounded-lg border border-white/10"
                            />
                            <div>
                              <p className="font-bold text-white text-sm">{item.productId?.title}</p>
                              <p className="text-xs text-secondary-400 font-mono">Qty: {item.quantity}</p>
                            </div>
                          </div>
                          <div className="text-right max-w-[200px]">
                            <span className="text-xs text-secondary-500 uppercase tracking-widest font-bold">Reason</span>
                            <p className="text-sm text-white/90 italic">"{item.reason}"</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {returnReq.status === 'pending' && (
                    <div className="border-t border-white/10 pt-6 mt-6">
                      <div className="flex space-x-3">
                        <button
                          onClick={async () => {
                            if (!window.confirm('Approve this return/replace request?')) return;
                            try {
                              await updateReturnStatus(returnReq._id, 'approved', 'Return approved');
                              fetchReturns();
                            } catch (error) {
                              alert(error.response?.data?.message || 'Error updating status');
                            }
                          }}
                          className="bg-green-500 text-white px-6 py-2 rounded-xl hover:bg-green-600 font-bold shadow-lg hover:shadow-green-500/20 transition-all"
                        >
                          Approve
                        </button>
                        <button
                          onClick={async () => {
                            const response = window.prompt('Enter rejection reason:');
                            if (response) {
                              try {
                                await updateReturnStatus(returnReq._id, 'rejected', response);
                                fetchReturns();
                              } catch (error) {
                                alert(error.response?.data?.message || 'Error updating status');
                              }
                            }
                          }}
                          className="bg-red-500/10 text-red-400 border border-red-500/30 px-6 py-2 rounded-xl hover:bg-red-500/20 font-bold transition-all"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {returnReq.status === 'approved' && (
                    <div className="border-t border-white/10 pt-6 mt-6">
                      <button
                        onClick={async () => {
                          try {
                            await updateReturnStatus(returnReq._id, 'completed', 'Return completed');
                            fetchReturns();
                          } catch (error) {
                            alert(error.response?.data?.message || 'Error updating status');
                          }
                        }}
                        className="bg-blue-500 text-white px-6 py-2 rounded-xl hover:bg-blue-600 font-bold shadow-lg hover:shadow-blue-500/20 transition-all"
                      >
                        Mark as Completed
                      </button>
                    </div>
                  )}

                  {returnReq.sellerResponse && (
                    <div className="mt-4 bg-white/5 p-4 rounded-xl border border-white/5">
                      <p className="text-sm text-secondary-300">
                        <strong className="text-white block mb-1">Your Response:</strong> {returnReq.sellerResponse}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SellerDashboard;
