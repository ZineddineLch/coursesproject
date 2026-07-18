import PublicationService from "../services/publication.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export class PublicationController {
  static async getTeacherScheduledSessions(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const sessions = await PublicationService.getTeacherScheduledSessions(teacherProfileId);
      return ApiResponse.success(res, sessions, "Séances de l'enseignant récupérées.");
    } catch (err) {
      next(err);
    }
  }

  static async getPublishedAnnouncements(req, res, next) {
    try {
      const announcements = await PublicationService.getPublishedAnnouncements();
      return ApiResponse.success(res, announcements, "Liste des publications actives récupérée.");
    } catch (err) {
      next(err);
    }
  }

  static async publishAnnouncement(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { sessionId, topic, description, livePrice, replayPrice } = req.body;
      const pub = await PublicationService.publishAnnouncement(teacherProfileId, {
        sessionId,
        topic,
        description,
        livePrice,
        replayPrice,
        userId: req.user.id,
      });

      return ApiResponse.created(res, pub, "Séance publiée et annonce créée.");
    } catch (err) {
      next(err);
    }
  }

  static async updatePublication(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { id } = req.params;
      const { topic, description, livePrice, replayPrice } = req.body;
      const updated = await PublicationService.updatePublication(teacherProfileId, id, {
        topic,
        description,
        livePrice,
        replayPrice,
      });

      return ApiResponse.success(res, updated, "Publication mise à jour.");
    } catch (err) {
      next(err);
    }
  }

  static async deletePublication(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { id } = req.params;
      await PublicationService.deletePublication(teacherProfileId, id);
      return ApiResponse.success(res, null, "Publication supprimée (séance dépubliée).");
    } catch (err) {
      next(err);
    }
  }
}
export default PublicationController;
