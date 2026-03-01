import React, { useEffect, useState } from "react";
import { FaTimesCircle, FaRedo, FaArrowLeft, FaExclamationTriangle } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";

function PaymentError() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id'); // Stripe passes this even on cancel

  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Slight delay so the card animates in
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-950 to-slate-900 py-12 px-4">
        <div className="max-w-2xl mx-auto">

          {/* Back button */}
          <button
            onClick={() => navigate('/products')}
            className="flex items-center gap-2 text-red-300 hover:text-white mb-8 transition-colors duration-300"
          >
            <FaArrowLeft /> Back to Products
          </button>

          {/* Title */}
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-400 mb-8 text-center">
            Payment Failed
          </h1>

          {/* Card */}
          <div
            className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl rounded-3xl p-8 border border-red-500/20 shadow-2xl transition-all duration-500"
            style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(16px)' }}
          >
            {/* Icon + message */}
            <div className="text-center mb-8">
              <div
                className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-red-500 to-pink-500 rounded-full mb-6 shadow-xl"
                style={{ animation: 'shake 0.6s ease-in-out' }}
              >
                <FaTimesCircle className="text-white text-5xl" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-3">Payment Not Completed</h2>
              <p className="text-red-300 text-lg">
                Don't worry — you have <span className="font-bold text-white">not been charged</span>.
              </p>
            </div>

            {/* Why it failed */}
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 mb-8">
              <div className="flex items-start gap-3">
                <FaExclamationTriangle className="text-red-400 text-xl flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-300 font-bold mb-3">Common reasons this happens:</p>
                  <ul className="space-y-2 text-red-200 text-sm">
                    {[
                      "Payment was cancelled before completing",
                      "Card was declined by the bank",
                      "Insufficient funds on the card",
                      "Incorrect card details entered",
                      "Card expired or not supported",
                    ].map((reason, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Session reference */}
            {sessionId && (
              <div className="bg-slate-700/30 rounded-xl p-4 mb-8 border border-slate-600/30">
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Reference ID</p>
                <p className="text-slate-300 font-mono text-xs break-all">{sessionId}</p>
                <p className="text-slate-500 text-xs mt-1">Share this with support if you need help.</p>
              </div>
            )}

            {/* Action buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/products')}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-4 rounded-xl font-bold hover:shadow-2xl hover:shadow-red-500/40 transform hover:scale-105 transition-all duration-300"
              >
                <FaRedo /> Try Again
              </button>
              <button
                onClick={() => navigate('/')}
                className="bg-slate-700/50 text-white px-6 py-4 rounded-xl font-bold border-2 border-red-500/20 hover:border-red-500/50 hover:bg-slate-700/80 transform hover:scale-105 transition-all duration-300"
              >
                Go to Home
              </button>
            </div>

            <p className="text-center text-slate-500 text-sm mt-6">
              Need help?{' '}
              <a href="/contact" className="text-red-400 hover:text-red-300 underline">Contact Support</a>
            </p>
          </div>
        </div>

        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            15%, 45%, 75% { transform: translateX(-6px); }
            30%, 60%, 90% { transform: translateX(6px); }
          }
        `}</style>
      </div>
      <Footer />
    </>
  );
}

export default PaymentError;