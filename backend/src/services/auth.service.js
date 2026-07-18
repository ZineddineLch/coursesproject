import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import UserRepository from "../repositories/user.repository.js";
import { ApiError } from "../utils/apiError.js";

// Helper to generate access and refresh token pairs
function generateTokens(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  });

  return { accessToken, refreshToken };
}

export class AuthService {
  static async registerStudent({ email, password, firstName, lastName, phone }) {
    // Check if email already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw ApiError.badRequest("Cette adresse email est déjà utilisée.");
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await UserRepository.createStudent({
      email,
      passwordHash,
      firstName,
      lastName,
      phone,
    });

    return user;
  }

  static async registerTeacher({ email, password, firstName, lastName, phone, bio, files }) {
    // Check if email already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw ApiError.badRequest("Cette adresse email est déjà utilisée.");
    }

    // Process files metadata
    const documents = files ? files.map((file) => ({
      name: file.originalname,
      path: file.path.replace(/\\/g, "/"), // normalize path separators
      type: file.mimetype,
      size: file.size,
    })) : [];

    if (documents.length === 0) {
      throw ApiError.badRequest("Veuillez déposer au moins un document justificatif (diplôme ou certificat).");
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await UserRepository.createTeacher({
      email,
      passwordHash,
      firstName,
      lastName,
      phone,
      bio,
      documents,
    });

    return user;
  }

  static async login({ email, password }) {
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw ApiError.badRequest("Adresse email ou mot de passe incorrect.");
    }

    // Verify password hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw ApiError.badRequest("Adresse email ou mot de passe incorrect.");
    }

    // Check account status for teachers (PENDING/REJECTED check)
    if (user.role === "TEACHER") {
      const status = user.teacherProfile.applicationStatus;
      if (status === "PENDING") {
        throw new ApiError(403, "Votre compte enseignant est en attente d'approbation par l'administrateur.");
      }
      if (status === "REJECTED") {
        throw new ApiError(
          403,
          `Votre candidature a été rejetée. Motif : ${user.teacherProfile.rejectionReason || "Non spécifié"}`
        );
      }
    }

    if (user.status === "SUSPENDED") {
      throw new ApiError(403, "Votre compte a été suspendu. Veuillez contacter le support.");
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user);

    // Save refresh token to db
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration
    await UserRepository.createRefreshToken(user.id, refreshToken, expiresAt);

    return { user, accessToken, refreshToken };
  }

  static async refresh(token) {
    if (!token) {
      throw ApiError.badRequest("Jeton de rafraîchissement manquant.");
    }

    // Find token in DB
    const savedToken = await UserRepository.findRefreshToken(token);
    if (!savedToken || savedToken.revoked || savedToken.expiresAt < new Date()) {
      throw ApiError.unauthorized("Jeton de rafraîchissement invalide ou expiré.");
    }

    const user = savedToken.user;
    if (user.status === "SUSPENDED") {
      throw new ApiError(403, "Votre compte a été suspendu.");
    }

    // Generate new token pair
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

    // Revoke old token
    await UserRepository.revokeRefreshToken(token);

    // Save new refresh token
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await UserRepository.createRefreshToken(user.id, newRefreshToken, expiresAt);

    return { accessToken, refreshToken: newRefreshToken };
  }

  static async logout(token) {
    if (!token) {
      throw ApiError.badRequest("Jeton requis pour la déconnexion.");
    }
    await UserRepository.revokeRefreshToken(token);
    return true;
  }
}
export default AuthService;
