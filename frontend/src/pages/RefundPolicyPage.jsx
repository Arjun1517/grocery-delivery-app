import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const RefundPolicyPage = () => (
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

    <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-12 prose prose-sm prose-gray max-w-none">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Return & Refund Policy</h1>
      <p className="text-gray-500 mb-10">Last updated: January 2025</p>

      {[
        { title: 'Our Freshness Guarantee', body: 'If any product you receive is damaged, spoiled, or not as described, we will provide a full refund or replacement at no extra cost.' },
        { title: 'Return Eligibility', body: 'Returns must be requested within 24 hours of delivery. Contact support with your order number and a photo of the issue. Items must be in original condition (or visibly damaged).' },
        { title: 'Refund Process', body: 'Approved refunds are processed within 3–5 business days to your original payment method. UPI refunds are typically instant. Card refunds may take 5–7 days depending on your bank.' },
        { title: 'Non-Returnable Items', body: 'Fresh produce consumed or used cannot be returned. Perishable items (dairy, meat) are eligible only if reported immediately upon delivery.' },
        { title: 'How to Request a Refund', body: 'Go to My Orders → Select the order → Click "Report Issue". Alternatively, contact our support team at support@greencart.com or call +91 98765 43210.' },
      ].map(section => (
        <div key={section.title} className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">{section.title}</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{section.body}</p>
        </div>
      ))}
    </div>
    <Footer />
  </div>
);

export default RefundPolicyPage;
