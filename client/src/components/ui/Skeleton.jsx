const pulse = `
  @keyframes skeleton-pulse {
    0%   { opacity: 1; }
    50%  { opacity: 0.45; }
    100% { opacity: 1; }
  }
  .skeleton-base {
    background: linear-gradient(135deg, #e8e0d0 0%, #ede8de 50%, #e8e0d0 100%);
    border-radius: 6px;
    animation: skeleton-pulse 1.6s ease-in-out infinite;
  }
`;

function Box({ width = '100%', height = 16, radius = 6, style = {} }) {
  return (
    <div
      className="skeleton-base"
      style={{ width, height, borderRadius: radius, flexShrink: 0, ...style }}
    />
  );
}

export function SkeletonProductCard() {
  return (
    <article
      style={{
        background: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid #E8E0D0',
      }}
    >
      <style>{pulse}</style>
      <div
        className="skeleton-base"
        style={{ aspectRatio: '1/1', width: '100%', borderRadius: 0 }}
      />
      <div style={{ padding: '1rem' }}>
        <Box height={14} width="80%" style={{ marginBottom: 8 }} />
        <Box height={12} width="50%" style={{ marginBottom: 12 }} />
        <Box height={20} width="40%" />
      </div>
    </article>
  );
}

export function SkeletonProductGrid({ count = 6 }) {
  return (
    <>
      <style>{pulse}</style>
      <div className="product-grid">
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonProductCard key={i} />
        ))}
      </div>
    </>
  );
}

export function SkeletonBlogCard() {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid #E8E0D0',
      }}
    >
      <style>{pulse}</style>
      <div className="skeleton-base" style={{ width: '100%', height: 180, borderRadius: 0 }} />
      <div style={{ padding: '1rem' }}>
        <Box height={10} width="30%" style={{ marginBottom: 10 }} />
        <Box height={16} width="90%" style={{ marginBottom: 6 }} />
        <Box height={16} width="70%" style={{ marginBottom: 12 }} />
        <Box height={12} width="50%" />
      </div>
    </div>
  );
}

export function SkeletonBlogGrid({ count = 6 }) {
  return (
    <>
      <style>{pulse}</style>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: '1.25rem',
        }}
      >
        {Array.from({ length: count }).map((_, i) => (
          <SkeletonBlogCard key={i} />
        ))}
      </div>
    </>
  );
}

export function SkeletonCategoryCard() {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid #E8E0D0',
      }}
    >
      <style>{pulse}</style>
      <div className="skeleton-base" style={{ aspectRatio: '3/2', width: '100%', borderRadius: 0 }} />
      <div style={{ padding: '0.75rem', textAlign: 'center' }}>
        <Box height={14} width="60%" style={{ margin: '0 auto' }} />
      </div>
    </div>
  );
}

export function SkeletonHeroBanner() {
  return (
    <>
      <style>{pulse}</style>
      <div
        className="skeleton-base"
        style={{ width: '100%', height: 'min(100vh, 640px)', borderRadius: 0 }}
      />
    </>
  );
}
