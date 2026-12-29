import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { trackProductShare } from '../../services/analytics.js';

function ShareIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>;
}
function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}
function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function LinkIcon() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
}

const hasNativeShare =
  typeof navigator !== 'undefined' &&
  typeof navigator.share === 'function' &&
  typeof window !== 'undefined' &&
  window.matchMedia?.('(pointer: coarse)').matches;

export default function ShareButton({ product }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `Check out ${product.name} on HerbStore`;

  const handleClick = async () => {
    if (!hasNativeShare) {
      setOpen((v) => !v);
      return;
    }
    try {
      await navigator.share({ title: product.name, text: shareText, url: shareUrl });
      trackProductShare(product, 'native');
    } catch (err) {
      if (err?.name !== 'AbortError') setOpen(true);
    }
  };

  const openChannel = (url, platform) => {
    window.open(url, '_blank', 'noopener,noreferrer');
    trackProductShare(product, platform);
    setOpen(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Link copied');
      trackProductShare(product, 'copy_link');
    } catch {
      toast.error('Could not copy link');
    }
    setOpen(false);
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  return (
    <div ref={wrapRef} className="share-btn-wrap">
      <button
        type="button"
        onClick={handleClick}
        aria-label="Share this product"
        aria-haspopup={hasNativeShare ? undefined : 'menu'}
        aria-expanded={hasNativeShare ? undefined : open}
        className="icon-circle-btn share-trigger-btn"
      >
        <ShareIcon />
      </button>

      {!hasNativeShare && open && (
        <div role="menu" aria-label="Share options" className="share-menu">
          <button type="button" role="menuitem" className="share-menu-item" onClick={() => openChannel(waUrl, 'whatsapp')}>
            <WhatsAppIcon /> WhatsApp
          </button>
          <button type="button" role="menuitem" className="share-menu-item" onClick={() => openChannel(fbUrl, 'facebook')}>
            <FacebookIcon /> Facebook
          </button>
          <button type="button" role="menuitem" className="share-menu-item" onClick={() => openChannel(xUrl, 'x')}>
            <XIcon /> X
          </button>
          <button type="button" role="menuitem" className="share-menu-item" onClick={copyLink}>
            <LinkIcon /> Copy Link
          </button>
        </div>
      )}

      <style>{`
        .share-btn-wrap {
          position: relative;
          display: inline-block;
          flex-shrink: 0;
        }
        .share-trigger-btn:hover {
          border-color: var(--color-primary);
          color: var(--color-primary);
        }
        .share-menu {
          position: absolute;
          top: calc(100% + 0.5rem);
          right: 0;
          z-index: var(--z-dropdown);
          background: #fff;
          border-radius: var(--radius-sm);
          box-shadow: var(--shadow-md);
          border: 1px solid var(--border-light);
          padding: 0.4rem;
          display: grid;
          gap: 0.15rem;
          min-width: 170px;
        }
        .share-menu-item {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.55rem 0.65rem;
          border-radius: var(--radius-xs);
          background: transparent;
          color: var(--color-text);
          font-size: 0.85rem;
          font-weight: 600;
          text-align: left;
          width: 100%;
        }
        .share-menu-item:hover {
          background: var(--color-beige-light);
        }
      `}</style>
    </div>
  );
}
