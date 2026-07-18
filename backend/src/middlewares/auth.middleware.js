import jwt from "jsonwebtoken";
import { ApiError } from "../utils/apiError.js";
import prisma from "../config/database.js";

export async function auth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw ApiError.unauthorized("Accès refusé. Aucun jeton fourni.");
    }

    const token = authHeader.split(" ")[1];
    
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw new ApiError(401, "Le jeton d'accès a expiré. Veuillez le rafraîchir.");
      }
      throw ApiError.unauthorized("Jeton d'accès invalide.");
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        teacherProfile: true,
        studentProfile: true,
      },
    });

    if (!user) {
      throw ApiError.unauthorized("Utilisateur non trouvé.");
    }

    if (user.status === "SUSPENDED") {
      throw new ApiError(403, "Votre compte a été suspendu. Contactez l'administrateur.");
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
