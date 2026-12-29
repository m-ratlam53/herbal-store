import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { getPostBySlug } from '../services/blogService.js';
import Loader from '../components/ui/Loader.jsx';
import JsonLd from '../components/seo/JsonLd.jsx';
import { trackBlogView } from '../services/analytics.js';

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPostBySlug(slug)
      .then(({ data }) => {
        setPost(data);
        trackBlogView(data);
      })
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader />;
  if (!post) return <p className="container section-pad">Post not found</p>;

  const metaTitle = post.seo?.metaTitle || `${post.title} | HerbStore Journal`;
  const metaDesc = post.seo?.metaDescription || post.excerpt || post.title;
  const canonicalUrl = `https://www.example.com/blog/${post.slug}`;
  const ogImage = post.coverImage?.url || 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200';

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HerbStore" />
        <meta property="article:published_time" content={post.createdAt} />
        <meta property="article:modified_time" content={post.updatedAt || post.createdAt} />
        <meta property="article:author" content={post.author || 'HerbStore'} />
        <meta property="article:section" content={post.category || 'Herbal Wellness'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@your-handle" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDesc} />
        <meta name="twitter:image" content={ogImage} />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.example.com' },
          { '@type': 'ListItem', position: 2, name: 'Journal', item: 'https://www.example.com/blog' },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
        ],
      }} />

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: metaDesc,
        image: ogImage,
        datePublished: post.createdAt,
        dateModified: post.updatedAt || post.createdAt,
        author: {
          '@type': 'Person',
          name: post.author || 'HerbStore',
          url: 'https://www.example.com/about',
        },
        publisher: {
          '@type': 'Organization',
          name: 'HerbStore',
          url: 'https://www.example.com',
          logo: {
            '@type': 'ImageObject',
            url: 'https://www.example.com/logo.svg',
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        url: canonicalUrl,
        articleSection: post.category || 'Herbal Wellness',
        inLanguage: 'en-IN',
      }} />

      <article className="container section-pad" style={{ maxWidth: 760 }}>
        <h1>{post.title}</h1>
        <p className="text-muted">
          {post.author} • {new Date(post.createdAt).toDateString()}
        </p>
        <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }} />
      </article>
    </>
  );
}
