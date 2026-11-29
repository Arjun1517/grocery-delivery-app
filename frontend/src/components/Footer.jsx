import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="flex flex-col items-center justify-center w-full mt-18 py-10 bg-gradient-to-b from-emerald-100/10 to-emerald-200">
      {/* Logo */}
      <div className="flex items-center">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-2">
          <span className="text-white font-bold text-sm">G</span>
        </div>
        <span className="font-bold text-gray-900 text-lg">GreenCart</span>
      </div>

      {/* Links Grid */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl px-4">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Quick Links</h3>
          <ul className="space-y-2 text-xs text-gray-600">
            <li><Link to="/" className="hover:text-primary transition">Home</Link></li>
            <li><Link to="/products" className="hover:text-primary transition">All Products</Link></li>
            <li><Link to="/contact" className="hover:text-primary transition">Contact Us</Link></li>
            <li><Link to="/faqs" className="hover:text-primary transition">FAQs</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Need help?</h3>
          <ul className="space-y-2 text-xs text-gray-600">
            <li><Link to="/delivery-info" className="hover:text-primary transition">Delivery Info</Link></li>
            <li><Link to="/refund-policy" className="hover:text-primary transition">Returns & Refunds</Link></li>
            <li><a href="#" className="hover:text-primary transition">Payment Methods</a></li>
            <li><Link to="/contact" className="hover:text-primary transition">Contact Us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Company</h3>
          <ul className="space-y-2 text-xs text-gray-600">
            <li><a href="#" className="hover:text-primary transition">About Us</a></li>
            <li><a href="#" className="hover:text-primary transition">Careers</a></li>
            <li><a href="#" className="hover:text-primary transition">Blog</a></li>
            <li><a href="#" className="hover:text-primary transition">Press</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-sm mb-3">Follow Us</h3>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 font-bold text-sm cursor-not-allowed opacity-50">Instagram</span>
            <span className="text-gray-600 font-bold text-sm cursor-not-allowed opacity-50">Facebook</span>
            <span className="text-gray-600 font-bold text-sm cursor-not-allowed opacity-50">Twitter</span>
            <span className="text-gray-600 font-bold text-sm cursor-not-allowed opacity-50">LinkedIn</span>
            <span className="text-gray-600 font-bold text-sm cursor-not-allowed opacity-50">YouTube</span>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <p className="mt-8 text-center text-sm text-gray-700">
        Copyright © 2025
        <a href="#" className="underline hover:text-primary ml-1">GreenCart</a>
        . All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
