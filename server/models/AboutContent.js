import mongoose from 'mongoose';

const aboutContentSchema = new mongoose.Schema(
  {
    hero: {
      headline: { type: String, default: 'Our Story' },
      subheadline: { type: String, default: '' }
    },
    origin: {
      headline: { type: String, default: 'Born from a Deep Respect for Nature' },
      body: { type: String, default: '' }
    },
    sourcing: {
      headline: { type: String, default: 'Our Sourcing Philosophy' },
      body: { type: String, default: '' },
      regions: [{
        botanical: { type: String, default: '' },
        region: { type: String, default: '' },
        note: { type: String, default: '' }
      }]
    },
    craftsmanship: {
      headline: { type: String, default: 'Small Batches. No Shortcuts.' },
      body: { type: String, default: '' },
      certifications: [{ type: String }]
    },
    values: [{
      title: { type: String, default: '' },
      description: { type: String, default: '' }
    }]
  },
  { timestamps: true }
);

const AboutContent = mongoose.model('AboutContent', aboutContentSchema);
export default AboutContent;
