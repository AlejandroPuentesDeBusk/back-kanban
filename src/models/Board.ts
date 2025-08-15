import { Schema, model, Types } from 'mongoose';
import { encryptField, decryptField } from '../utils/crypto.js';

const secretField = {
  type: String,
  get: (v: string) => (v ? decryptField(v) : v),
  set: (v: string) => (v ? encryptField(v) : v),
  select: true
};

const boardSchema = new Schema({
  workspace: { type: Types.ObjectId, ref: 'Workspace', required: true, index: true },
  name: { type: String, required: true },
  integrationToken: secretField,
  members: [{ type: Types.ObjectId, ref: 'User' }]
}, { timestamps: true, toJSON: { getters: true }, toObject: { getters: true } });

export default model('Board', boardSchema);