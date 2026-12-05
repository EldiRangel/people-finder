import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    matchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Match', required: true, unique: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    lastMessage: {
      content: { type: String, default: '' },
      type: { type: String, enum: ['text', 'image'], default: 'text' },
      senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      createdAt: Date
    }
  },
  { timestamps: true }
);

export default mongoose.model('Chat', chatSchema);