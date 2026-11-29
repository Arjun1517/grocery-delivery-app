import { Link } from 'react-router-dom';
import Footer from '../components/Footer';

const DeliveryInfoPage = () => (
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
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery Information</h1>
      <p className="text-gray-500 mb-10">Everything you need to know about how we deliver.</p>

      {[
        {
          title: '🚚 Delivery Times',
          items: [
            'Standard delivery: 2–4 hours after order placement',
            'Express delivery: Under 60 minutes (select areas)',
            'Scheduled delivery: Choose your preferred time slot',
          ],
        },
        {
          title: '💸 Delivery Charges',
          items: [
            'Free delivery on orders above ₹499',
            'Flat ₹49 delivery fee on orders below ₹499',
            'Express delivery: Additional ₹29 charge',
          ],
        },
        {
          title: '📍 Service Areas',
          items: [
            'Currently serving Bangalore, Mumbai, Delhi, Chennai, Hyderabad',
            'More cities being added regularly',
            'Enter your pincode on the app to check availability',
          ],
        },
        {
          title: '📦 Packaging',
          items: [
            'All items are packed in eco-friendly packaging',
            'Cold items are delivered in insulated bags',
            'Fragile items receive extra protective packaging',
          ],
        },
      ].map(section => (
        <div key={section.title} className="mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">{section.title}</h2>
          <ul className="space-y-2">
            {section.items.map(item => (
              <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="text-green-500 mt-0.5">•</span> {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <Footer />
  </div>
);

export default DeliveryInfoPage;
