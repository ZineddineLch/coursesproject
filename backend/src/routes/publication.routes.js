import { Router } from "express";
import PublicationController from "../controllers/publication.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

// Publicly view announcements (or student access)
/**
 * @openapi
 * /publications:
 *   get:
 *     summary: Récupérer toutes les publications de séances actives (Public/Élève)
 *     tags: [Publications]
 *     responses:
 *       200:
 *         description: Liste de toutes les séances publiées
 */
router.get("/", PublicationController.getPublishedAnnouncements);

// Protected endpoints
router.use(auth);

/**
 * @openapi
 * /publications/sessions:
 *   get:
 *     summary: Récupérer toutes les séances planifiées de l'enseignant connecté (Publiées ou non)
 *     tags: [Publications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste de séances
 */
router.get("/sessions", authorize("TEACHER"), PublicationController.getTeacherScheduledSessions);

/**
 * @openapi
 * /publications:
 *   post:
 *     summary: Publier une séance planifiée en tant qu'annonce avec tarifs (Enseignant uniquement)
 *     tags: [Publications]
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
 *               - topic
 *               - description
 *               - livePrice
 *               - replayPrice
 *             properties:
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *               topic:
 *                 type: string
 *               description:
 *                 type: string
 *               livePrice:
 *                 type: number
 *               replayPrice:
 *                 type: number
 *     responses:
 *       201:
 *         description: Séance publiée avec succès
 */
router.post("/", authorize("TEACHER"), PublicationController.publishAnnouncement);

/**
 * @openapi
 * /publications/{id}:
 *   put:
 *     summary: Modifier les détails d'une publication existante (Enseignant uniquement)
 *     tags: [Publications]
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
 *             properties:
 *               topic:
 *                 type: string
 *               description:
 *                 type: string
 *               livePrice:
 *                 type: number
 *               replayPrice:
 *                 type: number
 *     responses:
 *       200:
 *         description: Publication mise à jour
 */
router.put("/:id", authorize("TEACHER"), PublicationController.updatePublication);

/**
 * @openapi
 * /publications/{id}:
 *   delete:
 *     summary: Supprimer une publication (dépublier la séance) (Enseignant uniquement)
 *     tags: [Publications]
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
 *         description: Publication supprimée
 */
router.delete("/:id", authorize("TEACHER"), PublicationController.deletePublication);

export default router;
