import { useState } from 'react';
import { imgUrl, imgSrcSet } from '../../utils/imageUrl.js';

export default function ProductGallery({ images = [], name }) {
  const list = images.length ? images : [{ url: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80' }];
  const [active, setActive] = useState(0);
  const main = imgUrl(list[active]?.url, 800);
  const mainWebP = imgSrcSet(list[active]?.url, [400, 600, 800, 1200]);

  const handleImgError = (e) => {
    e.target.onerror = null;
    e.target.src = 'https://placehold.co/800x800?text=Image+Unavailable';
  };

  return (
    <div className="gallery-wrap">

      {list.length > 1 && (
        <div className="gallery-thumbs" role="listbox" aria-label="Product images">
          {list.map((im, idx) => (
            <button
              key={im.url || idx}
              type="button"
              role="option"
              aria-selected={active === idx}
              aria-label={`View image ${idx + 1}`}
              onClick={() => setActive(idx)}
              className={`gallery-thumb-btn${active === idx ? ' active' : ''}`}
            >
              <img
                src={imgUrl(im.url, 128)}
                alt=""
                aria-hidden="true"
                onError={handleImgError}
                loading="lazy"
                decoding="async"
                width="72"
                height="72"
              />
            </button>
          ))}
        </div>
      )}

      <div className="gallery-main-wrap">
        <picture>
          {mainWebP && (
            <source
              type="image/webp"
              srcSet={mainWebP}
              sizes="(max-width: 899px) 100vw, 45vw"
            />
          )}
          <img
            src={main}
            alt={name}
            className="gallery-main-img"
            onError={handleImgError}
            fetchpriority="high"
            loading="eager"
            decoding="async"
            width="800"
            height="800"
          />
        </picture>
      </div>

      <style>{`
        .gallery-wrap {
          display: flex;
          gap: 0.75rem;
          align-items: flex-start;
        }
        .gallery-thumbs {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex-shrink: 0;
          max-height: 480px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: var(--color-beige) transparent;
        }
        .gallery-thumbs::-webkit-scrollbar { width: 4px; }
        .gallery-thumbs::-webkit-scrollbar-thumb { background: var(--color-beige); border-radius: 4px; }
        .gallery-thumb-btn {
          width: 72px;
          height: 72px;
          flex-shrink: 0;
          border-radius: var(--radius-sm);
          overflow: hidden;
          border: 2px solid transparent;
          background: #f9f6f1;
          padding: 0;
          cursor: pointer;
          transition: border-color 0.2s;
        }
        .gallery-thumb-btn.active {
          border-color: var(--color-primary);
        }
        .gallery-thumb-btn:hover:not(.active) {
          border-color: var(--color-beige);
        }
        .gallery-thumb-btn img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .gallery-main-wrap {
          flex: 1;
          min-width: 0;
          border-radius: var(--radius);
          overflow: hidden;
          box-shadow: var(--shadow);
          background: #f9f6f1;
        }
        .gallery-main-img {
          width: 100%;
          height: auto;
          display: block;
          max-height: 580px;
          object-fit: contain;
        }
        @media (max-width: 899px) {
          .gallery-wrap { flex-direction: column; }
          .gallery-thumbs {
            order: 2;
            flex-direction: row;
            flex-wrap: nowrap;
            max-height: none;
            overflow-x: auto;
            overflow-y: hidden;
            width: 100%;
            padding-bottom: 4px;
          }
          .gallery-main-wrap {
            order: 1;
            width: 100%;
          }
          .gallery-main-img {
            max-height: 55vw;
          }
        }
      `}</style>
    </div>
  );
}
