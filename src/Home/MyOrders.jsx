import React, { useState, useEffect } from "react";
import {
  FaClipboardList, FaShoppingBag, FaSpinner, FaBoxOpen,
  FaChevronDown, FaChevronUp, FaTruck, FaCheckCircle,
  FaClock, FaTimesCircle, FaArrowLeft
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { getMyOrdersAPI } from "../services/allAPI";

const STATUS_STYLES = {
  confirmed:  { bg: "bg-blue-500/20",   border: "border-blue-500/40",   text: "text-blue-300",   icon: <FaClock /> },
  processing: { bg: "bg-yellow-500/20", border: "border-yellow-500/40", text: "text-yellow-300", icon: <FaClock /> },
  shipped:    { bg: "bg-purple-500/20", border: "border-purple-500/40", text: "text-purple-300", icon: <FaTruck /> },
  delivered:  { bg: "bg-green-500/20",  border: "border-green-500/40",  text: "text-green-300",  icon: <FaCheckCircle /> },
  cancelled:  { bg: "bg-red-500/20",    border: "border-red-500/40",    text: "text-red-300",    icon: <FaTimesCircle /> },
};

// Login stores: sessionStorage.setItem("user", JSON.stringify({ email, username, ... }))
function getEmailFromSession() {
  try {
    const userObj = sessionStorage.getItem('user');
    if (userObj) {
      const parsed = JSON.parse(userObj);
      if (parsed?.email) return parsed.email;
    }
  } catch (_) {}
  return '';
}

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.confirmed;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${s.bg} ${s.border} ${s.text}`}>
      {s.icon}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);

  const orderedDate = new Date(order.orderedAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
  return (
    <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-lg rounded-2xl border border-purple-500/20 hover:border-purple-500/40 shadow-xl transition-all duration-300 overflow-hidden">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 cursor-pointer select-none"
        onClick={() => setExpanded(prev => !prev)}
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl flex items-center justify-center flex-shrink-0 border border-purple-500/20">
            <FaBoxOpen className="text-purple-400 text-xl" />
          </div>
          <div>
            <p className="text-white font-black text-lg">{order.orderNumber}</p>
            <p className="text-slate-400 text-sm">Ordered on {orderedDate}</p>
            <p className="text-slate-500 text-xs mt-0.5">
              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:text-right">
          <StatusBadge status={order.status} />
          <div className="text-right">
            <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              ${order.total.toFixed(2)}
            </p>
          </div>
          <div className="w-8 h-8 bg-slate-700/50 rounded-lg flex items-center justify-center text-purple-400">
            {expanded ? <FaChevronUp /> : <FaChevronDown />}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-purple-500/20 px-6 pb-6 pt-5 space-y-5">
          <div>
            <p className="text-purple-400 text-xs font-bold uppercase tracking-wider mb-3">Items Ordered</p>
            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-xl border border-purple-500/10">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="w-14 h-14 rounded-lg flex-shrink-0 bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-500/20 items-center justify-center text-2xl"
                    style={{ display: item.image ? 'none' : 'flex' }}
                  >
                    🐾
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-bold truncate">{item.productName}</p>
                    {item.brand && <p className="text-purple-400 text-xs">{item.brand}</p>}
                    <p className="text-slate-400 text-sm mt-0.5">
                      ${item.price.toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-white font-bold flex-shrink-0">${item.itemTotal.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-700/20 rounded-xl p-4 border border-purple-500/10 space-y-2">
            <p className="text-purple-400 text-xs font-bold uppercase tracking-wider mb-2">Price Breakdown</p>
            <div className="flex justify-between text-slate-300 text-sm">
              <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-300 text-sm">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? '🎉 FREE' : `$${order.shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-slate-300 text-sm">
              <span>Tax (10%)</span><span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white font-black text-base border-t border-purple-500/20 pt-2 mt-1">
              <span>Total</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  // Try all possible keys your login might have used
  const email = getEmailFromSession();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getMyOrdersAPI(email);
      if (response.data.success) {
        setOrders(response.data.orders);
      } else {
        setError(response.data.message || "Failed to load orders");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-4xl mx-auto">

          <button
            onClick={() => navigate('/products')}
            className="flex items-center gap-2 text-purple-300 hover:text-white mb-8 transition-colors duration-300"
          >
            <FaArrowLeft /> Back to Products
          </button>

          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-xl">
              <FaClipboardList className="text-white text-2xl" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                My Orders
              </h1>
              <p className="text-purple-300 text-sm">Track all your past purchases</p>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-24">
              <FaSpinner className="text-5xl text-purple-400 animate-spin mb-4" />
              <p className="text-purple-300 text-lg">Loading your orders...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center mb-6">
              <p className="text-red-300 font-bold mb-3">⚠️ {error}</p>
              <button
                onClick={fetchOrders}
                className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-5 py-2 rounded-xl font-bold hover:scale-105 transition-all"
              >
                Try Again
              </button>
            </div>
          )}

          {/* No orders */}
          {!loading && !error && orders.length === 0 && (
            <div className="text-center py-24">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-purple-500/20">
                <FaBoxOpen className="text-purple-400 text-4xl" />
              </div>
              <h2 className="text-white text-2xl font-bold mb-2">No orders yet</h2>
              <p className="text-purple-300 mb-8">You haven't placed any orders. Start shopping!</p>
              <button
                onClick={() => navigate('/products')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-bold hover:shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300 flex items-center gap-2 mx-auto"
              >
                <FaShoppingBag /> Browse Products
              </button>
            </div>
          )}

          {/* Orders list */}
          {!loading && !error && orders.length > 0 && (
            <>
              <p className="text-slate-400 text-sm mb-5">
                Showing <span className="text-white font-bold">{orders.length}</span> order{orders.length !== 1 ? 's' : ''} for{' '}
                <span className="text-purple-300 font-bold">{email}</span>
              </p>
              <div className="space-y-4">
                {orders.map(order => (
                  <OrderCard key={order._id} order={order} />
                ))}
              </div>
            </>
          )}

          {!loading && orders.length > 0 && (
            <div className="mt-10 text-center">
              <button
                onClick={() => navigate('/products')}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-xl font-bold hover:shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300 inline-flex items-center gap-2"
              >
                <FaShoppingBag /> Continue Shopping
              </button>
            </div>
          )}

        </div>
      </div>
      <Footer />
    </>
  );
}

export default MyOrders;