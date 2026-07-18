import { Router } from "express";
import EnrollmentController from "../controllers/enrollment.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

// ==========================================
// Public/Student search endpoints
// ==========================================

/**
 * @openapi
 * /enrollments/search/teachers:
 *   get:
 *     summary: Rechercher des enseignants actifs par nom ou matière
 *     tags: [Search & Enrollments]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste d'enseignants
 */
router.get("/search/teachers", EnrollmentController.searchTeachers);

/**
 * @openapi
 * /enrollments/search/courses:
 *   get:
 *     summary: Rechercher des cours/séances publiés par thème, matière ou niveau
 *     tags: [Search & Enrollments]
 *     parameters:
 *       - in: query
 *         name: topic
 *         schema:
 *           type: string
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: string
 *       - in: query
 *         name: levelId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste de publications
 */
router.get("/search/courses", EnrollmentController.searchCourses);

/**
 * @openapi
 * /enrollments/teachers/{id}/profile:
 *   get:
 *     summary: Consulter la page de profil public d'un enseignant
 *     tags: [Search & Enrollments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Profil public avec cours publiés
 */
router.get("/teachers/:id/profile", EnrollmentController.getTeacherPublicProfile);


// ==========================================
// Student booking & Teacher review endpoints
// ==========================================

// Authenticated endpoints
router.use(auth);

/**
 * @openapi
 * /enrollments/student:
 *   get:
 *     summary: Consulter toutes les inscriptions de l'élève connecté
 *     tags: [Search & Enrollments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste d'inscriptions de l'élève
 */
router.get("/student", authorize("STUDENT"), EnrollmentController.getStudentEnrollments);

/**
 * @openapi
 * /enrollments:
 *   post:
 *     summary: Soumettre une demande d'inscription à un cours (Élève uniquement)
 *     tags: [Search & Enrollments]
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
 *             properties:
 *               sessionId:
 *                 type: string
 *                 format: uuid
 *               type:
 *                 type: string
 *                 enum: [LIVE, REPLAY]
 *                 example: LIVE
 *     responses:
 *       201:
 *         description: Demande d'inscription soumise
 */
router.post("/", authorize("STUDENT"), EnrollmentController.requestEnrollment);

/**
 * @openapi
 * /enrollments/teacher/pending:
 *   get:
 *     summary: Récupérer les demandes d'inscription reçues en attente (Enseignant uniquement)
 *     tags: [Teacher - Enrollments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste d'inscriptions en attente
 */
router.get("/teacher/pending", authorize("TEACHER"), EnrollmentController.getPendingRequestsForTeacher);

/**
 * @openapi
 * /enrollments/{id}/respond:
 *   patch:
 *     summary: Accepter ou refuser une demande d'inscription (Enseignant uniquement)
 *     tags: [Teacher - Enrollments]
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
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACCEPTED, REJECTED]
 *     responses:
 *       200:
 *         description: Inscription validée ou refusée
 */
router.patch("/:id/respond", authorize("TEACHER"), EnrollmentController.respondToEnrollment);

export default router;
