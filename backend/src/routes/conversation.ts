import { Router } from "express";
import * as conversationController from "../controllers/conversationController";

const router = Router();

router.post("/start", conversationController.start);
router.get("/state/:userId/:moduleId", conversationController.getState);
router.get("/question/:userId/:moduleId/:questionId", conversationController.getQuestion);
router.post("/answer", conversationController.answer);
router.get("/history/:userId", conversationController.getHistory);
router.post("/back", conversationController.back);

export default router;
