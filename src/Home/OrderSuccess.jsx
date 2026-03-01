import React, { useState } from "react";
import { FaShoppingCart, FaArrowLeft, FaCreditCard, FaSpinner, FaLock } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { createCheckoutSessionAPI } from "../services/allAPI";

function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();

  // Cart is passed via navigate("/ordersuccess", { state: { cart } }) in Products.jsx
  const { cart = [] } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // ── Price calculations ──────────────────────────────────────────────────────
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  // ── Pay Now: create Stripe session then redirect ────────────────────────────
  const handlePayNow = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await createCheckoutSessionAPI(cart);

      if (!response.data.success) {
        throw new Error(response.data.message || "Could not start payment");
      }

      // Redirect browser to Stripe hosted checkout page
      window.location.href = response.data.url;

    } catch (err) {
      console.error("Payment error:", err);
      const msg =
        err.response?.data?.message ||
        err.message ||
        "Something went wrong. Please try again.";
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  // ── Empty cart guard ────────────────────────────────────────────────────────
  if (cart.length === 0) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
          <div className="text-center">
            <FaShoppingCart className="text-6xl text-purple-400 mx-auto mb-4" />
            <h2 className="text-white text-2xl mb-2">Your cart is empty</h2>
            <p className="text-purple-300 mb-6">Add some products before checking out.</p>
            <button
              onClick={() => navigate('/products')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-bold hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              Browse Products
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-3xl mx-auto">

          {/* Back button */}
          <button
            onClick={() => navigate('/products')}
            className="flex items-center gap-2 text-purple-300 hover:text-white mb-8 transition-colors duration-300"
          >
            <FaArrowLeft /> Back to Products
          </button>

          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mb-8 text-center">
            Order Summary
          </h1>

          {/* Error banner */}
          {errorMsg && (
            <div className="bg-red-500/20 border border-red-500/40 rounded-xl p-4 mb-6 text-red-300 text-center font-medium">
              ⚠️ {errorMsg}
            </div>
          )}

          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl rounded-3xl p-8 border border-purple-500/20 shadow-2xl">

            {/* Cart items */}
            <h2 className="text-2xl font-bold text-white mb-6">Your Items</h2>
            <div className="space-y-4 mb-8 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'none' }}>
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-4 p-4 bg-slate-700/30 rounded-xl border border-purple-500/10 hover:border-purple-500/30 transition-colors"
                >
                  <img
                    src={item.image || 'https://via.placeholder.com/80x80?text=No+Image'}
                    alt={item.productName}
                    className="w-20 h-20 object-cover rounded-lg shadow-lg flex-shrink-0"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/80x80?text=No+Image'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-bold text-lg truncate">{item.productName}</h3>
                    {item.brand && <p className="text-purple-400 text-sm">{item.brand}</p>}
                    <p className="text-purple-300 text-sm mt-1">
                      ${item.price.toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-white font-bold text-xl flex-shrink-0">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            {/* Price breakdown */}
            <div className="space-y-3 border-t border-purple-500/20 pt-6 mb-6">
              <div className="flex justify-between text-purple-300 text-lg">
                <span>Subtotal</span>
                <span className="font-bold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-purple-300 text-lg">
                <span>Shipping</span>
                <span className="font-bold">{shipping === 0 ? '🎉 FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-purple-300 text-lg">
                <span>Tax (10%)</span>
                <span className="font-bold">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white text-2xl font-black border-t border-purple-500/20 pt-4">
                <span>Total</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Free shipping notice */}
            {subtotal > 50 && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-3 mb-6 text-green-400 text-center font-bold">
                🎉 You qualify for FREE shipping!
              </div>
            )}

            {/* Secure payment note */}
            <div className="flex items-center justify-center gap-2 text-purple-400 text-sm mb-6">
              <FaLock />
              <span>Payments secured by <strong className="text-purple-300">Stripe</strong> — your card is never stored on our servers.</span>
            </div>

            {/* Pay Now button */}
            <button
              onClick={handlePayNow}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-5 rounded-xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Redirecting to Stripe...
                </>
              ) : (
                <>
                  <FaCreditCard />
                  Pay Now · ${total.toFixed(2)}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default OrderSuccess;