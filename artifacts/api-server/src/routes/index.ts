import { Router, type IRouter } from "express";
import healthRouter from "./health";
import temosBolsaRouter from "./temos-bolsa";
import engajjiRouter from "./engajji";
import simulationRouter from "./simulation";

const router: IRouter = Router();

router.use(healthRouter);
router.use(temosBolsaRouter);
router.use(engajjiRouter);
router.use(simulationRouter);

export default router;
