import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, lazy, Suspense, useEffect } from 'react';
import AnnouncementBar from './components/layout/AnnouncementBar.jsx';
import MarqueeStrip from './components/layout/MarqueeStrip.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import CartDrawer from './components/cart/CartDrawer.jsx';
import Loader from './components/ui/Loader.jsx';
import { useAuth } from './hooks/useAuth.js';
import { useSettings } from './context/SettingsContext.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Shop = lazy(() => import('./pages/Shop.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const ResetPassword  = lazy(() => import('./pages/ResetPassword.jsx'));
const VerifyEmail    = lazy(() => import('./pages/VerifyEmail.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Blog = lazy(() => import('./pages/Blog.jsx'));
const BlogPost = lazy(() => import('./pages/BlogPost.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Wishlist = lazy(() => import('./pages/Wishlist.jsx'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.jsx'));
const TermsOfService = lazy(() => import('./pages/TermsOfService.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts.jsx'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers.jsx'));
const AdminBlog = lazy(() => import('./pages/admin/AdminBlog.jsx'));
const AdminSiteContent = lazy(() => import('./pages/admin/AdminSiteContent.jsx'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings.jsx'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories.jsx'));
const AdminMediaLibrary = lazy(() => import('./pages/admin/AdminMediaLibrary.jsx'));
const AdminAboutContent = lazy(() => import('./pages/admin/AdminAboutContent.jsx'));
const AdminContactMessages = lazy(() => import('./pages/admin/AdminContactMessages.jsx'));
const AdminDashboardAnalytics = lazy(() => import('./pages/admin/AdminDashboardAnalytics.jsx'));
const AdminSearchManagement = lazy(() => import('./pages/admin/AdminSearchManagement.jsx'));
const AdminAuditLogs = lazy(() => import('./pages/admin/AdminAuditLogs.jsx'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader />;
  if (!user || user.role !== 'admin') return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function WhatsAppButton({ number }) {
  const { pathname } = useLocation();
  const waNumber = number || import.meta.env.VITE_WHATSAPP_NUMBER || '910000000000';
  const isProductPage = pathname.startsWith('/product/');
  const isCheckoutPage = pathname === '/checkout';

  return (
    <>
      <a
        href={`https://wa.me/${waNumber}?text=Hi!%20I%20need%20help%20with%20my%20order`}
        target="_blank"
        rel="noreferrer"
        className="wa-float-btn"
        aria-label="Chat with us on WhatsApp"
        style={{
          position: 'fixed',
          bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
          right: 24,
          zIndex: 9999,
          background: '#25D366',
          borderRadius: '50%',
          width: 52,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(37,211,102,0.4)',
          transition: 'transform 0.2s ease',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.1)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      >
        <svg width="26" height="26" viewBox="0 0 32 32" fill="#fff" aria-hidden="true">
          <path d="M16 3C9.373 3 4 8.373 4 15c0 2.385.672 4.61 1.84 6.5L4 29l7.67-1.79A11.9 11.9 0 0016 27c6.627 0 12-5.373 12-12S22.627 3 16 3zm6.196 16.594c-.27.75-1.35 1.37-1.86 1.46-.48.09-1.1.13-1.78-.15-.41-.17-.95-.39-1.64-.76-2.89-1.25-4.76-4.17-4.9-4.37-.14-.2-1.17-1.56-1.17-2.98 0-1.42.75-2.12 1.01-2.41.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.6.83 2.09.91 2.24.08.15.13.32.02.52-.11.2-.17.32-.33.49-.16.17-.34.38-.48.51-.16.16-.33.34-.14.66.19.32.84 1.38 1.8 2.23 1.24 1.11 2.28 1.46 2.6 1.62.32.16.51.14.7-.08.19-.22.78-.91.99-1.22.21-.31.42-.26.71-.15.29.11 1.84.87 2.16 1.03.32.16.53.24.61.37.08.13.08.75-.19 1.48z" />
        </svg>
      </a>
      {isProductPage && (
        <style>{`
          @media (max-width: 899px) {
            .wa-float-btn {
              bottom: calc(130px + env(safe-area-inset-bottom, 0px)) !important;
            }
          }
        `}</style>
      )}
      {isCheckoutPage && (
        <style>{`
          .wa-float-btn { display: none !important; }
        `}</style>
      )}
    </>
  );
}

function ClarityPrivacyGuard() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.clarity !== 'function') return;
    const isSensitive = pathname.startsWith('/admin') || pathname.startsWith('/account');
    window.clarity(isSensitive ? 'stop' : 'start');
  }, [pathname]);
  return null;
}

function AppRoutes({ cartOpen, setCartOpen }) {
  const location = useLocation();
  const hideChrome = location.pathname.startsWith('/admin');
  const { settings } = useSettings();

  return (
    <div className="page-wrap">
      <ScrollToTop />
      <ClarityPrivacyGuard />
      <a href="#main-content" className="skip-to-content">Skip to main content</a>
      {!hideChrome && <AnnouncementBar />}
      {!hideChrome && <MarqueeStrip />}
      {!hideChrome && <Navbar onOpenCart={() => setCartOpen(true)} />}
      <main id="main-content" key={location.pathname} className="page-enter">
          <Suspense fallback={<Loader />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/verify-email/:token" element={<VerifyEmail />} />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <Account />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist />
                  </ProtectedRoute>
                }
              />
              <Route path="/about" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />

              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="analytics" element={<AdminDashboardAnalytics />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="media" element={<AdminMediaLibrary />} />
                <Route path="blog" element={<AdminBlog />} />
                <Route path="site-content" element={<AdminSiteContent />} />
                <Route path="about-content" element={<AdminAboutContent />} />
                <Route path="contact-messages" element={<AdminContactMessages />} />
                <Route path="search-management" element={<AdminSearchManagement />} />
                <Route path="audit-logs" element={<AdminAuditLogs />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
      </main>
      {!hideChrome && <Footer />}
      {!hideChrome && <WhatsAppButton number={settings.whatsappNumber} />}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div aria-live="polite" aria-atomic="true" className="sr-only" id="cart-announcer" />
    </div>
  );
}

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  return <AppRoutes cartOpen={cartOpen} setCartOpen={setCartOpen} />;
}
