import EnrollmentService from "../services/enrollment.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export class EnrollmentController {
  // ========== Search Controllers ==========

  static async searchTeachers(req, res, next) {
    try {
      const { name, subjectId } = req.query;
      const teachers = await EnrollmentService.searchTeachers({ name, subjectId });
      return ApiResponse.success(res, teachers, "Enseignants correspondants récupérés.");
    } catch (err) {
      next(err);
    }
  }

  static async searchCourses(req, res, next) {
    try {
      const { topic, subjectId, levelId } = req.query;
      const courses = await EnrollmentService.searchCourses({ topic, subjectId, levelId });
      return ApiResponse.success(res, courses, "Cours correspondants récupérés.");
    } catch (err) {
      next(err);
    }
  }

  static async getTeacherPublicProfile(req, res, next) {
    try {
      const { id } = req.params; // Teacher ID
      const profile = await EnrollmentService.getTeacherPublicProfile(id);
      return ApiResponse.success(res, profile, "Profil public de l'enseignant récupéré.");
    } catch (err) {
      next(err);
    }
  }

  // ========== Enrollment Request Controllers ==========

  static async requestEnrollment(req, res, next) {
    try {
      const studentProfileId = req.user.studentProfile?.id;
      if (!studentProfileId) {
        throw ApiError.forbidden("Seuls les élèves enregistrés peuvent s'inscrire à des cours.");
      }
      const { sessionId, type } = req.body; // type defaults to "LIVE"
      const request = await EnrollmentService.requestEnrollment(
        studentProfileId,
        sessionId,
        type || "LIVE"
      );

      return ApiResponse.created(res, request, "Votre demande d'inscription a été transmise avec succès.");
    } catch (err) {
      next(err);
    }
  }

  static async getStudentEnrollments(req, res, next) {
    try {
      const studentProfileId = req.user.studentProfile?.id;
      if (!studentProfileId) {
        throw ApiError.forbidden("Seuls les élèves peuvent consulter leurs inscriptions.");
      }
      const data = await EnrollmentService.getStudentEnrollments(studentProfileId);
      return ApiResponse.success(res, data, "Inscriptions de l'élève récupérées.");
    } catch (err) {
      next(err);
    }
  }

  static async getPendingRequestsForTeacher(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const requests = await EnrollmentService.getPendingRequestsForTeacher(teacherProfileId);
      return ApiResponse.success(res, requests, "Demandes d'inscriptions en attente récupérées.");
    } catch (err) {
      next(err);
    }
  }

  static async respondToEnrollment(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const { id } = req.params; // Request ID
      const { status } = req.body; // ACCEPTED or REJECTED

      await EnrollmentService.respondToEnrollment(teacherProfileId, id, status);
      return ApiResponse.success(res, null, `Demande d'inscription traitée (${status}).`);
    } catch (err) {
      next(err);
    }
  }
}
export default EnrollmentController;
