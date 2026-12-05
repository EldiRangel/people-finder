import Swipe from '../models/Swipe.js';
import Match from '../models/Match.js';
import Chat from '../models/Chat.js';

/**
 * Comprueba si los dos usuarios se dieron like. Si es así crea el match
 * y su chat una sola vez.
 */
export async function detectMatch(userA, userB) {
  const mutual = await Swipe.findOne({
    fromUserId: userB,
    toUserId: userA,
    direction: 'like'
  });

  if (!mutual) return { match: null, chat: null, created: false };

  const [u1, u2] = [userA, userB].map(String).sort();
  const existing = await Match.findOne({ user1Id: u1, user2Id: u2 });

  if (existing) {
    const chat = await Chat.findOne({ matchId: existing._id });
    return { match: existing, chat, created: false };
  }

  try {
    const match = await Match.create({ user1Id: u1, user2Id: u2 });
    const chat = await Chat.create({ matchId: match._id, participants: [u1, u2] });
    return { match, chat, created: true };
  } catch (err) {
    // Si dos peticiones llegan a la vez, el índice único evita duplicados.
    if (err.code === 11000) {
      const match = await Match.findOne({ user1Id: u1, user2Id: u2 });
      const chat = match ? await Chat.findOne({ matchId: match._id }) : null;
      return { match, chat, created: false };
    }
    throw err;
  }
}
