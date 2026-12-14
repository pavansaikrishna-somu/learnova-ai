import mongoose, { Schema, type Document } from 'mongoose';
import type { FlashcardItem, NoteFormat, NoteSection, SubjectId } from '../../../shared/types';

export interface SmartNoteDocument extends Document {
  userId: string;
  title: string;
  subject: SubjectId;
  format: NoteFormat;
  readingTimeMinutes: number;
  summary: string;
  keywords: string[];
  sections: NoteSection[];
  flashcards: FlashcardItem[];
  sourceSnippet: string;
  createdAtLabel: string;
  isStarred: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NoteSectionSchema = new Schema(
  {
    heading: { type: String, required: true },
    bullets: { type: [String], default: [] },
    callout: { type: String },
  },
  { _id: false }
);

const FlashcardSchema = new Schema(
  {
    front: { type: String, required: true },
    back: { type: String, required: true },
  },
  { _id: false }
);

const SmartNoteSchema = new Schema<SmartNoteDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, index: true },
    format: {
      type: String,
      enum: ['structured', 'cornell', 'flashcards', 'cheat-sheet'],
      required: true,
    },
    readingTimeMinutes: { type: Number, required: true, min: 1 },
    summary: { type: String, required: true },
    keywords: { type: [String], default: [] },
    sections: { type: [NoteSectionSchema], default: [] },
    flashcards: { type: [FlashcardSchema], default: [] },
    sourceSnippet: { type: String, default: '' },
    createdAtLabel: { type: String, default: 'Just now' },
    isStarred: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const SmartNoteModel =
  mongoose.models.SmartNote ??
  mongoose.model<SmartNoteDocument>('SmartNote', SmartNoteSchema);

