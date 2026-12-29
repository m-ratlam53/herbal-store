import { useState, useEffect } from 'react';
import api from '../services/api.js';
import { Helmet } from 'react-helmet-async';
import JsonLd from '../components/seo/JsonLd.jsx';
import { m } from 'framer-motion';
import HeroSection from '../components/home/HeroSection.jsx';
import CategorySection from '../components/home/CategorySection.jsx';
import FeaturedProducts from '../components/home/FeaturedProducts.jsx';
import BrandStory from '../components/home/BrandStory.jsx';
import WhyChooseUs from '../components/home/WhyChooseUs.jsx';
import Testimonials from '../components/home/Testimonials.jsx';
import NewsletterCTA from '../components/home/NewsletterCTA.jsx';

const revealVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

function Reveal({ children }) {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      variants={revealVariants}
    >
      {children}
    </m.div>
  );
}

export default function Home() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    api
      .get('/api/site-content')
      .then(({ data }) => setContent(data))
      .catch(() => setContent(null));
  }, []);

  return (
    <>
      <Helmet>
        <title>HerbStore — Rooted in Tradition</title>
        <meta name="description" content="Premium herbal wellness — botanical teas, powders, and wellness essentials. 100% natural, FSSAI certified, delivered across India." />
        <meta property="og:title" content="HerbStore — Rooted in Tradition" />
        <meta property="og:description" content="Premium herbal wellness — botanical teas, powders, and wellness essentials." />
        <meta name="keywords" content="herbal tea, wellness, ayurveda, natural, organic, ashwagandha, turmeric" />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://www.example.com/#organization',
            name: 'HerbStore',
            url: 'https://www.example.com',
            logo: {
              '@type': 'ImageObject',
              url: 'https://www.example.com/logo.svg',
            },
            description: 'Premium herbal wellness products — botanical teas, powders, and wellness essentials. 100% natural, FSSAI certified.',
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'customer service',
              availableLanguage: ['English', 'Hindi'],
              telephone: '+91 00000 00000',
            },
            sameAs: [
              'https://www.instagram.com/your-handle',
            ],
          },
          {
            '@type': 'WebSite',
            '@id': 'https://www.example.com/#website',
            url: 'https://www.example.com',
            name: 'HerbStore',
            publisher: { '@id': 'https://www.example.com/#organization' },
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: 'https://www.example.com/shop?keyword={search_term_string}',
              },
              'query-input': 'required name=search_term_string',
            },
          },
        ],
      }} />

      <HeroSection content={content?.heroBanner} />

      {content?.sections?.showCategories !== false && (
        <Reveal>
          <CategorySection content={content} />
        </Reveal>
      )}

      {content?.sections?.showBestsellers !== false && (
        <Reveal>
          <FeaturedProducts content={content} />
        </Reveal>
      )}

      {content?.sections?.showBrandStory !== false && (
        <Reveal>
          <BrandStory content={content} />
        </Reveal>
      )}

      <Reveal>
        <WhyChooseUs content={content} />
      </Reveal>

      {content?.sections?.showTestimonials !== false && (
        <Reveal>
          <Testimonials content={content} testimonials={content?.testimonials} />
        </Reveal>
      )}

      <NewsletterCTA />
    </>
  );
}
