import { Helmet } from 'react-helmet-async';

export default function PrivacyPolicy() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | HerbStore</title>
        <meta name="description" content="Read HerbStore's Privacy Policy — how we collect, use, and protect your personal information when you shop with us." />
        <link rel="canonical" href="https://www.example.com/privacy-policy" />
        <meta name="robots" content="noindex, follow" />
        <meta property="og:title" content="Privacy Policy | HerbStore" />
        <meta property="og:description" content="How HerbStore collects, uses, and protects your personal information." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.example.com/privacy-policy" />
        <meta property="og:site_name" content="HerbStore" />
      </Helmet>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: '800px' }}>
          <h1 style={{ marginBottom: '2rem' }}>Privacy Policy</h1>
          <div style={{ lineHeight: 1.8, color: 'var(--color-text-muted)' }}>
            <p>Last updated: May 23, 2026</p>
            <p>
              At HerbStore, we are committed to protecting your privacy. This Privacy Policy 
              describes how your personal information is collected, used, and shared when you 
              visit or make a purchase from our website.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>1. Information We Collect</h2>
            <p>
              When you visit the site, we automatically collect certain information about your device, 
              including information about your web browser, IP address, time zone, and some of the cookies 
              that are installed on your device.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>2. How We Use Your Information</h2>
            <p>
              We use the order information that we collect generally to fulfill any orders placed 
              through the site (including processing your payment information, arranging for 
              shipping, and providing you with invoices and/or order confirmations).
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>3. Data Retention</h2>
            <p>
              When you place an order through the site, we will maintain your order information 
              for our records unless and until you ask us to delete this information.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>4. Changes</h2>
            <p>
              We may update this privacy policy from time to time in order to reflect, for example, 
              changes to our practices or for other operational, legal or regulatory reasons.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>5. Contact Us</h2>
            <p>
              For more information about our privacy practices, if you have questions, or if you 
              would like to make a complaint, please contact us by e-mail at hello@example.com.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
