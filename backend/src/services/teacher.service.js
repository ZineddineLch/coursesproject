import prisma from "../config/database.js";
import TeacherRepository from "../repositories/teacher.repository.js";
import SubjectRepository from "../repositories/subject.repository.js";
import LevelRepository from "../repositories/level.repository.js";
import AvailabilityRepository from "../repositories/availability.repository.js";
import { ApiError } from "../utils/apiError.js";

export class TeacherService {
  // ========== Sprint 1: Teacher Application Management ==========

  static async getPendingApplications() {
    return TeacherRepository.findPendingApplications();
  }

  static async getApplication(id) {
    const application = await TeacherRepository.findApplicationById(id);
    if (!application) {
      throw ApiError.notFound("Candidature non trouvée.");
    }
    return application;
  }

  static async approveTeacher(id) {
    const application = await TeacherRepository.findApplicationById(id);
    if (!application) {
      throw ApiError.notFound("Candidature non trouvée.");
    }
    if (application.applicationStatus !== "PENDING") {
      throw ApiError.badRequest("Cette candidature a déjà été traitée.");
    }
    return TeacherRepository.updateApplicationStatus(id, "APPROVED");
  }

  static async rejectTeacher(id, rejectionReason) {
    if (!rejectionReason || !rejectionReason.trim()) {
      throw ApiError.badRequest("Le motif de rejet est obligatoire.");
    }
    const application = await TeacherRepository.findApplicationById(id);
    if (!application) {
      throw ApiError.notFound("Candidature non trouvée.");
    }
    if (application.applicationStatus !== "PENDING") {
      throw ApiError.badRequest("Cette candidature a déjà été traitée.");
    }
    return TeacherRepository.updateApplicationStatus(id, "REJECTED", rejectionReason.trim());
  }

  // ========== Sprint 2: Subject Management ==========

  static async getAvailableSubjects() {
    return SubjectRepository.findAll();
  }

  static async getTeacherSubjects(teacherProfileId) {
    return prisma.teacherSubject.findMany({
      where: { teacherProfileId },
      include: {
        subject: true,
        levels: {
          include: { level: true },
        },
      },
    });
  }

  static async saveTeacherSubjects(teacherProfileId, subjectIds) {
    // Validate all subject IDs exist
    for (const id of subjectIds) {
      const subject = await SubjectRepository.findById(id);
      if (!subject) {
        throw ApiError.badRequest(`Matière avec l'ID '${id}' introuvable.`);
      }
    }

    return prisma.$transaction(async (tx) => {
      // Remove subjects that are no longer selected (cascades to levels)
      await tx.teacherSubject.deleteMany({
        where: {
          teacherProfileId,
          subjectId: { notIn: subjectIds },
        },
      });

      // Add newly selected subjects (skip already existing)
      const existing = await tx.teacherSubject.findMany({
        where: { teacherProfileId },
        select: { subjectId: true },
      });
      const existingIds = existing.map((e) => e.subjectId);

      const newIds = subjectIds.filter((id) => !existingIds.includes(id));
      for (const subjectId of newIds) {
        await tx.teacherSubject.create({
          data: { teacherProfileId, subjectId },
        });
      }

      return tx.teacherSubject.findMany({
        where: { teacherProfileId },
        include: {
          subject: true,
          levels: { include: { level: true } },
        },
      });
    });
  }

  // ========== Sprint 2: Level Management ==========

  static async getAvailableLevels() {
    return LevelRepository.findAll();
  }

  static async saveTeacherSubjectLevels(teacherProfileId, teacherSubjectId, levelIds) {
    // Verify the TeacherSubject belongs to this teacher
    const teacherSubject = await prisma.teacherSubject.findUnique({
      where: { id: teacherSubjectId },
    });

    if (!teacherSubject || teacherSubject.teacherProfileId !== teacherProfileId) {
      throw ApiError.forbidden("Vous ne pouvez pas modifier cette association matière/niveaux.");
    }

    // Validate all level IDs exist
    for (const id of levelIds) {
      const level = await LevelRepository.findById(id);
      if (!level) {
        throw ApiError.badRequest(`Niveau avec l'ID '${id}' introuvable.`);
      }
    }

    return prisma.$transaction(async (tx) => {
      // Remove old levels
      await tx.teacherSubjectLevel.deleteMany({
        where: { teacherSubjectId },
      });

      // Add new levels
      for (const levelId of levelIds) {
        await tx.teacherSubjectLevel.create({
          data: { teacherSubjectId, levelId },
        });
      }

      return tx.teacherSubjectLevel.findMany({
        where: { teacherSubjectId },
        include: { level: true },
      });
    });
  }

  // ========== Sprint 2: Availability Management ==========

  static async getAvailability(teacherProfileId) {
    return AvailabilityRepository.findByTeacherProfileId(teacherProfileId);
  }

  static async addAvailability(teacherProfileId, { dayOfWeek, startTime, endTime }) {
    // Validate times
    if (startTime >= endTime) {
      throw ApiError.badRequest("L'heure de début doit être antérieure à l'heure de fin.");
    }

    // Check for overlapping slots
    const overlapping = await AvailabilityRepository.findOverlapping(
      teacherProfileId, dayOfWeek, startTime, endTime
    );
    if (overlapping.length > 0) {
      throw ApiError.badRequest("Ce créneau horaire chevauche une disponibilité existante.");
    }

    return AvailabilityRepository.create({
      teacherProfileId,
      dayOfWeek,
      startTime,
      endTime,
    });
  }

  static async removeAvailability(teacherProfileId, availabilityId) {
    const slot = await prisma.availability.findUnique({
      where: { id: availabilityId },
    });
    if (!slot || slot.teacherProfileId !== teacherProfileId) {
      throw ApiError.notFound("Créneau de disponibilité introuvable.");
    }
    return AvailabilityRepository.deleteById(availabilityId);
  }

  static async replaceAvailability(teacherProfileId, slots) {
    // Validate all slots
    for (const slot of slots) {
      if (slot.startTime >= slot.endTime) {
        throw ApiError.badRequest(`Créneau invalide : ${slot.dayOfWeek} ${slot.startTime}-${slot.endTime}`);
      }
    }

    // Check for internal overlaps within the submitted list
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        if (slots[i].dayOfWeek === slots[j].dayOfWeek) {
          const a = slots[i], b = slots[j];
          if (a.startTime < b.endTime && b.startTime < a.endTime) {
            throw ApiError.badRequest(
              `Chevauchement détecté : ${a.dayOfWeek} ${a.startTime}-${a.endTime} et ${b.startTime}-${b.endTime}`
            );
          }
        }
      }
    }

    return prisma.$transaction(async (tx) => {
      await tx.availability.deleteMany({ where: { teacherProfileId } });

      const created = [];
      for (const slot of slots) {
        const entry = await tx.availability.create({
          data: {
            teacherProfileId,
            dayOfWeek: slot.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
          },
        });
        created.push(entry);
      }
      return created;
    });
  }
}
export default TeacherService;
