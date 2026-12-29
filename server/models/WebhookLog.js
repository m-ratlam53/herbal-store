import mongoose from 'mongoose';

const webhookLogSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    event:   { type: String, required: true },
    entityId: { type: String },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

webhookLogSchema.index({ processedAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

const WebhookLog = mongoose.model('WebhookLog', webhookLogSchema);
export default WebhookLog;
