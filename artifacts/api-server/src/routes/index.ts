import { Router, type IRouter } from "express";
import healthRouter from "./health";
import bgRemoveRouter from "./bg-remove";
import jerseyApplyRouter from "./jersey-apply";
import facebookAuthRouter from "./auth-facebook";

const router: IRouter = Router();

router.use(healthRouter);
router.use(bgRemoveRouter);
router.use(jerseyApplyRouter);
router.use(facebookAuthRouter);

export default router;
