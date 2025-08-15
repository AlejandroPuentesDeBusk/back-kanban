import { Schema, model, Types } from 'mongoose';

const checklistItem = new Schema({
  title: String,
  done: { type: Boolean, default: false }
}, { _id: true });

const cardSchema = new Schema({
  board: { type: Types.ObjectId, ref: 'Board', required: true, index: true },
  list:  { type: Types.ObjectId, ref: 'List', required: true, index: true },
  title: { type: String, required: true },
  desc:  { type: String, default: '' },
  labels: [{ type: Types.ObjectId, ref: 'Label' }],
  order: { type: Number, index: true },
  checklist: [checklistItem],
  due: { type: Date }
}, { timestamps: true });

export default model('Card', cardSchema);