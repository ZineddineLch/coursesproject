import TeacherService from "../services/teacher.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { UserDto } from "../dto/user.dto.js";
import { ApiError } from "../utils/apiError.js";

export class TeacherController {
  // ========== Sprint 1: Teacher Application Management ==========

  static async getPendingApplications(req, res, next) {
    try {
      const applications = await TeacherService.getPendingApplications();
      const formatted = applications.map((app) => ({
        id: app.id,
        bio: app.bio,
        documents: app.documents,
        applicationStatus: app.applicationStatus,
        createdAt: app.createdAt,
        user: {
          id: app.user.id,
          email: app.user.email,
          firstName: app.user.firstName,
          lastName: app.user.lastName,
          phone: app.user.phone,
          avatarUrl: app.user.avatarUrl,
        },
      }));
      return ApiResponse.success(res, formatted, "Liste des candidatures en attente récupérée.");
    } catch (err) {
      next(err);
    }
  }

  static async getApplication(req, res, next) {
    try {
      const app = await TeacherService.getApplication(req.params.id);
      const formatted = {
        id: app.id,
        bio: app.bio,
        documents: app.documents,
        applicationStatus: app.applicationStatus,
        createdAt: app.createdAt,
        user: {
          id: app.user.id,
          email: app.user.email,
          firstName: app.user.firstName,
          lastName: app.user.lastName,
          phone: app.user.phone,
          avatarUrl: app.user.avatarUrl,
        },
      };
      return ApiResponse.success(res, formatted, "Détails de la candidature récupérés.");
    } catch (err) {
      next(err);
    }
  }

  static async approveTeacher(req, res, next) {
    try {
      const updatedProfile = await TeacherService.approveTeacher(req.params.id);
      return ApiResponse.success(
        res,
        {
          id: updatedProfile.id,
          applicationStatus: updatedProfile.applicationStatus,
          approvedAt: updatedProfile.approvedAt,
          user: new UserDto(updatedProfile.user),
        },
        "Candidature de l'enseignant approuvée avec succès. L'enseignant peut désormais se connecter."
      );
    } catch (err) {
      next(err);
    }
  }

  static async rejectTeacher(req, res, next) {
    try {
      const { rejectionReason } = req.body;
      const updatedProfile = await TeacherService.rejectTeacher(req.params.id, rejectionReason);
      return ApiResponse.success(
        res,
        {
          id: updatedProfile.id,
          applicationStatus: updatedProfile.applicationStatus,
          rejectionReason: updatedProfile.rejectionReason,
          user: new UserDto(updatedProfile.user),
        },
        "Candidature de l'enseignant rejetée."
      );
    } catch (err) {
      next(err);
    }
  }

  // ========== Sprint 2: Subject Management ==========

  static async getAvailableSubjects(req, res, next) {
    try {
      const subjects = await TeacherService.getAvailableSubjects();
      return ApiResponse.success(res, subjects, "Liste des matières disponibles récupérée.");
    } catch (err) {
      next(err);
    }
  }

  static async getTeacherSubjects(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Seuls les enseignants validés ont un profil enseignant.");
      }
      const subjects = await TeacherService.getTeacherSubjects(teacherProfileId);
      return ApiResponse.success(res, subjects, "Matières déclarées par l'enseignant récupérées.");
    } catch (err) {
      next(err);
    }
  }

  static async saveTeacherSubjects(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { subjectIds } = req.body; // Array of subject IDs
      if (!Array.isArray(subjectIds)) {
        throw ApiError.badRequest("Le paramètre subjectIds doit être un tableau.");
      }
      const updated = await TeacherService.saveTeacherSubjects(teacherProfileId, subjectIds);
      return ApiResponse.success(res, updated, "Matières mises à jour avec succès.");
    } catch (err) {
      next(err);
    }
  }

  // ========== Sprint 2: Level Management ==========

  static async getAvailableLevels(req, res, next) {
    try {
      const levels = await TeacherService.getAvailableLevels();
      return ApiResponse.success(res, levels, "Liste des niveaux disponibles récupérée.");
    } catch (err) {
      next(err);
    }
  }

  static async saveTeacherSubjectLevels(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { teacherSubjectId } = req.params;
      const { levelIds } = req.body; // Array of level IDs
      if (!Array.isArray(levelIds)) {
        throw ApiError.badRequest("Le paramètre levelIds doit être un tableau.");
      }
      const updated = await TeacherService.saveTeacherSubjectLevels(
        teacherProfileId,
        teacherSubjectId,
        levelIds
      );
      return ApiResponse.success(res, updated, "Niveaux d'enseignement mis à jour pour cette matière.");
    } catch (err) {
      next(err);
    }
  }

  // ========== Sprint 2: Availability Management ==========

  static async getAvailability(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const slots = await TeacherService.getAvailability(teacherProfileId);
      return ApiResponse.success(res, slots, "Disponibilités récupérées avec succès.");
    } catch (err) {
      next(err);
    }
  }

  static async addAvailability(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { dayOfWeek, startTime, endTime } = req.body;
      const entry = await TeacherService.addAvailability(teacherProfileId, {
        dayOfWeek,
        startTime,
        endTime,
      });
      return ApiResponse.created(res, entry, "Créneau de disponibilité ajouté.");
    } catch (err) {
      next(err);
    }
  }

  static async removeAvailability(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { id } = req.params;
      await TeacherService.removeAvailability(teacherProfileId, id);
      return ApiResponse.success(res, null, "Créneau de disponibilité supprimé.");
    } catch (err) {
      next(err);
    }
  }

  static async replaceAvailability(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { slots } = req.body; // Array of { dayOfWeek, startTime, endTime }
      if (!Array.isArray(slots)) {
        throw ApiError.badRequest("Le paramètre slots doit être un tableau.");
      }
      const created = await TeacherService.replaceAvailability(teacherProfileId, slots);
      return ApiResponse.success(res, created, "Calendrier des disponibilités mis à jour.");
    } catch (err) {
      next(err);
    }
  }
}
export default TeacherController;
