import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { LazyMotion, domAnimation, MotionConfig } from 'framer-motion';
import App from './App.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from './context/WishlistContext.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import './styles/theme.css';
import './index.css';

const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
if (gaId) {
  window.dataLayer = window.dataLayer || [];
  function gtagFn() { window.dataLayer.push(arguments); }
  window.gtag = gtagFn;
  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: true });
}

const clarityId = import.meta.env.VITE_CLARITY_ID;
if (clarityId) {
  (function (c, l, a) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
  })(window, document, 'clarity');
}

function loadDeferredAnalytics() {
  if (gaId) {
    const script = document.createElement('script');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    script.async = true;
    document.head.appendChild(script);
  }
  if (clarityId) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${clarityId}`;
    document.head.appendChild(script);
  }
}

if (gaId || clarityId) {
  if (document.readyState === 'complete') {
    loadDeferredAnalytics();
  } else {
    window.addEventListener('load', () => {
      ('requestIdleCallback' in window ? window.requestIdleCallback : setTimeout)(loadDeferredAnalytics);
    });
  }
}

const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, observerOptions);

const observeElements = () => {
  document.querySelectorAll('.fade-in-up').forEach((el) => observer.observe(el));
};
observeElements();

const mutationObserver = new MutationObserver((mutations) => {
  for (const { addedNodes } of mutations) {
    for (const node of addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.classList.contains('fade-in-up')) observer.observe(node);
      node.querySelectorAll('.fade-in-up').forEach((el) => observer.observe(el));
    }
  }
});
mutationObserver.observe(document.body, { childList: true, subtree: true });

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
    <LazyMotion features={domAnimation} strict>
    <HelmetProvider>
      <BrowserRouter>
        <SettingsProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <ErrorBoundary>
                  <App />
                </ErrorBoundary>
                <Toaster
                  position="top-center"
                  toastOptions={{
                    duration: 3200,
                    style: {
                      fontFamily: 'var(--font-body), sans-serif',
                      borderRadius: 'var(--radius)',
                    },
                  }}
                />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </SettingsProvider>
      </BrowserRouter>
    </HelmetProvider>
    </LazyMotion>
    </MotionConfig>
  </React.StrictMode>
);
