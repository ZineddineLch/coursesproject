import { Router } from "express";
import SessionController from "../controllers/session.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

router.use(auth);

/**
 * @openapi
 * /sessions/{id}/cancel-request:
 *   post:
 *     summary: Demander l'annulation d'une séance (Enseignant uniquement)
 *     tags: [Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: Demande d'annulation enregistrée
 */
router.post("/:id/cancel-request", authorize("TEACHER"), SessionController.requestCancellation);

/**
 * @openapi
 * /sessions/admin/cancellations:
 *   get:
 *     summary: Consulter toutes les demandes d'annulation de séances en attente (Admin uniquement)
 *     tags: [Admin - Sessions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste de demandes d'annulation
 */
router.get("/admin/cancellations", authorize("ADMIN"), SessionController.getPendingCancellations);

/**
 * @openapi
 * /sessions/admin/cancellations/{id}/approve:
 *   patch:
 *     summary: Approuver une demande d'annulation de séance (Admin uniquement)
 *     tags: [Admin - Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Demande approuvée, séance annulée
 */
router.patch("/admin/cancellations/:id/approve", authorize("ADMIN"), SessionController.approveCancellation);

/**
 * @openapi
 * /sessions/admin/cancellations/{id}/reject:
 *   patch:
 *     summary: Rejeter une demande d'annulation de séance (Admin uniquement)
 *     tags: [Admin - Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Demande rejetée
 */
router.patch("/admin/cancellations/:id/reject", authorize("ADMIN"), SessionController.rejectCancellation);

export default router;
