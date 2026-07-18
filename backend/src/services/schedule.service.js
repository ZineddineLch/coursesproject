import prisma from "../config/database.js";
import SessionRepository from "../repositories/session.repository.js";
import AvailabilityRepository from "../repositories/availability.repository.js";
import { ApiError } from "../utils/apiError.js";

export class ScheduleService {
  // Get list of active teachers with their subjects and levels
  static async getActiveTeachersForScheduling() {
    return prisma.teacherProfile.findMany({
      where: { applicationStatus: "APPROVED" },
      include: {
        user: true,
        subjects: {
          include: {
            subject: true,
            levels: { include: { level: true } },
          },
        },
      },
    });
  }

  // Create session by admin
  static async scheduleSession({ teacherProfileId, subjectId, levelId, scheduledAt, durationMinutes }) {
    const scheduledDate = new Date(scheduledAt);
    if (scheduledDate < new Date()) {
      throw ApiError.badRequest("La date de la séance doit être dans le futur.");
    }

    // 1. Verify subject/level are declared by the teacher
    const teacherSubject = await prisma.teacherSubject.findFirst({
      where: { teacherProfileId, subjectId },
      include: { levels: true },
    });

    if (!teacherSubject) {
      throw ApiError.badRequest("Cet enseignant n'enseigne pas cette matière.");
    }

    const hasLevel = teacherSubject.levels.some((l) => l.levelId === levelId);
    if (!hasLevel) {
      throw ApiError.badRequest("Cet enseignant n'enseigne pas cette matière à ce niveau.");
    }

    // 2. Validate time matches teacher availability
    const dayNames = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    const dayOfWeek = dayNames[scheduledDate.getDay()];

    const formatTime = (date) => {
      const h = String(date.getHours()).padStart(2, "0");
      const m = String(date.getMinutes()).padStart(2, "0");
      return `${h}:${m}`;
    };

    const sessionStartTime = formatTime(scheduledDate);
    const sessionEndDate = new Date(scheduledDate.getTime() + durationMinutes * 60 * 1000);
    const sessionEndTime = formatTime(sessionEndDate);

    const availabilities = await AvailabilityRepository.findByTeacherProfileId(teacherProfileId);
    const matchesAvailability = availabilities.some((av) => {
      return (
        av.dayOfWeek === dayOfWeek &&
        av.startTime <= sessionStartTime &&
        av.endTime >= sessionEndTime
      );
    });

    if (!matchesAvailability) {
      throw ApiError.badRequest(
        `L'enseignant n'est pas disponible le ${dayOfWeek} entre ${sessionStartTime} et ${sessionEndTime}.`
      );
    }

    // 3. Check for calendar conflict
    const overlaps = await SessionRepository.findOverlappingSessions(
      teacherProfileId,
      scheduledDate,
      sessionEndDate
    );

    if (overlaps.length > 0) {
      throw ApiError.badRequest("L'enseignant a déjà une autre séance planifiée sur ce créneau horaire.");
    }

    // 4. Create session
    return SessionRepository.create({
      teacherProfileId,
      subjectId,
      levelId,
      scheduledAt: scheduledDate,
      durationMinutes,
      status: "SCHEDULED",
    });
  }
}
export default ScheduleService;
