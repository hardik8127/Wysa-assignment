import { Types } from "mongoose";
import { Module } from "../models/Module";
import { Question, IOption } from "../models/Question";
import { UserState } from "../models/UserState";
import { ConversationHistory } from "../models/ConversationHistory";

export interface StartModuleResult {
  userId: string;
  moduleId: string;
  moduleName: string;
  currentQuestionId: string;
  question: object;
  resumed: boolean;
}

export interface AnswerResult {
  userId: string;
  nextQuestionId: string | null;
  nextModuleId: string | null;
  nextQuestion: object | null;
  moduleSwitched: boolean;
  checkpointReached: boolean;
  conversationEnded: boolean;
}

export interface DeepLinkResult {
  question: object;
  redirected: boolean;
  redirectReason?: string;
  currentQuestionId: string;
}

export async function startModule(
  userId: string,
  moduleId: string
): Promise<StartModuleResult> {
  if (!Types.ObjectId.isValid(moduleId)) {
    throw new AppError("Invalid moduleId", 400);
  }

  const mod = await Module.findById(moduleId);
  if (!mod) throw new AppError("Module not found", 404);

  const firstQ = await Question.findById(mod.firstQuestionId);
  if (!firstQ) {
    throw new AppError(
      "Module configuration error: firstQuestion reference is broken",
      500
    );
  }

  let state = await UserState.findOne({ userId, moduleId });
  let resumed = false;

  if (!state) {
    state = await UserState.create({
      userId,
      moduleId,
      currentQuestionId: mod.firstQuestionId,
      visitedQuestions: [mod.firstQuestionId],
    });
  } else {
    resumed = true;
  }

  const currentQ = await Question.findById(state.currentQuestionId);
  if (!currentQ) {
    state.currentQuestionId = mod.firstQuestionId;
    state.visitedQuestions = [mod.firstQuestionId];
    await state.save();
    return {
      userId,
      moduleId,
      moduleName: mod.name,
      currentQuestionId: mod.firstQuestionId.toString(),
      question: serializeQuestion(firstQ),
      resumed: true,
    };
  }

  return {
    userId,
    moduleId,
    moduleName: mod.name,
    currentQuestionId: state.currentQuestionId.toString(),
    question: serializeQuestion(currentQ),
    resumed,
  };
}

export async function answerQuestion(
  userId: string,
  moduleId: string,
  questionId: string,
  optionIndex: number
): Promise<AnswerResult> {
  if (!Types.ObjectId.isValid(moduleId)) throw new AppError("Invalid moduleId", 400);
  if (!Types.ObjectId.isValid(questionId)) throw new AppError("Invalid questionId", 400);

  const state = await UserState.findOne({ userId, moduleId });
  if (!state) {
    throw new AppError(
      "No active session for this module. Call /start first.",
      404
    );
  }

  if (state.currentQuestionId.toString() !== questionId) {
    throw new AppError(
      `Question mismatch: expected ${state.currentQuestionId}, got ${questionId}. Use GET /state to retrieve the current question.`,
      409
    );
  }

  const question = await Question.findById(questionId);
  if (!question) {
    throw new AppError("Question not found — it may have been deleted.", 404);
  }

  if (optionIndex < 0 || optionIndex >= question.options.length) {
    throw new AppError(
      `Invalid option index ${optionIndex}. Valid range: 0–${question.options.length - 1}`,
      400
    );
  }

  const selectedOption = question.options[optionIndex];

  await ConversationHistory.create({
    userId,
    moduleId,
    questionId,
    questionText: question.text,
    selectedOptionIndex: optionIndex,
    selectedOptionText: selectedOption.text,
    timestamp: new Date(),
  });

  const nextQId = selectedOption.nextQuestionId;
  const nextModId = selectedOption.nextModuleId;

  if (!nextQId && !nextModId) {
    state.visitedQuestions.push(question._id as Types.ObjectId);
    await state.save();
    return {
      userId,
      nextQuestionId: null,
      nextModuleId: null,
      nextQuestion: null,
      moduleSwitched: false,
      checkpointReached: false,
      conversationEnded: true,
    };
  }

  let targetModuleId = moduleId;
  let moduleSwitched = false;

  if (nextModId) {
    const nextMod = await Module.findById(nextModId);
    if (!nextMod) {
      throw new AppError(
        "Target module not found — it may have been deleted.",
        404
      );
    }
    targetModuleId = nextModId.toString();
    moduleSwitched = true;
  }

  if (!nextQId) {
    throw new AppError("Option references a module switch but no nextQuestionId.", 500);
  }

  const nextQuestion = await Question.findById(nextQId);
  if (!nextQuestion) {
    throw new AppError(
      "Next question not found — broken reference detected. Current question preserved.",
      500
    );
  }

  let checkpointReached = false;

  if (nextQuestion.isCheckpoint) {
    checkpointReached = true;
    const targetState = await UserState.findOneAndUpdate(
      { userId, moduleId: targetModuleId },
      {
        userId,
        moduleId: targetModuleId,
        currentQuestionId: nextQId,
        visitedQuestions: [nextQId],
      },
      { upsert: true, new: true }
    );
    if (!targetState) throw new AppError("Failed to update user state", 500);

    if (!moduleSwitched) {
      return {
        userId,
        nextQuestionId: nextQId.toString(),
        nextModuleId: null,
        nextQuestion: serializeQuestion(nextQuestion),
        moduleSwitched: false,
        checkpointReached: true,
        conversationEnded: false,
      };
    }
  }

  if (moduleSwitched) {
    state.visitedQuestions.push(question._id as Types.ObjectId);
    await state.save();

    const existingTargetState = await UserState.findOne({
      userId,
      moduleId: targetModuleId,
    });

    if (existingTargetState) {
      if (!checkpointReached) {
        existingTargetState.currentQuestionId = nextQId;
        existingTargetState.visitedQuestions.push(nextQId);
        await existingTargetState.save();
      }
    } else {
      await UserState.create({
        userId,
        moduleId: targetModuleId,
        currentQuestionId: nextQId,
        visitedQuestions: [nextQId],
      });
    }

    return {
      userId,
      nextQuestionId: nextQId.toString(),
      nextModuleId: targetModuleId,
      nextQuestion: serializeQuestion(nextQuestion),
      moduleSwitched: true,
      checkpointReached,
      conversationEnded: false,
    };
  }

  state.visitedQuestions.push(question._id as Types.ObjectId);
  state.currentQuestionId = nextQId;
  await state.save();

  return {
    userId,
    nextQuestionId: nextQId.toString(),
    nextModuleId: null,
    nextQuestion: serializeQuestion(nextQuestion),
    moduleSwitched: false,
    checkpointReached,
    conversationEnded: false,
  };
}

