import User from '../models/User.js';
import Swipe from '../models/Swipe.js';
import Match from '../models/Match.js';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import { saveUploadedImage, deleteUploadedImage } from '../utils/storage.util.js';
import { cleanString, parseInterests, containsWhitespace } from '../utils/normalize.util.js';
import { badRequest, notFound } from '../utils/http-error.js';

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw notFound('Usuario no encontrado');
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function getMyStats(req, res, next) {
  try {
    const [matches, chats, unreadMessages] = await Promise.all([
      Match.countDocuments({
        $or: [{ user1Id: req.userId }, { user2Id: req.userId }]
      }),
      Chat.countDocuments({
        participants: req.userId,
        'lastMessage.createdAt': { $exists: true, $ne: null }
      }),
      (async () => {
        const chatIds = await Chat.find({ participants: req.userId }).distinct('_id');
        return Message.countDocuments({
          chatId: { $in: chatIds },
          senderId: { $ne: req.userId },
          read: false
        });
      })()
    ]);

    res.json({ matches, chats, unreadMessages });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req, res, next) {
  let newPhoto = null;

  try {
    const user = await User.findById(req.userId);
    if (!user) throw notFound('Usuario no encontrado');

    if (req.body.name !== undefined) {
      const name = cleanString(req.body.name);
      if (name.length < 2) throw badRequest('Escribe tu nombre');
      if (name.length > 16) throw badRequest('El nombre no puede superar 16 caracteres');
      user.name = name;
    }

    if (req.body.age !== undefined && req.body.age !== '') {
      const age = Number(req.body.age);
      if (!Number.isInteger(age) || age < 18 || age > 120) throw badRequest('Edad inválida');
      user.age = age;
    }

    if (req.body.gender !== undefined) {
      if (!['male', 'female', 'other'].includes(req.body.gender)) throw badRequest('Género inválido');
      user.gender = req.body.gender;
    }

    if (req.body.bio !== undefined) {
      user.bio = cleanString(req.body.bio).slice(0, 300);
    }

    if (req.body.location !== undefined) {
      user.location = cleanString(req.body.location).slice(0, 80);
    }

    if (req.body.interests !== undefined) {
      user.interests = parseInterests(req.body.interests);
    }

    if (req.body.password) {
      const password = String(req.body.password);
      if (containsWhitespace(password)) {
        throw badRequest('La contraseña no puede contener espacios');
      }
      if (password.length < 6) {
        throw badRequest('La contraseña debe tener al menos 6 caracteres');
      }
      user.password = password;
    }

    if (req.file) {
      newPhoto = await saveUploadedImage(req.file, 'people-finder/profiles', req);
      const oldPhoto = user.photos[0];
      user.photos = [newPhoto];
      await user.save();
      if (oldPhoto) await deleteUploadedImage(oldPhoto);
    } else {
      await user.save();
    }

    res.json(user);
  } catch (err) {
    if (newPhoto) await deleteUploadedImage(newPhoto);
    next(err);
  }
}

export async function removePhoto(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw notFound('Usuario no encontrado');

    const photos = [...user.photos];
    user.photos = [];
    await user.save();

    for (const photo of photos) {
      await deleteUploadedImage(photo);
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function deleteMe(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw notFound('Usuario no encontrado');

    const matches = await Match.find({
      $or: [{ user1Id: req.userId }, { user2Id: req.userId }]
    }).select('_id');

    const matchIds = matches.map((match) => match._id);
    const chats = await Chat.find({ matchId: { $in: matchIds } }).select('_id');
    const chatIds = chats.map((chat) => chat._id);

    // Las imágenes del chat también se borran del almacenamiento.
    const imageMessages = await Message.find({
      chatId: { $in: chatIds },
      type: 'image'
    }).select('imageUrl imagePublicId');

    await Message.deleteMany({ chatId: { $in: chatIds } });
    await Chat.deleteMany({ _id: { $in: chatIds } });
    await Match.deleteMany({ _id: { $in: matchIds } });
    await Swipe.deleteMany({
      $or: [{ fromUserId: req.userId }, { toUserId: req.userId }]
    });

    for (const message of imageMessages) {
      await deleteUploadedImage({
        url: message.imageUrl,
        publicId: message.imagePublicId
      });
    }

    for (const photo of user.photos) {
      await deleteUploadedImage(photo);
    }

    await user.deleteOne();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req, res, next) {
  try {
    const user = await User.findById(req.params.id)
      .select('name age gender bio interests photos location isOnline lastSeen');

    if (!user) throw notFound('Usuario no encontrado');
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function getDeck(req, res, next) {
  try {
    const minAge = Number(req.query.minAge) || 18;
    const maxAge = Number(req.query.maxAge) || 120;
    const gender = req.query.gender;

    const swiped = await Swipe.find({ fromUserId: req.userId }).distinct('toUserId');

    const query = {
      _id: { $nin: [...swiped, req.userId] },
      age: { $gte: minAge, $lte: maxAge }
    };

    if (['male', 'female', 'other'].includes(gender)) query.gender = gender;

    const users = await User.find(query)
      .select('name age gender bio interests photos location isOnline lastSeen')
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    res.json(users);
  } catch (err) {
    next(err);
  }
}
