import Match from '../models/Match.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

export async function listMatches(req, res, next) {
  try {
    const matches = await Match.find({
      $or: [{ user1Id: req.userId }, { user2Id: req.userId }]
    }).sort({ createdAt: -1 });

    const enriched = await Promise.all(
      matches.map(async (match) => {
        const isUser1 = match.user1Id.toString() === req.userId.toString();
        const otherId = isUser1 ? match.user2Id : match.user1Id;

        const other = await User.findById(otherId)
          .select('name age bio interests photos isOnline lastSeen');

        let chat = await Chat.findOne({ matchId: match._id });
        if (!chat) {
          chat = await Chat.create({
            matchId: match._id,
            participants: [match.user1Id, match.user2Id]
          });
        }

        const unreadCount = await Message.countDocuments({
          chatId: chat._id,
          senderId: { $ne: req.userId },
          read: false
        });

        return { match, other, chat, unreadCount };
      })
    );

    res.json(enriched);
  } catch (err) {
    next(err);
  }
}
