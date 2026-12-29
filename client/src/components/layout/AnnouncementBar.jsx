import { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import api from '../../services/api.js';

const DEFAULT_MESSAGES = [
  '🚚 Free Shipping on Orders Above ₹720',
  '🌿 Crafted with Traditional Herbal Wisdom',
  '🇮🇳 Made in India • FSSAI Registered • Premium Herbal Wellness',
];

export default function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(
    () => !localStorage.getItem('announcementDismissed'),
  );
  const [messages, setMessages] = useState(DEFAULT_MESSAGES);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const { data } = await api.get('/api/site-content');
        if (data?.announcementBar) {
          if (!data.announcementBar.isActive) {
            setIsVisible(false);
            return;
          }
          if (data.announcementBar.messages?.length > 0) {
            setMessages(data.announcementBar.messages);
          }
        }
      } catch (err) {
      }
    };
    fetchContent();
  }, []);

  useEffect(() => {
    if (messages.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [messages]);

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('announcementDismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div
      className="announcement-bar"
      style={{
        background: '#1B4332',
        color: '#fff',
        fontSize: '13px',
        position: 'relative',
        overflow: 'hidden',
        height: '36px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1001,
      }}
    >
      <div style={{ width: '100%', maxWidth: '1200px', padding: '0 40px', textAlign: 'center' }}>
        <AnimatePresence mode="wait">
          <m.div
            key={index}
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            style={{ fontWeight: 500, color: '#fff', background: '#1B4332' }}
          >
            {messages[index]}
          </m.div>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss announcement"
        style={{
          position: 'absolute',
          right: '8px',
          background: 'none',
          color: '#fff',
          fontSize: '16px',
          lineHeight: 1,
          padding: '8px',
          opacity: 0.75,
          minWidth: 36,
          minHeight: 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.75'; e.currentTarget.style.background = 'none'; }}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}
