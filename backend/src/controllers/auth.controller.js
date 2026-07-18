import AuthService from "../services/auth.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { UserDto } from "../dto/user.dto.js";

export class AuthController {
  static async registerStudent(req, res, next) {
    try {
      const { email, password, firstName, lastName, phone } = req.body;
      const user = await AuthService.registerStudent({
        email,
        password,
        firstName,
        lastName,
        phone,
      });

      return ApiResponse.created(
        res,
        { user: new UserDto(user) },
        "Inscription élève réussie avec succès."
      );
    } catch (err) {
      next(err);
    }
  }

  static async registerTeacher(req, res, next) {
    try {
      const { email, password, firstName, lastName, phone, bio } = req.body;
      const files = req.files; // Uploaded documents via Multer

      const user = await AuthService.registerTeacher({
        email,
        password,
        firstName,
        lastName,
        phone,
        bio,
        files,
      });

      return ApiResponse.created(
        res,
        { user: new UserDto(user) },
        "Candidature enseignant enregistrée. Votre compte est en attente d'approbation."
      );
    } catch (err) {
      next(err);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { user, accessToken, refreshToken } = await AuthService.login({
        email,
        password,
      });

      // Set refresh token in HTTP-only cookie for extra security
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return ApiResponse.success(
        res,
        {
          user: new UserDto(user),
          accessToken,
          refreshToken, // Fallback for clients who can't read cookies
        },
        "Connexion réussie."
      );
    } catch (err) {
      next(err);
    }
  }

  static async refresh(req, res, next) {
    try {
      // Find refresh token in cookies or request body
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      const tokens = await AuthService.refresh(token);

      res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return ApiResponse.success(
        res,
        tokens,
        "Jeton d'accès rafraîchi avec succès."
      );
    } catch (err) {
      next(err);
    }
  }

  static async logout(req, res, next) {
    try {
      const token = req.cookies?.refreshToken || req.body.refreshToken;
      if (token) {
        await AuthService.logout(token);
      }

      res.clearCookie("refreshToken");
      return ApiResponse.success(res, null, "Déconnexion réussie.");
    } catch (err) {
      next(err);
    }
  }
}
export default AuthController;
