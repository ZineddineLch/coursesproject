import prisma from "../config/database.js";
import EnrollmentRepository from "../repositories/enrollment.repository.js";
import SessionRepository from "../repositories/session.repository.js";
import { ApiError } from "../utils/apiError.js";

export class EnrollmentService {
  // ========== Search APIs ==========

  // Search active teachers
  static async searchTeachers({ name, subjectId }) {
    const whereConditions = {
      applicationStatus: "APPROVED",
    };

    if (name) {
      whereConditions.user = {
        OR: [
          { firstName: { contains: name, mode: "insensitive" } },
          { lastName: { contains: name, mode: "insensitive" } },
        ],
      };
    }

    if (subjectId) {
      whereConditions.subjects = {
        some: { subjectId },
      };
    }

    return prisma.teacherProfile.findMany({
      where: whereConditions,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
        subjects: {
          include: {
            subject: true,
            levels: { include: { level: true } },
          },
        },
      },
    });
  }

  // Search published courses
  static async searchCourses({ topic, subjectId, levelId }) {
    const whereConditions = {
      session: {
        status: "PUBLISHED",
      },
    };

    if (topic) {
      whereConditions.topic = { contains: topic, mode: "insensitive" };
    }

    if (subjectId) {
      whereConditions.session.subjectId = subjectId;
    }

    if (levelId) {
      whereConditions.session.levelId = levelId;
    }

    return prisma.publication.findMany({
      where: whereConditions,
      include: {
        session: {
          include: {
            teacherProfile: {
              include: { user: true },
            },
            subject: true,
            level: true,
          },
        },
      },
    });
  }

  // Get public teacher profile details
  static async getTeacherPublicProfile(teacherId) {
    const teacher = await prisma.teacherProfile.findUnique({
      where: { id: teacherId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatarUrl: true,
          },
        },
        subjects: {
          include: { subject: true },
        },
        sessions: {
          where: { status: "PUBLISHED" },
          include: {
            subject: true,
            level: true,
            publication: true,
          },
        },
      },
    });

    if (!teacher || teacher.applicationStatus !== "APPROVED") {
      throw ApiError.notFound("Profil enseignant introuvable ou non disponible.");
    }

    return teacher;
  }

  // ========== Enrollment Requests APIs ==========

  static async requestEnrollment(studentProfileId, sessionId, type = "LIVE") {
    // 1. Verify session exists and is published
    const session = await SessionRepository.findById(sessionId);
    if (!session || session.status !== "PUBLISHED") {
      throw ApiError.badRequest("Vous ne pouvez vous inscrire qu'à des séances publiées.");
    }

    // 2. Check for duplicate enrollment request
    const existing = await EnrollmentRepository.findByStudentAndSession(
      studentProfileId,
      sessionId,
      type
    );
    if (existing) {
      throw ApiError.badRequest("Vous avez déjà soumis une demande d'inscription pour ce cours.");
    }

    // 3. Create request
    return EnrollmentRepository.create({
      studentProfileId,
      sessionId,
      status: "PENDING",
      type,
    });
  }

  static async getPendingRequestsForTeacher(teacherProfileId) {
    return EnrollmentRepository.findPendingByTeacher(teacherProfileId);
  }

  static async getStudentEnrollments(studentProfileId) {
    return EnrollmentRepository.findByStudent(studentProfileId);
  }

  static async respondToEnrollment(teacherProfileId, requestId, status) {
    if (!["ACCEPTED", "REJECTED"].includes(status)) {
      throw ApiError.badRequest("Statut de réponse invalide. Choisissez ACCEPTED ou REJECTED.");
    }

    const request = await EnrollmentRepository.findById(requestId);
    if (!request) {
      throw ApiError.notFound("Demande d'inscription introuvable.");
    }

    // Verify session belongs to the responding teacher
    if (request.session.teacherProfileId !== teacherProfileId) {
      throw ApiError.forbidden("Vous n'êtes pas autorisé à valider cette inscription.");
    }

    if (request.status !== "PENDING") {
      throw ApiError.badRequest("Cette demande d'inscription a déjà été traitée.");
    }

    return EnrollmentRepository.updateStatus(requestId, status);
  }
}
export default EnrollmentService;
