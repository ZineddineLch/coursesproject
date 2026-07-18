import { Router } from "express";
import AuthController from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import {
  registerStudentValidator,
  registerTeacherValidator,
  loginValidator,
} from "../validators/auth.validator.js";

const router = Router();

/**
 * @openapi
 * /auth/register/student:
 *   post:
 *     summary: Inscrire un nouvel élève
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - firstName
 *               - lastName
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: student@lescours.dz
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: securePass123
 *               firstName:
 *                 type: string
 *                 example: Fatima
 *               lastName:
 *                 type: string
 *                 example: Dahmani
 *               phone:
 *                 type: string
 *                 example: "+213555123456"
 *     responses:
 *       201:
 *         description: Élève créé avec succès
 *       400:
 *         description: Validation échouée ou email déjà utilisé
 */
router.post(
  "/register/student",
  validate(registerStudentValidator),
  AuthController.registerStudent
);

/**
 * @openapi
 * /auth/register/teacher:
 *   post:
 *     summary: Soumettre une candidature d'enseignant
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - firstName
 *               - lastName
 *               - documents
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ahmed@lescours.dz
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: securePass123
 *               firstName:
 *                 type: string
 *                 example: Ahmed
 *               lastName:
 *                 type: string
 *                 example: Mansouri
 *               phone:
 *                 type: string
 *                 example: "+213555987654"
 *               bio:
 *                 type: string
 *                 example: Professeur de Mathématiques avec 5 ans d'expérience.
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Candidature enregistrée (statut PENDING)
 *       400:
 *         description: Validation échouée, email déjà utilisé ou fichiers manquants
 */
router.post(
  "/register/teacher",
  upload.array("documents", 5),
  validate(registerTeacherValidator),
  AuthController.registerTeacher
);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Connecter un utilisateur (Élève, Enseignant, Admin)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@lescours.dz
 *               password:
 *                 type: string
 *                 example: AdminSecurePassword2026!
 *     responses:
 *       200:
 *         description: Connexion réussie, renvoie les jetons d'accès
 *       400:
 *         description: Identifiants invalides
 *       403:
 *         description: Compte en attente d'approbation, rejeté ou suspendu
 */
router.post(
  "/login",
  validate(loginValidator),
  AuthController.login
);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     summary: Rafraîchir le jeton d'accès JWT
 *     tags: [Authentication]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: header.payload.signature
 *     responses:
 *       200:
 *         description: Jeton d'accès rafraîchi avec succès
 *       401:
 *         description: Jeton de rafraîchissement invalide ou expiré
 */
router.post(
  "/refresh",
  AuthController.refresh
);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     summary: Déconnecter l'utilisateur
 *     tags: [Authentication]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: header.payload.signature
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 */
router.post(
  "/logout",
  AuthController.logout
);

export default router;
