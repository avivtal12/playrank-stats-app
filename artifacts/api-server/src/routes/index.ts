import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bgRemoveRouter from "./bg-remove";
import jerseyApplyRouter from "./jersey-apply";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bgRemoveRouter);
router.use(jerseyApplyRouter);

export default router;
