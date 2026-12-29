import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useWishlist } from '../hooks/useWishlist.js';
import ProductCard from '../components/product/ProductCard.jsx';
import Loader from '../components/ui/Loader.jsx';

export default function Wishlist() {
  const { ids } = useWishlist();
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api
      .get('/api/wishlist')
      .then(({ data }) => setAllProducts(data.products || []))
      .catch((err) => { if (err.response?.status === 401) navigate('/login'); })
      .finally(() => setLoading(false));
  }, [ids.length, navigate]);

  const products = allProducts.filter((p) => ids.includes(String(p._id)));

  return (
    <>
      <Helmet>
        <title>My Wishlist | HerbStore</title>
        <meta name="description" content="Your saved botanical essentials — ready when you are." />
      </Helmet>

      <section className="section-pad">
        <div className="container">
          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ marginBottom: '0.35rem' }}>My Wishlist</h1>
            <p className="text-muted">
              {products.length > 0
                ? `${products.length} item${products.length > 1 ? 's' : ''} saved`
                : 'Your saved botanical essentials.'}
            </p>
          </div>

          {loading ? (
            <Loader />
          ) : products.length === 0 ? (
            <div
              className="card-surface"
              style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: 480, margin: '0 auto' }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>♡</div>
              <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                Nothing saved yet
              </h2>
              <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                Tap the heart on any product to save it here for later.
              </p>
              <Link to="/shop" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
                Browse Products
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                gap: '1.25rem',
              }}
            >
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
