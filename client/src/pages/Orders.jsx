import { useState, useEffect } from 'react';
import { getOrders, cancelOrder } from '../api/orders';
import { requestReturn, getBuyerReturns } from '../api/returns';
import Pagination from '../components/Pagination';
import { BASE_URL } from '../api/axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showReturnForm, setShowReturnForm] = useState(null);
  const [returnForm, setReturnForm] = useState({ type: 'return', items: [] });

  useEffect(() => {
    fetchOrders();
    fetchReturns();
  }, [page]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await getOrders({ page, limit: 10 });
      setOrders(response.data.orders);
      setTotalPages(response.data.pages);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReturns = async () => {
    try {
      const response = await getBuyerReturns();
      setReturns(response.data);
    } catch (error) {
      console.error('Error fetching returns:', error);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order? The stock will be restored.')) {
      return;
    }

    try {
      await cancelOrder(orderId);
      alert('Order cancelled successfully! Stock has been restored.');
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Error cancelling order');
    }
  };

  const handleReturnRequest = async (order) => {
    // Check if order is delivered and within 7 days
    if (order.status !== 'Delivered') {
      alert('Only delivered orders can be returned/replaced');
      return;
    }

    const deliveryDate = new Date(order.updatedAt || order.createdAt);
    const daysSinceDelivery = (Date.now() - deliveryDate.getTime()) / (1000 * 60 * 60 * 24);

    if (daysSinceDelivery > 7) {
      alert('Return/replace request must be made within 7 days of delivery');
      return;
    }

    setShowReturnForm(order._id);
    setReturnForm({ type: 'return', items: [] });
  };

  const handleReturnSubmit = async (orderId) => {
    if (returnForm.items.length === 0) {
      alert('Please select at least one item to return/replace');
      return;
    }

    try {
      await requestReturn({
        orderId,
        items: returnForm.items,
        type: returnForm.type,
      });
      alert(`${returnForm.type === 'return' ? 'Return' : 'Replace'} request submitted successfully!`);
      setShowReturnForm(null);
      setReturnForm({ type: 'return', items: [] });
      fetchReturns();
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting return request');
    }
  };

  const toggleReturnItem = (item, order) => {
    const existingIndex = returnForm.items.findIndex(
      i => i.productId === item.productId._id || i.productId === item.productId
    );

    if (existingIndex > -1) {
      setReturnForm({
        ...returnForm,
        items: returnForm.items.filter((_, idx) => idx !== existingIndex),
      });
    } else {
      setReturnForm({
        ...returnForm,
        items: [
          ...returnForm.items,
          {
            productId: item.productId._id || item.productId,
            quantity: item.quantity,
            reason: '',
          },
        ],
      });
    }
  };

  const updateReturnReason = (productId, reason) => {
    setReturnForm({
      ...returnForm,
      items: returnForm.items.map(item =>
        (item.productId === productId || item.productId === productId._id)
          ? { ...item, reason }
          : item
      ),
    });
  };

  if (loading) {
    return <div className="container mx-auto px-4 py-8 text-center">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-xl">No orders found</p>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {orders.map((order) => {
              const orderReturn = returns.find(r => r.orderId._id === order._id || r.orderId === order._id);
              const isDelivered = order.status === 'Delivered';
              const deliveryDate = isDelivered ? new Date(order.updatedAt || order.createdAt) : null;
              const daysSinceDelivery = deliveryDate
                ? (Date.now() - deliveryDate.getTime()) / (1000 * 60 * 60 * 24)
                : null;
              const canReturn = isDelivered && daysSinceDelivery !== null && daysSinceDelivery <= 7;

              return (
                <div key={order._id} className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6 hover:border-white/20 transition-all">
                  <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <p className="font-bold text-xl text-white">Order #{order._id.toString().slice(-8).toUpperCase()}</p>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${order.status === 'Delivered'
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : order.status === 'Shipped'
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : order.status === 'Cancelled'
                                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-secondary-400 text-sm font-mono">
                        {new Date(order.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                      <p className="text-secondary-400 text-sm mt-1 flex items-center gap-2">
                        Payment: <span className="capitalize text-white">{order.paymentMethod}</span>
                        <span className={`text-xs px-2 py-0.5 rounded border ${order.paymentStatus === 'paid' ? 'border-green-500/30 text-green-400' :
                            order.paymentStatus === 'pending' ? 'border-yellow-500/30 text-yellow-400' :
                              'border-red-500/30 text-red-400'
                          }`}>
                          {order.paymentStatus}
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-2xl text-white">${order.totalAmount.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-6">
                    <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Items</h3>
                    <div className="space-y-4">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-black/20 p-3 rounded-xl border border-white/5">
                          <div className="flex items-center space-x-4">
                            <img
                              src={item.productId?.images?.[0]?.startsWith('http')
                                ? item.productId.images[0]
                                : (item.productId?.images?.[0] ? `${BASE_URL}${item.productId.images[0]}` : 'https://via.placeholder.com/50')}
                              alt={item.productId?.title}
                              className="w-16 h-16 object-cover rounded-lg border border-white/10"
                            />
                            <div>
                              <p className="font-bold text-white mb-1">{item.productId?.title}</p>
                              <p className="text-xs text-secondary-400 font-mono">
                                {item.quantity} × ${item.unitPrice}
                              </p>
                            </div>
                          </div>
                          <p className="font-bold text-white">
                            ${(item.quantity * item.unitPrice).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/10 pt-6 mt-6 md:grid md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="font-bold text-white mb-2 text-sm uppercase tracking-wider">Shipping To</h3>
                      <div className="text-sm text-secondary-400 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5">
                        <p className="font-bold text-white mb-1">{order.shippingAddress.name}</p>
                        <p>{order.shippingAddress.street}</p>
                        <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                        <p className="mt-2 text-white/60">Phone: <span className="text-white">{order.shippingAddress.phone}</span></p>
                      </div>
                    </div>

                    <div className="mt-6 md:mt-0">
                      {orderReturn && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-xl">
                          <h3 className="font-bold text-yellow-200 mb-2 text-sm uppercase tracking-wider">Return Status</h3>
                          <div className="text-sm text-white/80">
                            <p>Type: <span className="capitalize text-white">{orderReturn.type}</span></p>
                            <p>Status: <span className={`font-bold ${orderReturn.status === 'approved' ? 'text-green-400' :
                                orderReturn.status === 'rejected' ? 'text-red-400' :
                                  'text-yellow-400'
                              }`}>{orderReturn.status}</span></p>
                            {orderReturn.sellerResponse && (
                              <p className="mt-2 pt-2 border-t border-yellow-500/20 text-yellow-100">
                                note: "{orderReturn.sellerResponse}"
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {showReturnForm === order._id && (
                    <div className="border-t border-white/10 pt-6 mt-6 bg-white/5 p-6 rounded-xl animate-fade-in border border-white/10">
                      <h3 className="font-bold text-white mb-6 text-xl">Request Return/Replace</h3>
                      <div className="mb-6">
                        <label className="block mb-2 text-sm font-bold text-secondary-400 uppercase tracking-wider">Type</label>
                        <select
                          value={returnForm.type}
                          onChange={(e) => setReturnForm({ ...returnForm, type: e.target.value })}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-white/50"
                        >
                          <option value="return">Return for Refund</option>
                          <option value="replace">Replace Item</option>
                        </select>
                      </div>
                      <div className="mb-6">
                        <label className="block mb-4 text-sm font-bold text-secondary-400 uppercase tracking-wider">Select Items & Reason</label>
                        <div className="space-y-3">
                          {order.items.map((item, idx) => {
                            const isSelected = returnForm.items.some(
                              i => i.productId === (item.productId._id || item.productId)
                            );
                            return (
                              <div key={idx} className={`p-4 rounded-xl border transition-all ${isSelected ? 'bg-white/10 border-white/30' : 'bg-black/20 border-white/5'}`}>
                                <label className="flex items-center space-x-3 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleReturnItem(item, order)}
                                    className="w-5 h-5 accent-white rounded"
                                  />
                                  <span className="text-white font-medium">{item.productId?.title} <span className="text-secondary-400 text-sm">(Qty: {item.quantity})</span></span>
                                </label>
                                {isSelected && (
                                  <input
                                    type="text"
                                    placeholder="Why are you returning this?"
                                    value={returnForm.items.find(i =>
                                      i.productId === (item.productId._id || item.productId)
                                    )?.reason || ''}
                                    onChange={(e) => updateReturnReason(
                                      item.productId._id || item.productId,
                                      e.target.value
                                    )}
                                    className="mt-3 w-full bg-black/40 border border-white/20 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-white/50"
                                    required
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <button
                          onClick={() => handleReturnSubmit(order._id)}
                          className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:shadow-glow transition-all"
                        >
                          Submit Request
                        </button>
                        <button
                          onClick={() => {
                            setShowReturnForm(null);
                            setReturnForm({ type: 'return', items: [] });
                          }}
                          className="bg-transparent text-white border border-white/20 px-6 py-3 rounded-xl hover:bg-white/10 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-6 mt-6 flex flex-wrap gap-4">
                    {order.status === 'Placed' && (
                      <button
                        onClick={() => handleCancelOrder(order._id)}
                        className="bg-red-500/10 text-red-400 border border-red-500/30 px-6 py-3 rounded-xl hover:bg-red-500/20 transition-all font-bold text-sm uppercase tracking-wider"
                      >
                        Cancel Order
                      </button>
                    )}
                    {canReturn && !orderReturn && (
                      <button
                        onClick={() => handleReturnRequest(order)}
                        className="bg-white/10 text-white border border-white/20 px-6 py-3 rounded-xl hover:bg-white/20 transition-all font-bold text-sm uppercase tracking-wider"
                      >
                        Return / Replace
                      </button>
                    )}
                    {!canReturn && isDelivered && (
                      <p className="text-secondary-500 text-sm italic py-3">
                        7-day return window has expired
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
};

export default Orders;
