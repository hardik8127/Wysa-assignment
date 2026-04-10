import { Request, Response, NextFunction } from "express";
import { Types } from "mongoose";
import { Module } from "../models/Module";
import { Question } from "../models/Question";
import { seedData } from "../seed";
import { AppError } from "../services/flowService";

export async function createModule(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, firstQuestionId } = req.body;
    if (!name) throw new AppError("name is required", 400);
    if (!firstQuestionId || !Types.ObjectId.isValid(firstQuestionId)) {
      throw new AppError("Valid firstQuestionId is required", 400);
    }
    const questionExists = await Question.findById(firstQuestionId);
    if (!questionExists) throw new AppError("firstQuestionId does not reference an existing question", 400);

    const mod = await Module.create({ name, description, firstQuestionId });
    res.status(201).json({ success: true, data: mod });
  } catch (err) {
    next(err);
  }
}

export async function listModules(_req: Request, res: Response, next: NextFunction) {
  try {
    const modules = await Module.find().sort({ createdAt: -1 });
    res.json({ success: true, data: modules });
  } catch (err) {
    next(err);
  }
}

export async function getModule(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid module id", 400);
    const mod = await Module.findById(req.params.id);
    if (!mod) throw new AppError("Module not found", 404);
    res.json({ success: true, data: mod });
  } catch (err) {
    next(err);
  }
}

export async function deleteModule(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid module id", 400);
    const mod = await Module.findByIdAndDelete(req.params.id);
    if (!mod) throw new AppError("Module not found", 404);
    res.json({ success: true, message: "Module deleted" });
  } catch (err) {
    next(err);
  }
}

export async function createQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const { moduleId, text, isCheckpoint, options } = req.body;
    if (!moduleId || !Types.ObjectId.isValid(moduleId)) throw new AppError("Valid moduleId is required", 400);
    if (!text) throw new AppError("text is required", 400);

    const modExists = await Module.findById(moduleId);
    if (!modExists) throw new AppError("moduleId does not reference an existing module", 400);

    const question = await Question.create({
      moduleId,
      text,
      isCheckpoint: isCheckpoint ?? false,
      options: options ?? [],
    });
    res.status(201).json({ success: true, data: question });
  } catch (err) {
    next(err);
  }
}

export async function listQuestions(_req: Request, res: Response, next: NextFunction) {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    res.json({ success: true, data: questions });
  } catch (err) {
    next(err);
  }
}

export async function getQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid question id", 400);
    const question = await Question.findById(req.params.id);
    if (!question) throw new AppError("Question not found", 404);
    res.json({ success: true, data: question });
  } catch (err) {
    next(err);
  }
}

export async function updateQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid question id", 400);
    const { text, isCheckpoint, options } = req.body;
    const question = await Question.findByIdAndUpdate(
      req.params.id,
      {
        ...(text !== undefined && { text }),
        ...(isCheckpoint !== undefined && { isCheckpoint }),
        ...(options !== undefined && { options }),
      },
      { new: true, runValidators: true }
    );
    if (!question) throw new AppError("Question not found", 404);
    res.json({ success: true, data: question });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    if (!Types.ObjectId.isValid(req.params.id)) throw new AppError("Invalid question id", 400);
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) throw new AppError("Question not found", 404);
    res.json({ success: true, message: "Question deleted" });
  } catch (err) {
    next(err);
  }
}

export async function runSeed(_req: Request, res: Response, next: NextFunction) {
  try {
    const result = await seedData();
    res.status(201).json({ success: true, message: "Seed data loaded", data: result });
  } catch (err) {
    next(err);
  }
}
