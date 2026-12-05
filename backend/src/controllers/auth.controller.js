import User from '../models/User.js';
import { createTokenPair, verifyRefreshToken } from '../utils/jwt.js';
import { saveUploadedImage, deleteUploadedImage } from '../utils/storage.util.js';
import {
  cleanString,
  parseInterests,
  isValidEmail,
  containsWhitespace
} from '../utils/normalize.util.js';
import { badRequest, unauthorized } from '../utils/http-error.js';

function validateProfile({ name, email, password, age, gender }) {
  if (name.length < 2) throw badRequest('Escribe tu nombre');
  if (name.length > 16) throw badRequest('El nombre no puede superar 16 caracteres');
  if (containsWhitespace(email)) throw badRequest('El correo no puede contener espacios');
  if (!isValidEmail(email)) throw badRequest('Email inválido');
  if (containsWhitespace(password)) {
    throw badRequest('La contraseña no puede contener espacios');
  }
  if (password.length < 6) throw badRequest('La contraseña debe tener al menos 6 caracteres');

  if (age === undefined || age === '') {
    throw badRequest('La edad es obligatoria');
  }

  const numericAge = Number(age);
  if (!Number.isInteger(numericAge) || numericAge < 18 || numericAge > 120) {
    throw badRequest('Debes tener entre 18 y 120 años');
  }

  if (gender && !['male', 'female', 'other'].includes(gender)) {
    throw badRequest('Género inválido');
  }
}

export async function register(req, res, next) {
  let photo = null;

  try {
    const name = cleanString(req.body.name);
    const rawEmail = typeof req.body.email === 'string' ? req.body.email : '';
    if (containsWhitespace(rawEmail)) throw badRequest('El correo no puede contener espacios');
    const email = cleanString(rawEmail).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const age = req.body.age;
    const gender = req.body.gender || 'other';

    validateProfile({ name, email, password, age, gender });

    if (!req.file) throw badRequest('La foto de perfil es obligatoria');

    const exists = await User.exists({ email });
    if (exists) throw badRequest('Ese email ya está registrado');

    if (req.file) {
      photo = await saveUploadedImage(req.file, 'people-finder/profiles', req);
    }

    const user = await User.create({
      name,
      email,
      password,
      age: Number(age),
      gender,
      bio: cleanString(req.body.bio).slice(0, 300),
      location: cleanString(req.body.location).slice(0, 80),
      interests: parseInterests(req.body.interests),
      photos: photo ? [photo] : []
    });

    res.status(201).json({
      user: user.toJSON(),
      ...createTokenPair(user._id)
    });
  } catch (err) {
    if (photo) await deleteUploadedImage(photo);
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email : '';
    const email = cleanString(rawEmail).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) throw badRequest('Ingresa email y contraseña');
    if (containsWhitespace(rawEmail)) throw badRequest('El correo no puede contener espacios');
    if (containsWhitespace(password)) {
      throw badRequest('La contraseña no puede contener espacios');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw unauthorized('Email o contraseña incorrectos');
    }

    await User.updateOne({ _id: user._id }, { isOnline: true, lastSeen: new Date() });

    res.json({
      user: user.toJSON(),
      ...createTokenPair(user._id)
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw unauthorized('Refresh token requerido');

    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.id);
    if (!user) throw unauthorized('Sesión inválida');

    // Se rota el refresh token en cada renovación.
    res.json(createTokenPair(user._id));
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(unauthorized('Sesión expirada'));
    }
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await User.updateOne(
      { _id: req.userId },
      { isOnline: false, lastSeen: new Date() }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
