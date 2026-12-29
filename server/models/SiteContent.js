import mongoose from 'mongoose';

const siteContentSchema = new mongoose.Schema(
  {
    announcementBar: {
      messages: { type: [String], default: [] },
      isActive: { type: Boolean, default: true }
    },
    heroBanner: {
      headline: String,
      subheadline: String,
      ctaPrimaryText: String,
      ctaPrimaryLink: String,
      ctaSecondaryText: String,
      ctaSecondaryLink: String,
      backgroundImage: String
    },
    sections: {
      showCategories: { type: Boolean, default: true },
      showBestsellers: { type: Boolean, default: true },
      showBrandStory: { type: Boolean, default: true },
      showTestimonials: { type: Boolean, default: true },
      headings: {
        categories: { type: String, default: 'Shop By Category' },
        bestsellers: { type: String, default: 'Our Bestsellers' },
        brandStory: { type: String, default: 'Why HerbStore?' },
        testimonials: { type: String, default: 'What Our Customers Say' }
      },
      layout: {
        bestsellersMaxItems: { type: Number, default: 8 },
        bestsellersPerRow: { type: Number, default: 4 }
      }
    },
    testimonials: [{
      name: String,
      city: String,
      review: String,
      rating: { type: Number, default: 5 }
    }],

    whyChooseUs: [{
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      icon: { type: String, default: '' }
    }],

    certifications: { type: [String], default: [] },

    brandStory: {
      body: { type: String, default: '' },
      image: { type: String, default: '' },
      usps: [{
        title: { type: String, default: '' },
        description: { type: String, default: '' }
      }]
    },

    comingSoonProducts: [{
      name: { type: String, default: '' },
      category: { type: String, default: '' },
      eta: { type: String, default: '' }
    }],

    footer: {
      tagline: { type: String, default: '' },
      exploreLinks: [{
        name: { type: String, default: '' },
        to:   { type: String, default: '' }
      }],
      trustItems: { type: [String], default: [] },
      copyrightText: { type: String, default: '' },
      madeInText: { type: String, default: '' }
    }
  },
  { timestamps: true }
);

const SiteContent = mongoose.model('SiteContent', siteContentSchema);
export default SiteContent;
