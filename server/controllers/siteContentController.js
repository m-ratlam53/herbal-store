import asyncHandler from 'express-async-handler';
import SiteContent from '../models/SiteContent.js';

export const getSiteContent = asyncHandler(async (req, res) => {
  let content = await SiteContent.findOne();
  if (!content) {
    content = {
      announcementBar: {
        messages: [
          '🚚 Free Shipping on Orders Above ₹720',
          '🌿 Crafted with Traditional Herbal Wisdom',
          '🇮🇳 Made in India • FSSAI Registered • Premium Herbal Wellness',
        ],
        isActive: true
      },
      heroBanner: {
        headline: "Nature's Wellness, Made for Everyday Life",
        subheadline: "Discover premium herbal teas, raw herbal powders, and botanical oils inspired by traditional herbal wisdom. Thoughtfully crafted to help you make nature a part of your everyday wellness routine.",
        ctaPrimaryText: "Shop Bestsellers →",
        ctaPrimaryLink: "/shop",
        ctaSecondaryText: "Explore Our Story",
        ctaSecondaryLink: "/about",
        backgroundImage: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&q=80&w=1600"
      },
      sections: {
        showCategories: true,
        showBestsellers: true,
        showBrandStory: true,
        showTestimonials: true,
        headings: {
          categories: 'Shop By Category',
          bestsellers: 'Our Bestsellers',
          brandStory: 'The Story Behind the Store',
          testimonials: 'What Our Customers Say'
        },
        layout: {
          bestsellersMaxItems: 8,
          bestsellersPerRow: 4
        }
      },
      testimonials: [],
      whyChooseUs: [
        { title: '100% Natural', description: 'Every ingredient is sourced directly from trusted Indian farms — no artificial additives, no synthetic fillers, ever.', icon: 'leaf' },
        { title: 'Rooted in Ayurveda', description: 'Ancient Ayurvedic wisdom meets rigorous quality standards — formulated for the rhythms of modern daily life.', icon: 'herb' },
        { title: 'FSSAI Certified', description: 'Our facility meets India\'s highest food safety standards. Every batch is tested before it reaches your door.', icon: 'shield' },
        { title: 'Sustainable Sourcing', description: 'Minimal packaging, ethical procurement, and a commitment to practices that honour the land we depend on.', icon: 'seedling' },
        { title: 'Direct Farm Partnerships', description: 'We work directly with growers across India — ensuring fair compensation and complete farm-to-doorstep traceability.', icon: 'sun' },
        { title: 'No Compromise', description: 'Batches that don\'t meet our purity benchmarks are rejected — your wellness is never a trade-off.', icon: 'gem' },
      ],
      certifications: ['FSSAI Certified', 'Cruelty Free', 'Vegan Friendly'],
      brandStory: {
        body: 'HerbStore is a demo brand created for this template. This section is where a store tells its origin story: who started it, what it stands for, and why customers should trust it.\n\nThe text, headline, image and highlights shown here are all editable from the admin panel under Site Content, so a store owner can update them without touching the code.\n\nReplace this placeholder with your own story.',
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=800',
        usps: [
          { title: 'Farm-Direct Sourcing', description: 'Direct partnerships with small-scale farmers across 6 states.' },
          { title: 'Cold-Process Manufacturing', description: 'Low-heat techniques that preserve full-spectrum plant bioactives.' },
          { title: 'Batch-Tested Purity', description: 'Every lot tested for heavy metals, pesticides and microbial count.' },
        ],
      },
      comingSoonProducts: [],
      footer: {
        tagline: 'Ancient herbal wisdom, thoughtfully crafted for modern living.',
        exploreLinks: [
          { name: 'Home', to: '/' },
          { name: 'Shop', to: '/shop' },
          { name: 'About', to: '/about' },
          { name: 'Blog', to: '/blog' },
          { name: 'Contact', to: '/contact' },
        ],
        trustItems: [
          '100% Natural Ingredients',
          'FSSAI Certified',
          'Secure Payments',
          'Pan India Delivery',
        ],
        copyrightText: 'HerbStore. All rights reserved.',
        madeInText: 'Proudly made in India · 100% Natural · FSSAI Licensed',
      },
    };
  }
  res.json(content);
});

export const updateSiteContent = asyncHandler(async (req, res) => {
  const { _id, __v, ...updateData } = req.validated?.body ?? req.body;
  let content = await SiteContent.findOne();
  if (content) {
    content = await SiteContent.findOneAndUpdate({}, { $set: updateData }, { new: true, runValidators: true });
  } else {
    content = await SiteContent.create(updateData);
  }
  res.json(content);
});
