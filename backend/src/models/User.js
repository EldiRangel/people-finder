import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const photoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: null }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
      maxlength: [16, 'El nombre no puede superar 16 caracteres']
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido']
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      match: [/^\S+$/, 'La contraseña no puede contener espacios'],
      select: false
    },
    age: {
      type: Number,
      required: [true, 'La edad es obligatoria'],
      min: [18, 'Debes ser mayor de 18 años'],
      max: [120, 'Edad inválida']
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      default: 'other'
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [300, 'La bio no puede superar 300 caracteres'],
      default: ''
    },
    interests: {
      type: [String],
      default: []
    },
    location: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ''
    },
    photos: {
      type: [photoSchema],
      default: []
    },
    isOnline: {
      type: Boolean,
      default: false
    },
    lastSeen: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  }
});

export default mongoose.model('User', userSchema);
