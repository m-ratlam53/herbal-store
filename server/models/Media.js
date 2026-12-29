import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true },
    url: { type: String, required: true },
    title: { type: String, default: '' },
    alt: { type: String, default: '' },
    folder: { type: String, default: 'herbstore_cms' },
    tags: [{ type: String }],
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    usageCount: { type: Number, default: 0 },
    usedIn: [
      {
        model: { type: String },
        documentId: { type: mongoose.Schema.Types.ObjectId },
        field: { type: String },
        _id: false,
      },
    ],
    width: { type: Number },
    height: { type: Number },
    format: { type: String },
    bytes: { type: Number },
  },
  { timestamps: true }
);

mediaSchema.index({ folder: 1, createdAt: -1 });
mediaSchema.index({ tags: 1 });
mediaSchema.index({ title: 'text', alt: 'text', tags: 'text' });

export default mongoose.model('Media', mediaSchema);
