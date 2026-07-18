import { Router } from "express";
import ScheduleController from "../controllers/schedule.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

// Only admin can access scheduling APIs
router.use(auth);
router.use(authorize("ADMIN"));

/**
 * @openapi
 * /schedule/teachers:
 *   get:
 *     summary: Récupérer tous les enseignants actifs avec leurs matières/niveaux pour planification (Admin uniquement)
 *     tags: [Admin - Scheduling]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste d'enseignants planifiables
 */
router.get("/teachers", ScheduleController.getTeachersForScheduling);

/**
 * @openapi
 * /schedule/sessions:
 *   post:
 *     summary: Planifier une séance de cours pour un enseignant (Admin uniquement)
 *     tags: [Admin - Scheduling]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - teacherProfileId
 *               - subjectId
 *               - levelId
 *               - scheduledAt
 *               - durationMinutes
 *             properties:
 *               teacherProfileId:
 *                 type: string
 *                 format: uuid
 *               subjectId:
 *                 type: string
 *                 format: uuid
 *               levelId:
 *                 type: string
 *                 format: uuid
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-08-01T14:00:00.000Z"
 *               durationMinutes:
 *                 type: integer
 *                 example: 60
 *     responses:
 *       201:
 *         description: Séance planifiée
 */
router.post("/sessions", ScheduleController.scheduleSession);

export default router;
