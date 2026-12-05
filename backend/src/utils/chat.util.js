import mongoose from 'mongoose';
import Chat from '../models/Chat.js';

export async function getChatForUser(chatId, userId) {
  if (!mongoose.isValidObjectId(chatId)) return null;
  return Chat.findOne({ _id: chatId, participants: userId });
}
