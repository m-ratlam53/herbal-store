import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { getPosts } from '../services/blogService.js';
import { SkeletonBlogGrid } from '../components/ui/Skeleton.jsx';
import JsonLd from '../components/seo/JsonLd.jsx';

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPosts({ limit: 12 })
      .then((res) => setPosts(res.data.posts || []))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Helmet>
        <title>Journal — Botanical Wisdom & Herbal Living | HerbStore</title>
        <meta name="description" content="Deep dives into ethnobotanical wisdom, artisan sourcing, and the art of living naturally with HerbStore herbal products." />
        <link rel="canonical" href="https://www.example.com/blog" />
        <meta property="og:title" content="Journal — Botanical Wisdom | HerbStore" />
        <meta property="og:description" content="Deep dives into ethnobotanical wisdom, artisan sourcing, and the art of living naturally." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.example.com/blog" />
        <meta property="og:image" content="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HerbStore" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@your-handle" />
        <meta name="twitter:title" content="Journal — Botanical Wisdom | HerbStore" />
        <meta name="twitter:description" content="Deep dives into ethnobotanical wisdom, artisan sourcing, and the art of living naturally." />
        <meta name="twitter:image" content="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200" />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Journal — Botanical Wisdom & Herbal Living',
        description: 'Deep dives into ethnobotanical wisdom, artisan sourcing, and the art of living naturally.',
        url: 'https://www.example.com/blog',
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.example.com' },
            { '@type': 'ListItem', position: 2, name: 'Journal', item: 'https://www.example.com/blog' },
          ],
        },
        publisher: {
          '@type': 'Organization',
          name: 'HerbStore',
          url: 'https://www.example.com',
          logo: { '@type': 'ImageObject', url: 'https://www.example.com/logo.svg' },
        },
      }} />

      <section
        className="section-pad"
        style={{
          background: 'linear-gradient(180deg, rgba(245,236,215,0.6) 0%, rgba(253,250,244,1) 45%, rgba(232,244,232,0.35) 100%)',
        }}
      >
        <div className="container" style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <p className="serif-accent" style={{ letterSpacing: '0.2em', fontStyle: 'italic' }}>
            THE LIVING ARCHIVE
          </p>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Journal</h1>
          <p className="text-muted" style={{ maxWidth: 640, margin: '0 auto' }}>
            Deep dives into ethnobotanical wisdom, artisan sourcing, and the art of living naturally.
          </p>
        </div>

        {loading ? (
          <div className="container"><SkeletonBlogGrid count={6} /></div>
        ) : posts.length === 0 ? (
          <div className="container" style={{ textAlign: 'center', padding: '3rem 0' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-beige)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ margin: '0 auto 1rem' }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>Stories coming soon</h2>
            <p className="text-muted">Our first journal entries are being written. Check back shortly.</p>
          </div>
        ) : (
          <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.25rem' }}>
            {posts.map((p) => (
              <Link key={p._id} to={`/blog/${p.slug}`} className="card-surface" style={{ overflow: 'hidden' }}>
                <img
                  src={p.coverImage?.url || 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80'}
                  alt={p.title}
                  width={800}
                  height={180}
                  loading="lazy"
                  style={{ width: '100%', height: 180, objectFit: 'cover' }}
                />
                <div style={{ padding: '1rem' }}>
                  {p.category && (
                    <span style={{ fontSize: '0.7rem', letterSpacing: '0.08em', color: 'var(--color-primary)' }}>
                      {p.category}
                    </span>
                  )}
                  <h2 style={{ margin: '0.35rem 0', fontSize: '1rem' }}>{p.title}</h2>
                  {p.excerpt && (
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                      {p.excerpt}
                    </p>
                  )}
                  <span style={{ fontWeight: 600, color: 'var(--color-primary)' }}>Read more →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
