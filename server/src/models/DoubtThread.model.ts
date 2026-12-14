import mongoose, { Schema, type Document } from 'mongoose';
import type { DoubtMessage, SubjectId } from '../../../shared/types';

export interface DoubtThreadDocument extends Document {
  userId: string;
  title: string;
  subject: SubjectId;
  updatedAtLabel: string;
  messages: DoubtMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const DoubtStepSchema = new Schema(
  {
    title: { type: String, required: true },
    explanation: { type: String, required: true },
    formula: { type: String },
    codeSnippet: { type: String },
  },
  { _id: false }
);

const DoubtAttachmentSchema = new Schema(
  {
    name: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    previewUrl: { type: String, required: true },
    mimeType: { type: String, required: true },
  },
  { _id: false }
);

const DoubtMessageSchema = new Schema(
  {
    id: { type: String, required: true },
    role: { type: String, enum: ['student', 'assistant'], required: true },
    content: { type: String, required: true },
    detectedSubject: { type: String },
    responseFormatLabel: { type: String },
    attachment: { type: DoubtAttachmentSchema },
    steps: { type: [DoubtStepSchema], default: undefined },
    keyTakeaway: { type: String },
    confidenceLabel: { type: String },
    createdAt: { type: String, required: true },
  },
  { _id: false }
);

const DoubtThreadSchema = new Schema<DoubtThreadDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true },
    updatedAtLabel: { type: String, default: 'Just now' },
    messages: { type: [DoubtMessageSchema], default: [] },
  },
  { timestamps: true }
);

export const DoubtThreadModel =
  mongoose.models.DoubtThread ??
  mongoose.model<DoubtThreadDocument>('DoubtThread', DoubtThreadSchema);

