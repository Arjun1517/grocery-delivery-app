import { useState } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const FAQS = [
  { q: 'How long does delivery take?', a: 'Standard delivery takes 2–4 hours. Express delivery is available in select areas for under 60 minutes.' },
  { q: 'What is the minimum order value?', a: 'There is no minimum order. Free delivery applies on orders above ₹499.' },
  { q: 'Can I cancel or modify my order?', a: 'Orders can be cancelled within 5 minutes of placement. After that, please contact our support team.' },
  { q: 'Are the products fresh?', a: 'Yes. We source directly from local farms and suppliers daily. Every product carries a freshness guarantee.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, credit/debit cards, net banking, and cash on delivery.' },
  { q: 'How do I track my order?', a: 'After placing an order, go to My Orders and click "Track Order" to see real-time status updates.' },
  { q: 'What is your return policy?', a: 'You can request a return or refund within 24 hours of delivery for damaged or incorrect items.' },
  { q: 'Is my payment information secure?', a: 'Yes. All payments are processed via Razorpay, which is PCI-DSS compliant. We never store card details.' },
];

const FAQPage = () => {
  const [open, setOpen] = useState(null);
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xs">G</span>
          </div>
          <span className="font-bold text-gray-900">GreenCart</span>
        </Link>
        <Link to="/" className="text-sm text-gray-500 hover:text-green-600">← Back to Home</Link>
      </nav>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Frequently Asked Questions</h1>
        <p className="text-gray-500 mb-10">Everything you need to know about GreenCart.</p>

        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex justify-between items-center px-5 py-4 text-left bg-white hover:bg-gray-50 transition"
              >
                <span className="font-medium text-gray-800 text-sm">{faq.q}</span>
                <span className="text-gray-400 text-lg">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && (
                <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-10 bg-green-50 border border-green-200 rounded-xl p-6 text-center">
          <p className="text-gray-700 font-medium mb-2">Still have questions?</p>
          <Link to="/contact" className="text-green-600 font-semibold text-sm hover:underline">Contact our support team →</Link>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default FAQPage;
