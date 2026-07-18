import ScheduleService from "../services/schedule.service.js";
import { ApiResponse } from "../utils/apiResponse.js";

export class ScheduleController {
  static async getTeachersForScheduling(req, res, next) {
    try {
      const teachers = await ScheduleService.getActiveTeachersForScheduling();
      const formatted = teachers.map((t) => ({
        id: t.id,
        bio: t.bio,
        user: {
          id: t.user.id,
          firstName: t.user.firstName,
          lastName: t.user.lastName,
          email: t.user.email,
        },
        subjects: t.subjects.map((sub) => ({
          id: sub.id,
          subject: sub.subject,
          levels: sub.levels.map((lvl) => lvl.level),
        })),
      }));

      return ApiResponse.success(res, formatted, "Liste des enseignants disponibles pour planification récupérée.");
    } catch (err) {
      next(err);
    }
  }

  static async scheduleSession(req, res, next) {
    try {
      const { teacherProfileId, subjectId, levelId, scheduledAt, durationMinutes } = req.body;
      const session = await ScheduleService.scheduleSession({
        teacherProfileId,
        subjectId,
        levelId,
        scheduledAt,
        durationMinutes: parseInt(durationMinutes, 10),
      });

      return ApiResponse.created(res, session, "Séance planifiée avec succès.");
    } catch (err) {
      next(err);
    }
  }
}
export default ScheduleController;
