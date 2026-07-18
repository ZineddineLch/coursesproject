import prisma from "../config/database.js";
import PublicationRepository from "../repositories/publication.repository.js";
import SessionRepository from "../repositories/session.repository.js";
import { ApiError } from "../utils/apiError.js";

export class PublicationService {
  static async getTeacherScheduledSessions(teacherProfileId) {
    return SessionRepository.findByTeacher(teacherProfileId);
  }

  static async getPublishedAnnouncements() {
    return PublicationRepository.findAllPublished();
  }

  static async publishAnnouncement(teacherProfileId, { sessionId, topic, description, livePrice, replayPrice, userId }) {
    const session = await SessionRepository.findById(sessionId);
    if (!session || session.teacherProfileId !== teacherProfileId) {
      throw ApiError.notFound("Séance introuvable ou non associée à votre profil.");
    }

    if (session.status !== "SCHEDULED") {
      throw ApiError.badRequest("Seules les séances planifiées (SCHEDULED) peuvent être publiées.");
    }

    // Check if already published
    const existing = await PublicationRepository.findBySessionId(sessionId);
    if (existing) {
      throw ApiError.badRequest("Cette séance est déjà publiée.");
    }

    return prisma.$transaction(async (tx) => {
      // 1. Create publication
      const pub = await tx.publication.create({
        data: {
          sessionId,
          publishedById: userId,
          topic,
          description,
          livePrice,
          replayPrice,
        },
      });

      // 2. Update session status
      await tx.session.update({
        where: { id: sessionId },
        data: { status: "PUBLISHED" },
      });

      return pub;
    });
  }

  static async updatePublication(teacherProfileId, id, { topic, description, livePrice, replayPrice }) {
    const pub = await PublicationRepository.findById(id);
    if (!pub) {
      throw ApiError.notFound("Publication introuvable.");
    }

    if (pub.session.teacherProfileId !== teacherProfileId) {
      throw ApiError.forbidden("Vous n'êtes pas autorisé à modifier cette publication.");
    }

    return PublicationRepository.update(id, {
      topic,
      description,
      livePrice,
      replayPrice,
    });
  }

  static async deletePublication(teacherProfileId, id) {
    const pub = await PublicationRepository.findById(id);
    if (!pub) {
      throw ApiError.notFound("Publication introuvable.");
    }

    if (pub.session.teacherProfileId !== teacherProfileId) {
      throw ApiError.forbidden("Vous n'êtes pas autorisé à supprimer cette publication.");
    }

    return prisma.$transaction(async (tx) => {
      // 1. Delete publication
      await tx.publication.delete({ where: { id } });

      // 2. Update session status back to SCHEDULED
      await tx.session.update({
        where: { id: pub.sessionId },
        data: { status: "SCHEDULED" },
      });

      return true;
    });
  }
}
export default PublicationService;
