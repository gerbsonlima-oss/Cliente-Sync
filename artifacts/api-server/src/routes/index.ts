import { Router, type IRouter } from "express";
import healthRouter from "./health";
import temosBolsaRouter from "./temos-bolsa";
import engajjiRouter from "./engajji";
import simulationRouter from "./simulation";
import exportRouter from "./export";

const router: IRouter = Router();

router.use(healthRouter);
router.use(temosBolsaRouter);
router.use(engajjiRouter);
router.use(simulationRouter);
router.use(exportRouter);

export default router;
