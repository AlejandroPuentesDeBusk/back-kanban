import { Schema, model } from 'mongoose';
import { hashPassword, verifyPassword } from '../utils/passwords.js';

const userSchema = new Schema({
  email: { type: String, unique: true, index: true, required: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true, select: false },
  refreshHashes: [{ type: String, select: false }],
  isAdmin: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
  deactivatedAt: { type: Date }
}, { timestamps: true });

userSchema.methods.setPassword = async function (pw: string) {
  this.passwordHash = await hashPassword(pw);
};
userSchema.methods.checkPassword = async function (pw: string) {
  return verifyPassword(pw, this.passwordHash);
};

export default model('User', userSchema);