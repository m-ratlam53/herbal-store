import mongoose from 'mongoose';

const searchSettingsSchema = new mongoose.Schema(
  {
    popularSearches: [
      {
        term: { type: String, required: true },
        order: { type: Number, default: 0 },
      },
    ],
    trendingSearches: [
      {
        term: { type: String, required: true },
        order: { type: Number, default: 0 },
      },
    ],
    synonyms: [
      {
        term: { type: String, required: true },
        synonyms: [{ type: String }],
      },
    ],
    redirects: [
      {
        query: { type: String, required: true },
        redirectUrl: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model('SearchSettings', searchSettingsSchema);
