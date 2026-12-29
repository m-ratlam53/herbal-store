import toast from 'react-hot-toast';
import { useWishlist } from '../../hooks/useWishlist.js';

function HeartIcon({ filled }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? '#c0392b' : 'none'} stroke={filled ? '#c0392b' : 'currentColor'} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

export default function WishlistButton({ product }) {
  const { has, toggle } = useWishlist();
  const isWished = has(product._id);

  const handleClick = () => {
    toggle(product._id);
    toast.success(isWished ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <div className="wishlist-btn-wrap">
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isWished}
        aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
        className={`icon-circle-btn wishlist-trigger-btn${isWished ? ' active' : ''}`}
      >
        <HeartIcon filled={isWished} />
      </button>

      <style>{`
        .wishlist-btn-wrap {
          display: inline-block;
          flex-shrink: 0;
        }
        .wishlist-trigger-btn:hover {
          border-color: #c0392b;
          color: #c0392b;
        }
        .wishlist-trigger-btn.active {
          border-color: #c0392b;
          color: #c0392b;
        }
      `}</style>
    </div>
  );
}
