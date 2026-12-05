import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema(
  {
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    toUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    direction: { type: String, enum: ['like', 'reject'], required: true }
  },
  { timestamps: true }
);

swipeSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });

export default mongoose.model('Swipe', swipeSchema);