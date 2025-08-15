import { Schema, model, Types } from 'mongoose';

const membership = new Schema({
  user: { type: Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner','admin','member'], default: 'member' }
}, { _id: false });

const wsSchema = new Schema({
  name: { type: String, required: true },
  members: { type: [membership], default: [] }
}, { timestamps: true });

wsSchema.index({ 'members.user': 1 });

export default model('Workspace', wsSchema);