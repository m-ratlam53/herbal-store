import { Helmet } from 'react-helmet-async';

export default function TermsOfService() {
  return (
    <>
      <Helmet>
        <title>Terms of Service | HerbStore</title>
        <meta name="description" content="Read HerbStore's Terms of Service — the rules and guidelines for using our website and purchasing our herbal products." />
        <link rel="canonical" href="https://www.example.com/terms-of-service" />
        <meta name="robots" content="noindex, follow" />
        <meta property="og:title" content="Terms of Service | HerbStore" />
        <meta property="og:description" content="Rules and guidelines for using HerbStore's website and purchasing our products." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.example.com/terms-of-service" />
        <meta property="og:site_name" content="HerbStore" />
      </Helmet>
      <section className="section-pad">
        <div className="container" style={{ maxWidth: '800px' }}>
          <h1 style={{ marginBottom: '2rem' }}>Terms of Service</h1>
          <div style={{ lineHeight: 1.8, color: 'var(--color-text-muted)' }}>
            <p>Last updated: May 23, 2026</p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>1. Terms</h2>
            <p>
              By accessing this website, you are agreeing to be bound by these website Terms and Conditions 
              of Use, all applicable laws and regulations, and agree that you are responsible for 
              compliance with any applicable local laws.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>2. Use License</h2>
            <p>
              Permission is granted to temporarily download one copy of the materials (information or software) 
              on HerbStore's website for personal, non-commercial transitory viewing only.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>3. Disclaimer</h2>
            <p>
              The materials on HerbStore's website are provided "as is". HerbStore makes no 
              warranties, expressed or implied, and hereby disclaims and negates all other warranties, 
              including without limitation, implied warranties or conditions of merchantability, fitness 
              for a particular purpose, or non-infringement of intellectual property or other violation of rights.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>4. Limitations</h2>
            <p>
              In no event shall HerbStore or its suppliers be liable for any damages (including, 
              without limitation, damages for loss of data or profit, or due to business interruption) 
              arising out of the use or inability to use the materials on HerbStore's Internet site.
            </p>
            
            <h2 style={{ color: 'var(--color-primary)', marginTop: '2rem' }}>5. Governing Law</h2>
            <p>
              Any claim relating to HerbStore's website shall be governed by the laws of India 
              without regard to its conflict of law provisions.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
