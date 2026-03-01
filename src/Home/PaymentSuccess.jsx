import React, { useState, useEffect } from "react";
import { FaCheckCircle, FaTruck, FaSpinner, FaShoppingBag, FaClipboardList } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { confirmPaymentAPI } from "../services/allAPI";

function PaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const [status, setStatus]           = useState('loading');
  const [orderDetails, setOrderDetails] = useState(null);
  const [errorMsg, setErrorMsg]        = useState("");
  const [showConfetti, setShowConfetti] = useState(false);

  // Get customer email from sessionStorage (saved when user logged in)
  const customerEmail = sessionStorage.getItem('email') || sessionStorage.getItem('userEmail') || '';

  useEffect(() => {
    if (!sessionId) {
      setErrorMsg("No payment session found. If you completed a payment, check your email for confirmation.");
      setStatus('error');
      return;
    }
    verifyAndConfirm();
  }, [sessionId]);

  const verifyAndConfirm = async () => {
    try {
      setStatus('loading');

      // Confirm with backend: verify Stripe + reduce stock + save order
      const response = await confirmPaymentAPI(sessionId, customerEmail);

      if (!response.data.success) throw new Error(response.data.message || "Could not confirm payment");

      const estimatedDelivery = new Date();
      estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);

      setOrderDetails({
        orderNumber: response.data.orderNumber,
        orderDate: new Date().toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        }),
        estimatedDelivery: estimatedDelivery.toLocaleDateString('en-US', {
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        }),
      });

      setStatus('success');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);

    } catch (err) {
      console.error("Confirm payment error:", err);
      setErrorMsg(err.response?.data?.message || err.message || "Could not verify your payment. Please contact support.");
      setStatus('error');
    }
  };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (status === 'loading') {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center">
          <div className="text-center">
            <FaSpinner className="text-6xl text-green-400 animate-spin mx-auto mb-4" />
            <p className="text-white text-2xl font-bold mb-2">Confirming your payment...</p>
            <p className="text-green-300">Please wait, do not close this page.</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (status === 'error') {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 flex items-center justify-center p-4">
          <div className="text-center max-w-md bg-slate-800/80 rounded-3xl p-8 border border-yellow-500/30">
            <div className="text-6xl mb-4">⚠️</div>
            <h2 className="text-white text-2xl font-bold mb-3">Verification Issue</h2>
            <p className="text-yellow-300 mb-4">{errorMsg}</p>
            {sessionId && (
              <div className="bg-slate-700/50 rounded-xl p-3 mb-6 text-left">
                <p className="text-slate-400 text-xs font-bold mb-1">Reference ID (share with support)</p>
                <p className="text-slate-300 font-mono text-xs break-all">{sessionId}</p>
              </div>
            )}
            <button
              onClick={() => navigate('/products')}
              className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-bold hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
            >
              Continue Shopping
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  // ── Success ─────────────────────────────────────────────────────────────────
  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-900 py-12 px-4 relative overflow-hidden">

        {/* Confetti */}
        {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-50">
            {[...Array(60)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: `${6 + Math.random() * 8}px`,
                  height: `${6 + Math.random() * 8}px`,
                  left: `${Math.random() * 100}%`,
                  top: '-20px',
                  backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
                  animation: `confettiFall ${2.5 + Math.random() * 2}s linear ${Math.random() * 1.5}s forwards`,
                }}
              />
            ))}
          </div>
        )}

        <div className="max-w-2xl mx-auto relative z-10">

          {/* Success icon + heading */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full mb-6 shadow-2xl" style={{ animation: 'bounceSlow 2s ease-in-out infinite' }}>
              <FaCheckCircle className="text-white text-6xl" />
            </div>
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 mb-3">
              Payment Successful!
            </h1>
            <p className="text-green-300 text-xl font-semibold">Thank you for your purchase! 🎉</p>
            <p className="text-slate-400 mt-2">Your order has been confirmed and is being prepared.</p>
          </div>

          {/* Order details card */}
          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl rounded-3xl p-8 border border-green-500/20 shadow-2xl mb-6">

            {/* Order number + date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-green-500/10 rounded-2xl p-5 border border-green-500/20">
                <p className="text-green-400 text-xs font-bold uppercase tracking-wider mb-1">Order Number</p>
                <p className="text-white text-xl font-black">{orderDetails?.orderNumber}</p>
              </div>
              <div className="bg-green-500/10 rounded-2xl p-5 border border-green-500/20">
                <p className="text-green-400 text-xs font-bold uppercase tracking-wider mb-1">Order Date</p>
                <p className="text-white font-bold">{orderDetails?.orderDate}</p>
              </div>
            </div>

            {/* Delivery estimate */}
            <div className="bg-gradient-to-r from-emerald-500/10 to-green-500/10 border border-green-500/20 rounded-2xl p-6 mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <FaTruck className="text-green-400 text-xl" />
                </div>
                <div>
                  <p className="text-green-400 font-bold">Estimated Delivery</p>
                  <p className="text-white text-lg font-black">{orderDetails?.estimatedDelivery}</p>
                  <p className="text-slate-400 text-sm mt-1">Tracking info will be sent to your email.</p>
                </div>
              </div>
            </div>

            {/* Email receipt */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 mb-8 text-center">
              <p className="text-blue-300 text-sm">
                📧 A payment receipt has been sent to your email by <strong>Stripe</strong>.
              </p>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => navigate('/my-orders')}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-4 rounded-xl font-bold hover:shadow-2xl hover:shadow-green-500/50 transform hover:scale-105 transition-all duration-300"
              >
                <FaClipboardList /> My Orders
              </button>
              <button
                onClick={() => navigate('/products')}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-4 rounded-xl font-bold hover:shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 transition-all duration-300"
              >
                <FaShoppingBag /> Shop More
              </button>
              <button
                onClick={() => navigate('/')}
                className="bg-slate-700/50 text-white px-4 py-4 rounded-xl font-bold border-2 border-green-500/20 hover:border-green-500/50 hover:bg-slate-700/80 transform hover:scale-105 transition-all duration-300"
              >
                Home
              </button>
            </div>
          </div>

          <p className="text-center text-slate-500 text-sm">
            Need help?{' '}
            <a href="/contact" className="text-green-400 hover:text-green-300 underline">Contact Support</a>
          </p>
        </div>

        <style>{`
          @keyframes confettiFall {
            0%   { transform: translateY(0) rotate(0deg);    opacity: 1; }
            100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
          }
          @keyframes bounceSlow {
            0%, 100% { transform: translateY(0); }
            50%       { transform: translateY(-18px); }
          }
        `}</style>
      </div>
      <Footer />
    </>
  );
}

export default PaymentSuccess;