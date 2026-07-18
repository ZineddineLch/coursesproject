import { Router } from "express";
import PricingController from "../controllers/pricing.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(auth);
router.use(authorize("ADMIN"));

/**
 * @openapi
 * /pricing:
 *   get:
 *     summary: Récupérer la grille tarifaire complète configurée (Admin uniquement)
 *     tags: [Platform - Feedback & Pricing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Grille tarifaire complète
 */
router.get("/", PricingController.getPricingCatalog);

/**
 * @openapi
 * /pricing:
 *   post:
 *     summary: Configurer ou mettre à jour un tarif pour une combinaison matière/niveau (Admin uniquement)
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
 *               - subjectId
 *               - levelId
 *               - livePrice
 *               - replayPrice
 *             properties:
 *               subjectId:
 *                 type: string
 *                 format: uuid
 *               levelId:
 *                 type: string
 *                 format: uuid
 *               livePrice:
 *                 type: number
 *               replayPrice:
 *                 type: number
 *     responses:
 *       200:
 *         description: Tarif enregistré
 */
router.post("/", PricingController.upsertPricing);

export default router;
