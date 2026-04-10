import mongoose, { Document, Schema, Types } from "mongoose";

export interface IOption {
  text: string;
  nextQuestionId: Types.ObjectId | null;
  nextModuleId: Types.ObjectId | null;
}

export interface IQuestion extends Document {
  moduleId: Types.ObjectId;
  text: string;
  isCheckpoint: boolean;
  options: IOption[];
}

const OptionSchema = new Schema<IOption>(
  {
    text: { type: String, required: true },
    nextQuestionId: { type: Schema.Types.ObjectId, ref: "Question", default: null },
    nextModuleId: { type: Schema.Types.ObjectId, ref: "Module", default: null },
  },
  { _id: false }
);

const QuestionSchema = new Schema<IQuestion>(
  {
    moduleId: { type: Schema.Types.ObjectId, ref: "Module", required: true },
    text: { type: String, required: true },
    isCheckpoint: { type: Boolean, default: false },
    options: { type: [OptionSchema], default: [] },
  },
  { timestamps: true }
);

export const Question = mongoose.model<IQuestion>("Question", QuestionSchema);
