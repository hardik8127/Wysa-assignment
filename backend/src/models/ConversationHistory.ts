import mongoose, { Document, Schema, Types } from "mongoose";

export interface IConversationHistory extends Document {
  userId: string;
  moduleId: Types.ObjectId;
  questionId: Types.ObjectId;
  questionText: string;
  selectedOptionIndex: number;
  selectedOptionText: string;
  timestamp: Date;
}

const ConversationHistorySchema = new Schema<IConversationHistory>(
  {
    userId: { type: String, required: true },
    moduleId: { type: Schema.Types.ObjectId, ref: "Module", required: true },
    questionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    questionText: { type: String, required: true },
    selectedOptionIndex: { type: Number, required: true },
    selectedOptionText: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

ConversationHistorySchema.index({ userId: 1, timestamp: 1 });

export const ConversationHistory = mongoose.model<IConversationHistory>(
  "ConversationHistory",
  ConversationHistorySchema
);