export async function resolveDeepLink(
  userId: string,
  moduleId: string,
  questionId: string
): Promise<DeepLinkResult> {
  if (!Types.ObjectId.isValid(moduleId)) throw new AppError("Invalid moduleId", 400);
  if (!Types.ObjectId.isValid(questionId)) throw new AppError("Invalid questionId", 400);

  const state = await UserState.findOne({ userId, moduleId });

  if (!state) {
    const mod = await Module.findById(moduleId);
    if (!mod) throw new AppError("Module not found", 404);

    const firstQ = await Question.findById(mod.firstQuestionId);
    if (!firstQ) throw new AppError("Module first question is broken", 500);

    const newState = await UserState.create({
      userId,
      moduleId,
      currentQuestionId: mod.firstQuestionId,
      visitedQuestions: [mod.firstQuestionId],
    });

    const requestedQ = await Question.findById(questionId);
    const isValid = requestedQ && newState.currentQuestionId.toString() === questionId;

    if (isValid) {
      return {
        question: serializeQuestion(requestedQ!),
        redirected: false,
        currentQuestionId: questionId,
      };
    }

    return {
      question: serializeQuestion(firstQ),
      redirected: true,
      redirectReason: "No session existed; started from beginning.",
      currentQuestionId: mod.firstQuestionId.toString(),
    };
  }

  if (state.currentQuestionId.toString() === questionId) {
    const question = await Question.findById(questionId);
    if (!question) {
      throw new AppError("Question not found — it may have been deleted.", 404);
    }
    return {
      question: serializeQuestion(question),
      redirected: false,
      currentQuestionId: questionId,
    };
  }

  const currentQ = await Question.findById(state.currentQuestionId);
  if (!currentQ) {
    const mod = await Module.findById(moduleId);
    if (!mod) throw new AppError("Module not found", 404);
    throw new AppError(
      "Current question reference is broken. Please contact support.",
      500
    );
  }

  return {
    question: serializeQuestion(currentQ),
    redirected: true,
    redirectReason: `Requested question ${questionId} is not the current active question. Returning current state.`,
    currentQuestionId: state.currentQuestionId.toString(),
  };
}

export async function goBack(
  userId: string,
  moduleId: string
): Promise<{ question: object; currentQuestionId: string }> {
  if (!Types.ObjectId.isValid(moduleId)) throw new AppError("Invalid moduleId", 400);

  const state = await UserState.findOne({ userId, moduleId });
  if (!state) throw new AppError("No active session for this module.", 404);

  if (state.visitedQuestions.length <= 1) {
    throw new AppError("Already at the first question — cannot go further back.", 400);
  }

  state.visitedQuestions.pop();
  const prevId = state.visitedQuestions[state.visitedQuestions.length - 1];
  state.currentQuestionId = prevId;
  await state.save();

  const question = await Question.findById(prevId);
  if (!question) {
    throw new AppError("Previous question reference is broken.", 500);
  }

  return { question: serializeQuestion(question), currentQuestionId: prevId.toString() };
}

function serializeQuestion(q: InstanceType<typeof Question>) {
  return {
    _id: q._id,
    moduleId: q.moduleId,
    text: q.text,
    isCheckpoint: q.isCheckpoint,
    options: q.options.map((o: IOption, i: number) => ({
      index: i,
      text: o.text,
      nextQuestionId: o.nextQuestionId,
      nextModuleId: o.nextModuleId,
    })),
  };
}

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}
