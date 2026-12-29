import asyncHandler from 'express-async-handler';
import AboutContent from '../models/AboutContent.js';

const DEFAULTS = {
  hero: {
    headline: 'Rooted in India. Crafted with Intention.',
    subheadline: 'We believe the most powerful remedies are the ones nature has already perfected.'
  },
  origin: {
    headline: 'A Conviction Born in India\'s Botanical Heritage',
    body: 'HerbStore was founded on a simple conviction: that the most powerful remedies are the ones nature has already perfected. We travel to India\'s richest botanical regions — the Himalayan foothills, Kerala\'s spice coast, the plains of Madhya Pradesh — to source ingredients at their peak potency.\n\nEvery product begins not in a laboratory, but in a conversation with the farmers who grow these botanicals across generations. Their knowledge, passed down over centuries, shapes how we harvest, process, and formulate each product we make.'
  },
  sourcing: {
    headline: 'Sourced from India\'s Botanical Heartlands',
    body: 'We partner directly with small-scale farms across six Indian states, building long-term relationships that ensure fair pricing for farmers and uncompromised quality for our customers.',
    regions: [
      { botanical: 'Ashwagandha', region: 'Manasa, Madhya Pradesh', note: 'Harvested at 18-month root maturity for maximum withanolide content' },
      { botanical: 'Tulsi', region: 'Vrindavan, Uttar Pradesh', note: 'Sun-dried within 4 hours of harvest to preserve volatile eugenol compounds' },
      { botanical: 'Turmeric', region: 'Erode, Tamil Nadu', note: 'Sourced from Erode — India\'s Turmeric City — for superior curcumin concentration' },
      { botanical: 'Brahmi', region: 'Kuttanad, Kerala', note: 'Wild-harvested from the backwaters where mineral-rich water produces potent leaves' },
    ]
  },
  craftsmanship: {
    headline: 'Small Batches. No Shortcuts.',
    body: 'Every batch is made in small quantities — never more than what we can inspect, test, and stand behind. We cold-process wherever possible, avoiding the high heat that destroys the bioactive compounds you\'re paying for.\n\nBefore any batch ships, it is tested for heavy metals, pesticide residues, microbial count, and moisture. We don\'t cut corners because your trust is the only thing that sustains this business.',
    certifications: ['FSSAI Licensed', 'ISO 22000:2018', 'Third-party lab tested', 'No artificial additives']
  },
  values: [
    { title: 'Uncompromising Purity', description: 'Zero synthetic additives, preservatives, or fillers. What\'s on the label is all that\'s in the jar.' },
    { title: 'Farm-to-Doorstep Traceability', description: 'Every batch is traceable to a specific farm, harvest date, and lot number.' },
    { title: 'Craft of Small Batches', description: 'We produce in limited quantities so every product receives the same attention as the first jar we ever made.' },
  ]
};

export const getAboutContent = asyncHandler(async (req, res) => {
  const content = await AboutContent.findOne();
  res.json(content || DEFAULTS);
});

export const updateAboutContent = asyncHandler(async (req, res) => {
  const { _id, __v, ...updateData } = req.validated?.body ?? req.body;
  let content = await AboutContent.findOne();
  if (content) {
    content = await AboutContent.findOneAndUpdate({}, { $set: updateData }, { new: true, runValidators: true });
  } else {
    content = await AboutContent.create(updateData);
  }
  res.json(content);
});
