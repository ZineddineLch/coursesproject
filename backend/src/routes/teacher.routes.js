import { Router } from "express";
import TeacherController from "../controllers/teacher.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

// ==========================================
// Admin-only endpoints for managing teacher applications
// ==========================================

/**
 * @openapi
 * /teachers/admin/pending:
 *   get:
 *     summary: Récupérer les candidatures d'enseignants en attente (Admin uniquement)
 *     tags: [Admin - Teachers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des candidatures récupérée
 */
router.get(
  "/admin/pending",
  auth,
  authorize("ADMIN"),
  TeacherController.getPendingApplications
);

/**
 * @openapi
 * /teachers/admin/applications/{id}:
 *   get:
 *     summary: Récupérer les détails d'une candidature (Admin uniquement)
 *     tags: [Admin - Teachers]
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
 *         description: Détails de la candidature récupérés
 */
router.get(
  "/admin/applications/:id",
  auth,
  authorize("ADMIN"),
  TeacherController.getApplication
);

/**
 * @openapi
 * /teachers/admin/applications/{id}/approve:
 *   patch:
 *     summary: Approuver une candidature d'enseignant (Admin uniquement)
 *     tags: [Admin - Teachers]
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
 *         description: Candidature approuvée avec succès
 */
router.patch(
  "/admin/applications/:id/approve",
  auth,
  authorize("ADMIN"),
  TeacherController.approveTeacher
);

/**
 * @openapi
 * /teachers/admin/applications/{id}/reject:
 *   patch:
 *     summary: Rejeter une candidature d'enseignant (Admin uniquement)
 *     tags: [Admin - Teachers]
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
 *               - rejectionReason
 *             properties:
 *               rejectionReason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Candidature rejetée
 */
router.patch(
  "/admin/applications/:id/reject",
  auth,
  authorize("ADMIN"),
  TeacherController.rejectTeacher
);


// ==========================================
// Teacher endpoints for managing their profile (subjects, levels, availability)
// ==========================================

/**
 * @openapi
 * /teachers/subjects/available:
 *   get:
 *     summary: Récupérer toutes les matières disponibles dans la base de données (Enseignant uniquement)
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des matières
 */
router.get(
  "/subjects/available",
  auth,
  authorize("TEACHER", "ADMIN"),
  TeacherController.getAvailableSubjects
);

/**
 * @openapi
 * /teachers/subjects:
 *   get:
 *     summary: Récupérer les matières déclarées par l'enseignant connecté
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des matières déclarées
 */
router.get(
  "/subjects",
  auth,
  authorize("TEACHER"),
  TeacherController.getTeacherSubjects
);

/**
 * @openapi
 * /teachers/subjects:
 *   post:
 *     summary: Déclarer les matières enseignées par l'enseignant connecté
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subjectIds
 *             properties:
 *               subjectIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: Matières enregistrées avec succès
 */
router.post(
  "/subjects",
  auth,
  authorize("TEACHER"),
  TeacherController.saveTeacherSubjects
);

/**
 * @openapi
 * /teachers/levels/available:
 *   get:
 *     summary: Récupérer tous les niveaux scolaires disponibles (Enseignant uniquement)
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des niveaux
 */
router.get(
  "/levels/available",
  auth,
  authorize("TEACHER", "ADMIN"),
  TeacherController.getAvailableLevels
);

/**
 * @openapi
 * /teachers/subjects/{teacherSubjectId}/levels:
 *   post:
 *     summary: Associer des niveaux d'enseignement à une matière spécifique de l'enseignant
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teacherSubjectId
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
 *               - levelIds
 *             properties:
 *               levelIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: Niveaux mis à jour avec succès
 */
router.post(
  "/subjects/:teacherSubjectId/levels",
  auth,
  authorize("TEACHER"),
  TeacherController.saveTeacherSubjectLevels
);

/**
 * @openapi
 * /teachers/availability:
 *   get:
 *     summary: Récupérer la liste des disponibilités hebdomadaires de l'enseignant connecté
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des créneaux de disponibilité
 */
router.get(
  "/availability",
  auth,
  authorize("TEACHER"),
  TeacherController.getAvailability
);

/**
 * @openapi
 * /teachers/availability:
 *   post:
 *     summary: Ajouter un nouveau créneau de disponibilité hebdomadaire
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - dayOfWeek
 *               - startTime
 *               - endTime
 *             properties:
 *               dayOfWeek:
 *                 type: string
 *                 enum: [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY]
 *               startTime:
 *                 type: string
 *                 example: "14:00"
 *               endTime:
 *                 type: string
 *                 example: "16:00"
 *     responses:
 *       201:
 *         description: Créneau ajouté avec succès
 */
router.post(
  "/availability",
  auth,
  authorize("TEACHER"),
  TeacherController.addAvailability
);

/**
 * @openapi
 * /teachers/availability/{id}:
 *   delete:
 *     summary: Supprimer un créneau de disponibilité hebdomadaire
 *     tags: [Teacher - Management]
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
 *         description: Créneau supprimé avec succès
 */
router.delete(
  "/availability/:id",
  auth,
  authorize("TEACHER"),
  TeacherController.removeAvailability
);

/**
 * @openapi
 * /teachers/availability:
 *   put:
 *     summary: Remplacer le calendrier de disponibilités hebdomadaires de l'enseignant
 *     tags: [Teacher - Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - slots
 *             properties:
 *               slots:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - dayOfWeek
 *                     - startTime
 *                     - endTime
 *                   properties:
 *                     dayOfWeek:
 *                       type: string
 *                       enum: [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY]
 *                     startTime:
 *                       type: string
 *                       example: "09:00"
 *                     endTime:
 *                       type: string
 *                       example: "12:00"
 *     responses:
 *       200:
 *         description: Calendrier mis à jour avec succès
 */
router.put(
  "/availability",
  auth,
  authorize("TEACHER"),
  TeacherController.replaceAvailability
);

export default router;
