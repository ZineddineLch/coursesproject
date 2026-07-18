import { Router } from "express";
import ProfileController from "../controllers/profile.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { updateProfileValidator } from "../validators/profile.validator.js";

const router = Router();

// Protect all profile routes
router.use(auth);

/**
 * @openapi
 * /profile:
 *   get:
 *     summary: Récupérer le profil de l'utilisateur connecté
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil récupéré avec succès
 *       401:
 *         description: Non authentifié
 */
router.get("/", ProfileController.getProfile);

/**
 * @openapi
 * /profile:
 *   put:
 *     summary: Mettre à jour le profil de l'utilisateur connecté
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Fatima
 *               lastName:
 *                 type: string
 *                 example: Dahmani
 *               phone:
 *                 type: string
 *                 example: "+213555123456"
 *               avatarUrl:
 *                 type: string
 *                 example: "https://example.com/avatar.jpg"
 *     responses:
 *       200:
 *         description: Profil mis à jour avec succès
 *       400:
 *         description: Données de profil invalides
 *       401:
 *         description: Non authentifié
 */
router.put("/", validate(updateProfileValidator), ProfileController.updateProfile);

export default router;
