import { body } from "express-validator";

export const updateProfileValidator = [
  body("firstName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Le prénom ne peut pas être vide")
    .isLength({ max: 50 })
    .withMessage("Le prénom ne peut pas dépasser 50 caractères"),
  body("lastName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Le nom ne peut pas être vide")
    .isLength({ max: 50 })
    .withMessage("Le nom ne peut pas dépasser 50 caractères"),
  body("phone")
    .optional({ nullable: true })
    .trim()
    .isMobilePhone("any")
    .withMessage("Veuillez fournir un numéro de téléphone valide"),
  body("avatarUrl")
    .optional({ nullable: true })
    .trim()
    .isURL()
    .withMessage("L'URL de l'avatar doit être valide"),
];
