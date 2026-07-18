import { Router } from "express";
import FeedbackController from "../controllers/feedback.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(auth);

/**
 * @openapi
 * /feedback:
 *   post:
 *     summary: Laisser un commentaire et une note pour une séance terminée (Élève uniquement)
 *     tags: [Platform - Feedback & Pricing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessionId
 *               - rating
 *               - comment
 *             properties:
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 example: 5
 *               comment:
 *                 type: string
 *                 example: "Excellent cours, très clair et dynamique !"
 *     responses:
 *       201:
 *         description: Commentaire enregistré
 */
router.post("/", authorize("STUDENT"), FeedbackController.submitFeedback);

/**
 * @openapi
 * /feedback/admin:
 *   get:
 *     summary: Consulter tous les retours d'expérience et commentaires élèves (Admin uniquement)
 *     tags: [Admin - Feedback]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des retours d'expérience
 */
router.get("/admin", authorize("ADMIN"), FeedbackController.getAllFeedback);

export default router;
