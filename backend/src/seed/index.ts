import { Types } from "mongoose";
import { Module } from "../models/Module";
import { Question } from "../models/Question";

export interface SeedResult {
  modules: { name: string; id: string }[];
  questionCount: number;
}

export async function seedData(): Promise<SeedResult> {
  await Question.deleteMany({});
  await Module.deleteMany({});

  const moodModuleId = new Types.ObjectId();
  const sleepModuleId = new Types.ObjectId();
  const anxietyModuleId = new Types.ObjectId();

  const moodQ1Id = new Types.ObjectId();
  const moodQ2Id = new Types.ObjectId();
  const moodQ3Id = new Types.ObjectId();
  const moodQ4Id = new Types.ObjectId();
  const moodQ5Id = new Types.ObjectId();
  const moodQ6Id = new Types.ObjectId();

  const sleepQ1Id = new Types.ObjectId();
  const sleepQ2Id = new Types.ObjectId();
  const sleepQ3Id = new Types.ObjectId();
  const sleepQ4Id = new Types.ObjectId();
  const sleepQ5Id = new Types.ObjectId();

  const anxietyQ1Id = new Types.ObjectId();
  const anxietyQ2Id = new Types.ObjectId();
  const anxietyQ3Id = new Types.ObjectId();
  const anxietyQ4Id = new Types.ObjectId();

  await Question.insertMany([
    {
      _id: moodQ1Id,
      moduleId: moodModuleId,
      text: "How are you feeling today?",
      isCheckpoint: false,
      options: [
        { text: "I'm feeling great!", nextQuestionId: moodQ2Id, nextModuleId: null },
        { text: "Not so good", nextQuestionId: moodQ3Id, nextModuleId: null },
        { text: "Somewhere in between", nextQuestionId: moodQ2Id, nextModuleId: null },
      ],
    },
    {
      _id: moodQ2Id,
      moduleId: moodModuleId,
      text: "What has been bringing you joy recently?",
      isCheckpoint: false,
      options: [
        { text: "Work / Hobbies", nextQuestionId: moodQ4Id, nextModuleId: null },
        { text: "Family & Friends", nextQuestionId: moodQ4Id, nextModuleId: null },
        { text: "Nothing in particular", nextQuestionId: moodQ3Id, nextModuleId: null },
      ],
    },
    {
      _id: moodQ3Id,
      moduleId: moodModuleId,
      text: "How long have you been feeling this way? (This is a checkpoint — previous context resets)",
      isCheckpoint: true,
      options: [
        { text: "Just today", nextQuestionId: moodQ4Id, nextModuleId: null },
        { text: "A few days", nextQuestionId: moodQ4Id, nextModuleId: null },
        { text: "Weeks or more", nextQuestionId: moodQ5Id, nextModuleId: null },
      ],
    },
    {
      _id: moodQ4Id,
      moduleId: moodModuleId,
      text: "Would you like to explore your sleep patterns?",
      isCheckpoint: false,
      options: [
        { text: "Yes, let's do that", nextQuestionId: sleepQ1Id, nextModuleId: sleepModuleId },
        { text: "No, continue here", nextQuestionId: moodQ6Id, nextModuleId: null },
      ],
    },
    {
      _id: moodQ5Id,
      moduleId: moodModuleId,
      text: "Have you spoken to anyone about how you feel?",
      isCheckpoint: false,
      options: [
        { text: "Yes, a friend or family", nextQuestionId: moodQ6Id, nextModuleId: null },
        { text: "No, I haven't", nextQuestionId: moodQ6Id, nextModuleId: null },
        { text: "I've seen a professional", nextQuestionId: moodQ6Id, nextModuleId: null },
      ],
    },
    {
      _id: moodQ6Id,
      moduleId: moodModuleId,
      text: "Thank you for sharing. Would you also like to check in on anxiety?",
      isCheckpoint: false,
      options: [
        { text: "Yes, check anxiety", nextQuestionId: anxietyQ1Id, nextModuleId: anxietyModuleId },
        { text: "No, I'm done for now", nextQuestionId: null, nextModuleId: null },
      ],
    },
    {
      _id: sleepQ1Id,
      moduleId: sleepModuleId,
      text: "How many hours of sleep do you typically get per night?",
      isCheckpoint: false,
      options: [
        { text: "Less than 5 hours", nextQuestionId: sleepQ2Id, nextModuleId: null },
        { text: "5–7 hours", nextQuestionId: sleepQ2Id, nextModuleId: null },
        { text: "7–9 hours", nextQuestionId: sleepQ3Id, nextModuleId: null },
        { text: "More than 9 hours", nextQuestionId: sleepQ3Id, nextModuleId: null },
      ],
    },
    {
      _id: sleepQ2Id,
      moduleId: sleepModuleId,
      text: "Do you often wake up during the night?",
      isCheckpoint: false,
      options: [
        { text: "Yes, frequently", nextQuestionId: sleepQ4Id, nextModuleId: null },
        { text: "Occasionally", nextQuestionId: sleepQ4Id, nextModuleId: null },
        { text: "Rarely or never", nextQuestionId: sleepQ3Id, nextModuleId: null },
      ],
    },
    {
      _id: sleepQ3Id,
      moduleId: sleepModuleId,
      text: "Do you feel rested when you wake up?",
      isCheckpoint: false,
      options: [
        { text: "Yes, most mornings", nextQuestionId: sleepQ5Id, nextModuleId: null },
        { text: "Sometimes", nextQuestionId: sleepQ5Id, nextModuleId: null },
        { text: "Rarely", nextQuestionId: sleepQ4Id, nextModuleId: null },
      ],
    },
    {
      _id: sleepQ4Id,
      moduleId: sleepModuleId,
      text: "Do you use any screens (phone, TV) within an hour of bedtime?",
      isCheckpoint: false,
      options: [
        { text: "Yes, always", nextQuestionId: sleepQ5Id, nextModuleId: null },
        { text: "Sometimes", nextQuestionId: sleepQ5Id, nextModuleId: null },
        { text: "Never", nextQuestionId: sleepQ5Id, nextModuleId: null },
      ],
    },
    {
      _id: sleepQ5Id,
      moduleId: sleepModuleId,
      text: "Would you like to go back and check your mood, or are you done with sleep?",
      isCheckpoint: false,
      options: [
        { text: "Go back to Mood Check", nextQuestionId: moodQ1Id, nextModuleId: moodModuleId },
        { text: "Done for now", nextQuestionId: null, nextModuleId: null },
      ],
    },
    {
      _id: anxietyQ1Id,
      moduleId: anxietyModuleId,
      text: "How often do you feel nervous, anxious, or on edge?",
      isCheckpoint: false,
      options: [
        { text: "Not at all", nextQuestionId: anxietyQ2Id, nextModuleId: null },
        { text: "Several days", nextQuestionId: anxietyQ2Id, nextModuleId: null },
        { text: "More than half the days", nextQuestionId: anxietyQ2Id, nextModuleId: null },
        { text: "Nearly every day", nextQuestionId: anxietyQ2Id, nextModuleId: null },
      ],
    },
    {
      _id: anxietyQ2Id,
      moduleId: anxietyModuleId,
      text: "Do you find it hard to stop or control worrying?",
      isCheckpoint: false,
      options: [
        { text: "Not at all", nextQuestionId: anxietyQ3Id, nextModuleId: null },
        { text: "Sometimes", nextQuestionId: anxietyQ3Id, nextModuleId: null },
        { text: "Often", nextQuestionId: anxietyQ3Id, nextModuleId: null },
      ],
    },
    {
      _id: anxietyQ3Id,
      moduleId: anxietyModuleId,
      text: "Do you experience physical symptoms (racing heart, sweating) when anxious?",
      isCheckpoint: false,
      options: [
        { text: "Yes, regularly", nextQuestionId: anxietyQ4Id, nextModuleId: null },
        { text: "Occasionally", nextQuestionId: anxietyQ4Id, nextModuleId: null },
        { text: "Not really", nextQuestionId: anxietyQ4Id, nextModuleId: null },
      ],
    },
    {
      _id: anxietyQ4Id,
      moduleId: anxietyModuleId,
      text: "Would you like to explore your sleep to understand anxiety better?",
      isCheckpoint: false,
      options: [
        { text: "Yes, check sleep now", nextQuestionId: sleepQ1Id, nextModuleId: sleepModuleId },
        { text: "No, I'm done", nextQuestionId: null, nextModuleId: null },
      ],
    },
  ]);

  await Module.insertMany([
    { _id: moodModuleId, name: "Mood Check", description: "Understand your current emotional state", firstQuestionId: moodQ1Id },
    { _id: sleepModuleId, name: "Sleep Assessment", description: "Explore your sleep patterns and quality", firstQuestionId: sleepQ1Id },
    { _id: anxietyModuleId, name: "Anxiety Screener", description: "Gauge your anxiety levels", firstQuestionId: anxietyQ1Id },
  ]);

  return {
    modules: [
      { name: "Mood Check", id: moodModuleId.toString() },
      { name: "Sleep Assessment", id: sleepModuleId.toString() },
      { name: "Anxiety Screener", id: anxietyModuleId.toString() },
    ],
    questionCount: 15,
  };
}
