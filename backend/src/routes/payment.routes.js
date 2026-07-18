import { Router } from "express";
import PaymentController from "../controllers/payment.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(auth);

/**
 * @openapi
 * /payments/session:
 *   post:
 *     summary: Payer une inscription à une séance en direct (Élève uniquement)
 *     tags: [Payments & Ledger]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - enrollmentRequestId
 *               - cardNumber
 *               - cvv
 *             properties:
 *               enrollmentRequestId:
 *                 type: string
 *                 format: uuid
 *               cardNumber:
 *                 type: string
 *                 example: "1234567812345678"
 *               cvv:
 *                 type: string
 *                 example: "123"
 *     responses:
 *       200:
 *         description: Paiement validé, inscription confirmée
 */
router.post("/session", authorize("STUDENT"), PaymentController.payForSession);

/**
 * @openapi
 * /payments/replay:
 *   post:
 *     summary: Acheter le replay d'une séance (Élève uniquement)
 *     tags: [Payments & Ledger]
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
 *               - cardNumber
 *               - cvv
 *             properties:
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *               cardNumber:
 *                 type: string
 *                 example: "1234567812345678"
 *               cvv:
 *                 type: string
 *                 example: "123"
 *     responses:
 *       200:
 *         description: Replay acheté avec succès
 */
router.post("/replay", authorize("STUDENT"), PaymentController.buyReplay);

/**
 * @openapi
 * /payments/teacher/revenue:
 *   get:
 *     summary: Récupérer les revenus et le grand livre des transactions de l'enseignant connecté
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistiques de revenus et historique de ventes
 */
router.get("/revenue", authorize("TEACHER"), PaymentController.getTeacherRevenue);

export default router;
