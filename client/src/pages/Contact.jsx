import { Helmet } from 'react-helmet-async';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { submitContact } from '../services/contactService.js';
import { useToast } from '../hooks/useToast.js';
import JsonLd from '../components/seo/JsonLd.jsx';

export default function Contact() {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  const showToast = useToast();
  const [sent, setSent] = useState(false);

  const onSubmit = async (data) => {
    try {
      await submitContact(data);
      showToast.success('Message received — we will reply shortly.');
      setSent(true);
      reset();
    } catch (err) {
      showToast.error(err.response?.data?.message || 'Failed to send message');
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact Us | HerbStore</title>
        <meta name="description" content="Get in touch with HerbStore for wholesale inquiries, product questions, or wellness advice. We reply within 24 hours." />
        <link rel="canonical" href="https://www.example.com/contact" />
        <meta property="og:title" content="Contact Us | HerbStore" />
        <meta property="og:description" content="Get in touch for wholesale inquiries, product questions, or wellness advice. We reply within 24 hours." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.example.com/contact" />
        <meta property="og:image" content="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="HerbStore" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@your-handle" />
        <meta name="twitter:title" content="Contact Us | HerbStore" />
        <meta name="twitter:description" content="Get in touch for wholesale inquiries, product questions, or wellness advice. We reply within 24 hours." />
        <meta name="twitter:image" content="https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1200" />
      </Helmet>

      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: 'Contact HerbStore',
        url: 'https://www.example.com/contact',
        description: 'Get in touch with HerbStore for wholesale inquiries, product questions, or wellness advice.',
        mainEntity: {
          '@type': 'Organization',
          name: 'HerbStore',
          url: 'https://www.example.com',
          email: 'hello@example.com',
          telephone: '+91 00000 00000',
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            availableLanguage: ['English', 'Hindi'],
            telephone: '+91 00000 00000',
          },
        },
      }} />

      <section className="section-pad">
        <div className="container" style={{ maxWidth: 560 }}>
          <h1>Contact</h1>
          <p className="text-muted">Wholesale, wellness, or questions — write to us.</p>
          <form onSubmit={handleSubmit(onSubmit)} className="card-surface" style={{ padding: '1.5rem', display: 'grid', gap: '0.75rem' }}>
            <label>
              Name *
              <input
                {...register('name', { required: 'Name is required' })}
                required
                className="contact-input"
              />
            </label>
            <label>
              Email *
              <input
                {...register('email', { required: 'Email is required' })}
                type="email"
                required
                className="contact-input"
              />
            </label>
            <label>
              Phone
              <input
                {...register('phone')}
                className="contact-input"
              />
            </label>
            <label>
              Subject *
              <input
                {...register('subject', { required: 'Subject is required' })}
                required
                className="contact-input"
              />
            </label>
            <label>
              Message *
              <textarea
                {...register('message', { required: 'Message is required' })}
                required
                rows={5}
                className="contact-input"
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
          <style>{`
            .contact-input {
              width: 100%;
              padding: 0.75rem;
              border-radius: 12px;
              border: 1px solid rgba(0,0,0,0.1);
              font-size: 1rem;
              min-height: 44px;
              box-sizing: border-box;
              display: block;
            }
            textarea.contact-input {
              min-height: 120px;
              resize: vertical;
            }
          `}</style>
        </div>
      </section>
    </>
  );
}
