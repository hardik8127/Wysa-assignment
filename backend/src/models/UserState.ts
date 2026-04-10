import mongoose, { Document, Schema, Types } from "mongoose";

export interface IUserState extends Document {
  userId: string;
  moduleId: Types.ObjectId;
  currentQuestionId: Types.ObjectId;
  visitedQuestions: Types.ObjectId[];
  updatedAt: Date;
}

const UserStateSchema = new Schema<IUserState>(
  {
    userId: { type: String, required: true },
    moduleId: { type: Schema.Types.ObjectId, ref: "Module", required: true },
    currentQuestionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    visitedQuestions: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true }
);

UserStateSchema.index({ userId: 1, moduleId: 1 }, { unique: true });

export const UserState = mongoose.model<IUserState>("UserState", UserStateSchema);
