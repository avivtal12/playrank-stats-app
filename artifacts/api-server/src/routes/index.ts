import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bgRemoveRouter from "./bg-remove";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bgRemoveRouter);

export default router;
