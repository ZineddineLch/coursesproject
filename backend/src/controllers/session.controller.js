import SessionService from "../services/session.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export class SessionController {
  static async requestCancellation(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { id } = req.params; // Session ID
      const { reason } = req.body;

      const request = await SessionService.requestCancellation(teacherProfileId, id, reason);
      return ApiResponse.created(res, request, "Demande d'annulation de la séance soumise à l'administration.");
    } catch (err) {
      next(err);
    }
  }

  static async getPendingCancellations(req, res, next) {
    try {
      const requests = await SessionService.getPendingCancellations();
      return ApiResponse.success(res, requests, "Demandes d'annulation en attente récupérées.");
    } catch (err) {
      next(err);
    }
  }

  static async approveCancellation(req, res, next) {
    try {
      const { id } = req.params; // CancellationRequest ID
      await SessionService.approveCancellation(id);
      return ApiResponse.success(res, null, "Demande d'annulation approuvée. La séance est annulée.");
    } catch (err) {
      next(err);
    }
  }

  static async rejectCancellation(req, res, next) {
    try {
      const { id } = req.params; // CancellationRequest ID
      await SessionService.rejectCancellation(id);
      return ApiResponse.success(res, null, "Demande d'annulation rejetée.");
    } catch (err) {
      next(err);
    }
  }
}
export default SessionController;
