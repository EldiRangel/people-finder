import mongoose from 'mongoose';

const matchSchema = new mongoose.Schema(
  {
    user1Id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    user2Id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

matchSchema.index({ user1Id: 1, user2Id: 1 }, { unique: true });

export default mongoose.model('Match', matchSchema);