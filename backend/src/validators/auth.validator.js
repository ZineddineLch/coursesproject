import { body } from "express-validator";

export const registerStudentValidator = [
  body("email")
    .isEmail()
    .withMessage("Veuillez fournir une adresse email valide")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Le mot de passe doit contenir au moins 6 caractères"),
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("Le prénom est requis")
    .isLength({ max: 50 })
    .withMessage("Le prénom ne peut pas dépasser 50 caractères"),
  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Le nom est requis")
    .isLength({ max: 50 })
    .withMessage("Le nom ne peut pas dépasser 50 caractères"),
  body("phone")
    .optional({ nullable: true })
    .trim()
    .isMobilePhone("any")
    .withMessage("Veuillez fournir un numéro de téléphone valide"),
];

export const registerTeacherValidator = [
  body("email")
    .isEmail()
    .withMessage("Veuillez fournir une adresse email valide")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Le mot de passe doit contenir au moins 6 caractères"),
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("Le prénom est requis")
    .isLength({ max: 50 })
    .withMessage("Le prénom ne peut pas dépasser 50 caractères"),
  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Le nom est requis")
    .isLength({ max: 50 })
    .withMessage("Le nom ne peut pas dépasser 50 caractères"),
  body("phone")
    .optional({ nullable: true })
    .trim()
    .isMobilePhone("any")
    .withMessage("Veuillez fournir un numéro de téléphone valide"),
  body("bio")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage("La biographie ne peut pas dépasser 1000 caractères"),
];

export const loginValidator = [
  body("email")
    .isEmail()
    .withMessage("Veuillez fournir une adresse email valide")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Le mot de passe est requis"),
];
