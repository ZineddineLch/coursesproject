import { Router } from "express";
import StatisticsController from "../controllers/statistics.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(auth);
router.use(authorize("ADMIN"));

/**
 * @openapi
 * /statistics:
 *   get:
 *     summary: Récupérer les rapports statistiques globaux de la plateforme (Admin uniquement)
 *     tags: [Admin - Statistics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Rapports financiers, utilisateurs, et cours les plus populaires
 */
router.get("/", StatisticsController.getPlatformStatistics);

export default router;
