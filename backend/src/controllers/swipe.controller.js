import Swipe from '../models/Swipe.js';
import User from '../models/User.js';
import { detectMatch } from '../utils/match.util.js';
import { badRequest, notFound } from '../utils/http-error.js';

export async function swipe(req, res, next) {
  try {
    const { toUserId, direction } = req.body;

    if (!toUserId || !['like', 'reject'].includes(direction)) {
      throw badRequest('Datos inválidos');
    }

    if (String(toUserId) === String(req.userId)) {
      throw badRequest('No puedes deslizar sobre tu propio perfil');
    }

    const publicFields = 'name age gender bio interests photos isOnline lastSeen';
    const target = await User.findById(toUserId).select(publicFields);
    if (!target) throw notFound('Usuario no encontrado');

    await Swipe.findOneAndUpdate(
      { fromUserId: req.userId, toUserId },
      { fromUserId: req.userId, toUserId, direction },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    let match = null;
    let chat = null;

    if (direction === 'like') {
      const result = await detectMatch(req.userId, toUserId);
      match = result.match;
      chat = result.chat;

      if (result.created) {
        const io = req.app.get('io');
        const initiator = await User.findById(req.userId).select(publicFields);
        const payload = { match, chat, initiatedBy: String(req.userId) };

        // Cada usuario recibe los datos del otro para poder mostrar el aviso.
        io?.to(`user:${req.userId}`).emit('match:new', { ...payload, other: target });
        io?.to(`user:${toUserId}`).emit('match:new', { ...payload, other: initiator });
      }
    }

    res.json({ match, chat, other: target });
  } catch (err) {
    next(err);
  }
}
