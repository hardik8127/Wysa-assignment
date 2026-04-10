import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { UserState } from "../models/UserState";
import { ConversationHistory } from "../models/ConversationHistory";
import {
  startModule,
  answerQuestion,
  resolveDeepLink,
  goBack,
  AppError,
} from "../services/flowService";

export async function start(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, moduleId } = req.body;
    if (!userId || typeof userId !== "string" || userId.trim() === "") {
      throw new AppError("userId is required and must be a non-empty string", 400);
    }
    if (!moduleId) throw new AppError("moduleId is required", 400);

    const result = await startModule(userId.trim(), moduleId);
    res.status(result.resumed ? 200 : 201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getState(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, moduleId } = req.params;
    if (!Types.ObjectId.isValid(moduleId)) throw new AppError("Invalid moduleId", 400);

    const state = await UserState.findOne({ userId, moduleId });
    if (!state) throw new AppError("No active session found for this user and module", 404);

    res.json({ success: true, data: state });
  } catch (err) {
    next(err);
  }
}

export async function getQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, moduleId, questionId } = req.params;
    const result = await resolveDeepLink(userId, moduleId, questionId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function answer(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, moduleId, questionId, optionIndex } = req.body;
    if (!userId || typeof userId !== "string" || userId.trim() === "") {
      throw new AppError("userId is required and must be a non-empty string", 400);
    }
    if (!moduleId) throw new AppError("moduleId is required", 400);
    if (!questionId) throw new AppError("questionId is required", 400);
    if (optionIndex === undefined || optionIndex === null) {
      throw new AppError("optionIndex is required", 400);
    }
    if (typeof optionIndex !== "number" || !Number.isInteger(optionIndex)) {
      throw new AppError("optionIndex must be an integer", 400);
    }

    const result = await answerQuestion(userId.trim(), moduleId, questionId, optionIndex);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.params;
    const { moduleId } = req.query;

    const filter: Record<string, unknown> = { userId };
    if (moduleId) {
      if (!Types.ObjectId.isValid(moduleId as string)) {
        throw new AppError("Invalid moduleId query param", 400);
      }
      filter.moduleId = moduleId;
    }

    const history = await ConversationHistory.find(filter)
      .sort({ timestamp: 1 })
      .populate("moduleId", "name");

    res.json({ success: true, count: history.length, data: history });
  } catch (err) {
    next(err);
  }
}

export async function back(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, moduleId } = req.body;
    if (!userId || typeof userId !== "string" || userId.trim() === "") {
      throw new AppError("userId is required and must be a non-empty string", 400);
    }
    if (!moduleId) throw new AppError("moduleId is required", 400);

    const result = await goBack(userId.trim(), moduleId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
