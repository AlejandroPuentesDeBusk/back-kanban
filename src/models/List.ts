import { Schema, model, Types } from 'mongoose';

const listSchema = new Schema({
  board: { type: Types.ObjectId, ref: 'Board', required: true, index: true },
  name: { type: String, required: true },
  order: { type: Number, index: true }
}, { timestamps: true });

export default model('List', listSchema);