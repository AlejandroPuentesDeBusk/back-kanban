import { Schema, model, Types } from 'mongoose';

const schema = new Schema({
  card: { type: Types.ObjectId, ref: 'Card', required: true, index: true },
  user: { type: Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true }
}, { timestamps: true });

export default model('Comment', schema);