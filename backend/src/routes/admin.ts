import { Router } from "express";
import * as adminController from "../controllers/adminController";

const router = Router();

router.post("/modules", adminController.createModule);
router.get("/modules", adminController.listModules);
router.get("/modules/:id", adminController.getModule);
router.delete("/modules/:id", adminController.deleteModule);

router.post("/questions", adminController.createQuestion);
router.get("/questions", adminController.listQuestions);
router.get("/questions/:id", adminController.getQuestion);
router.put("/questions/:id", adminController.updateQuestion);
router.delete("/questions/:id", adminController.deleteQuestion);

router.post("/seed", adminController.runSeed);

export default router;
