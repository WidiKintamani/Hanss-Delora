import { Router, type IRouter } from "express";
import healthRouter from "./health";
import deloraRouter from "./delora";

const router: IRouter = Router();

router.use(healthRouter);
router.use(deloraRouter);

export default router;
