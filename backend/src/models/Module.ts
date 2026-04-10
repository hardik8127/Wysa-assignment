import mongoose, { Document, Schema, Types } from "mongoose";

export interface IModule extends Document {
  name: string;
  description: string;
  firstQuestionId: Types.ObjectId;
}

const ModuleSchema = new Schema<IModule>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    firstQuestionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
  },
  { timestamps: true }
);

export const Module = mongoose.model<IModule>("Module", ModuleSchema);
