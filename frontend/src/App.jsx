import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';

// Customer pages
import Login         from './pages/Login';
import Register      from './pages/Register';
import Home          from './pages/Home';
import Products      from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart          from './pages/Cart';
import Checkout      from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import MyOrders      from './pages/MyOrders';
import MyAccount     from './pages/MyAccount';

// Seller pages
import SellerLogin      from './pages/SellerLogin';
import SellerDashboard  from './pages/SellerDashboard';
import SellerAddProduct from './pages/SellerAddProduct';
import SellerProducts   from './pages/SellerProducts';
import SellerOrders     from './pages/SellerOrders';

// Info pages
import ContactPage       from './pages/ContactPage';
import FAQPage           from './pages/FAQPage';
import DeliveryInfoPage  from './pages/DeliveryInfoPage';
import RefundPolicyPage  from './pages/RefundPolicyPage';

const USER_ROUTE = (el) => (
  <ProtectedRoute allowedRoles={['USER']}>
    <ErrorBoundary>{el}</ErrorBoundary>
  </ProtectedRoute>
);

const SELLER_ROUTE = (el) => (
  <ProtectedRoute allowedRoles={['SELLER']}>
    <ErrorBoundary>{el}</ErrorBoundary>
  </ProtectedRoute>
);

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <CartProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: '#fff',
                  color: '#1a1a1a',
                  padding: '14px 16px',
                  borderRadius: '10px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
                  fontSize: '14px',
                },
                success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
                error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
              }}
            />

            <Routes>
              {/* ── Public ───────────────────────────── */}
              <Route path="/login"        element={<Login />} />
              <Route path="/register"     element={<Register />} />
              <Route path="/seller/login" element={<SellerLogin />} />

              {/* Info pages — public */}
              <Route path="/contact"         element={<ContactPage />} />
              <Route path="/faqs"            element={<FAQPage />} />
              <Route path="/delivery-info"   element={<DeliveryInfoPage />} />
              <Route path="/refund-policy"   element={<RefundPolicyPage />} />

              {/* ── Customer (USER) ──────────────────── */}
              <Route path="/"              element={USER_ROUTE(<Home />)} />
              <Route path="/home"          element={USER_ROUTE(<Home />)} />
              <Route path="/products"      element={USER_ROUTE(<Products />)} />
              <Route path="/products/:id"  element={USER_ROUTE(<ProductDetail />)} />
              <Route path="/cart"          element={USER_ROUTE(<Cart />)} />
              <Route path="/checkout"      element={USER_ROUTE(<Checkout />)} />
              <Route path="/my-orders"     element={USER_ROUTE(<MyOrders />)} />
              <Route path="/orders/:orderId" element={USER_ROUTE(<OrderTracking />)} />
              <Route path="/my-account"    element={USER_ROUTE(<MyAccount />)} />

              {/* ── Seller (SELLER) ──────────────────── */}
              <Route path="/seller"              element={<Navigate to="/seller/dashboard" replace />} />
              <Route path="/seller/dashboard"    element={SELLER_ROUTE(<SellerDashboard />)} />
              <Route path="/seller/add-product"  element={SELLER_ROUTE(<SellerAddProduct />)} />
              <Route path="/seller/products"     element={SELLER_ROUTE(<SellerProducts />)} />
              <Route path="/seller/orders"       element={SELLER_ROUTE(<SellerOrders />)} />

              {/* ── Catch-all ────────────────────────── */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
