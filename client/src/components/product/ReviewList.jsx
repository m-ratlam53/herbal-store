import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { getReviews, addReview } from '../../services/reviewService.js';
import { useAuth } from '../../hooks/useAuth.js';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const PAGE = 4;

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return 'Today';
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

function Stars({ rating, size = 15 }) {
  const filled = Math.round(rating);
  return (
    <span className="stars-row" aria-label={`${rating} out of 5`} role="img">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <polygon
            points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
            fill={s <= filled ? 'var(--color-accent)' : 'none'}
            stroke={s <= filled ? 'var(--color-accent)' : '#d4c5a9'}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-picker" role="group" aria-label="Select rating">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          className={`star-pick-btn${(hover || value) >= s ? ' lit' : ''}`}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(s)}
          aria-label={`${s} star${s > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="review-card">
      <div className="review-card-top">
        <div className="review-card-left">
          <Stars rating={review.rating} size={14} />
          <div className="review-card-title">{review.title || 'Customer Review'}</div>
          <div className="review-card-author">
            {review.user?.name || 'Customer'}
            {' — '}
            <span className="verified-tag">Verified Buyer</span>
          </div>
        </div>
        <div className="review-card-date">{timeAgo(review.createdAt)}</div>
      </div>
      <p className="review-card-body">"{review.comment}"</p>
    </div>
  );
}

export default function ReviewList({ productId, avgRating = 0, reviewCount = 0 }) {
  const [reviews, setReviews]   = useState([]);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating]     = useState(5);
  const { user }                = useAuth();
  const { register, handleSubmit, reset } = useForm();

  const load = (p = 1, { append = false } = {}) =>
    getReviews(productId, { page: p, limit: PAGE }).then(({ data }) => {
      setReviews((prev) => (append ? [...prev, ...data.reviews] : data.reviews));
      setPage(data.page);
      setPages(data.pages);
    });

  useEffect(() => { load(1); }, [productId]);

  const onSubmit = async (values) => {
    try {
      await addReview(productId, { rating, comment: values.comment, title: values.title });
      toast.success('Review submitted');
      reset();
      setRating(5);
      setFormOpen(false);
      load(1);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not submit');
    }
  };

  return (
    <div className="reviews-wrap">
      <div className="reviews-layout">

        <aside className="reviews-sidebar">
          <h2 className="reviews-sidebar-title">The Feedback</h2>

          {reviewCount > 0 ? (
            <>
              <div className="reviews-avg">{avgRating.toFixed(1)}</div>
              <Stars rating={avgRating} size={22} />
              <p className="reviews-count">
                Based on {reviewCount} review{reviewCount !== 1 ? 's' : ''}
              </p>
            </>
          ) : (
            <p className="reviews-empty-hint">Be the first to share your experience</p>
          )}

          {user ? (
            <button
              type="button"
              className="reviews-write-btn"
              onClick={() => setFormOpen((o) => !o)}
            >
              {formOpen ? 'Cancel' : 'Write a Review'}
            </button>
          ) : (
            <Link to="/login" className="reviews-write-btn">Sign in to Review</Link>
          )}
        </aside>

        <div className="reviews-list-col">
          {reviews.length === 0 && !formOpen && (
            <p className="reviews-none-msg">
              No reviews yet. Share your experience and help others discover this product.
            </p>
          )}

          {reviews.map((r) => (
            <ReviewCard key={r._id} review={r} />
          ))}

          {page < pages && (
            <button
              type="button"
              className="load-more-btn"
              onClick={() => load(page + 1, { append: true })}
            >
              LOAD MORE EXPERIENCES
            </button>
          )}

          {formOpen && (
            <form onSubmit={handleSubmit(onSubmit)} className="review-form">
              <h3 className="review-form-title">Your Experience</h3>
              <div className="review-form-row">
                <span className="review-form-label">Rating</span>
                <StarPicker value={rating} onChange={setRating} />
              </div>
              <input
                {...register('title')}
                placeholder="Give your review a title"
                className="review-input"
              />
              <textarea
                {...register('comment', { required: true })}
                placeholder="Tell us about your experience with this product…"
                rows={4}
                className="review-input review-textarea"
              />
              <button type="submit" className="btn btn-primary review-submit-btn">
                Submit Review
              </button>
            </form>
          )}
        </div>
      </div>

      <style>{`
        .reviews-layout {
          display: grid;
          grid-template-columns: 180px 1fr;
          gap: 3rem;
          align-items: start;
        }
        @media (max-width: 699px) {
          .reviews-layout { grid-template-columns: 1fr; gap: 1.5rem; }
        }


        .reviews-sidebar-title {
          font-family: var(--font-display);
          font-size: 1.1rem;
          color: var(--color-accent);
          margin: 0 0 0.75rem;
          font-weight: 600;
        }
        .reviews-avg {
          font-family: var(--font-display);
          font-size: 3.5rem;
          font-weight: 700;
          color: var(--color-primary);
          line-height: 1;
          margin-bottom: 0.4rem;
        }
        .stars-row { display: inline-flex; gap: 2px; }
        .reviews-count {
          font-size: 0.82rem;
          color: var(--color-muted);
          margin: 0.5rem 0 1.25rem;
          line-height: 1.4;
        }
        .reviews-empty-hint {
          font-size: 0.85rem;
          color: var(--color-muted);
          line-height: 1.55;
          margin: 0 0 1.25rem;
        }
        .reviews-write-btn {
          display: inline-block;
          padding: 0.65rem 1.25rem;
          border: 1.5px solid var(--color-primary);
          border-radius: var(--radius-sm);
          background: none;
          color: var(--color-primary);
          font-size: 0.8rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          cursor: pointer;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
          white-space: nowrap;
        }
        .reviews-write-btn:hover {
          background: var(--color-primary);
          color: #fff;
        }


        .reviews-none-msg {
          font-size: 0.92rem;
          color: var(--color-muted);
          padding: 1.5rem 0;
          font-style: italic;
          border-top: 1px solid var(--border-light);
        }
        .review-card {
          padding: 1.35rem 0;
          border-bottom: 1px solid var(--border-light);
        }
        .review-card:first-child { border-top: 1px solid var(--border-light); }
        .review-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 0.75rem;
        }
        .review-card-title {
          font-family: var(--font-display);
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--color-primary);
          margin: 0.3rem 0 0.2rem;
        }
        .review-card-author {
          font-size: 0.8rem;
          color: var(--color-muted);
        }
        .verified-tag {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--color-accent);
        }
        .review-card-date {
          font-size: 0.78rem;
          color: var(--color-muted);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .review-card-body {
          margin: 0;
          font-size: 0.92rem;
          line-height: 1.8;
          color: var(--color-text);
          font-style: italic;
        }


        .load-more-btn {
          display: block;
          width: 100%;
          margin-top: 1.75rem;
          padding: 0.85rem;
          background: none;
          border: none;
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.2em;
          color: var(--color-primary);
          cursor: pointer;
          text-transform: uppercase;
          text-align: center;
          transition: color 0.2s;
        }
        .load-more-btn:hover { color: var(--color-accent); }


        .review-form {
          margin-top: 1.5rem;
          padding: 1.5rem;
          background: var(--color-bg);
          border: 1px solid var(--border-light);
          border-radius: var(--radius);
        }
        .review-form-title {
          font-family: var(--font-display);
          font-size: 1rem;
          margin: 0 0 1.25rem;
          color: var(--color-primary);
        }
        .review-form-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .review-form-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--color-muted);
          white-space: nowrap;
        }
        .star-picker { display: flex; gap: 4px; }
        .star-pick-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #d4c5a9;
          padding: 0;
          line-height: 1;
          transition: color 0.15s;
        }
        .star-pick-btn.lit { color: var(--color-accent); }
        .review-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-sm);
          font-family: var(--font-body);
          font-size: 0.92rem;
          color: var(--color-text);
          background: #fff;
          box-sizing: border-box;
          display: block;
          margin-bottom: 0.75rem;
        }
        .review-input:focus { outline: 2px solid var(--color-primary); outline-offset: -1px; }
        .review-textarea { min-height: 110px; resize: vertical; }
        .review-submit-btn { width: 100%; margin-top: 0.25rem; }
      `}</style>
    </div>
  );
}
