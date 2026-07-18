import prisma from "../config/database.js";
import SessionRepository from "../repositories/session.repository.js";
import CancellationRepository from "../repositories/cancellation.repository.js";
import { ApiError } from "../utils/apiError.js";

export class SessionService {
  static async requestCancellation(teacherProfileId, sessionId, reason) {
    if (!reason || !reason.trim()) {
      throw ApiError.badRequest("Le motif de l'annulation est requis.");
    }

    const session = await SessionRepository.findById(sessionId);
    if (!session || session.teacherProfileId !== teacherProfileId) {
      throw ApiError.notFound("Séance introuvable ou non associée à votre compte.");
    }

    if (session.status === "CANCELLED" || session.status === "COMPLETED") {
      throw ApiError.badRequest("Impossible d'annuler une séance déjà terminée ou annulée.");
    }

    // Check if a request already exists
    const existing = await prisma.cancellationRequest.findFirst({
      where: { sessionId, status: "PENDING" },
    });
    if (existing) {
      throw ApiError.badRequest("Une demande d'annulation est déjà en attente pour cette séance.");
    }

    return CancellationRepository.create({
      sessionId,
      teacherProfileId,
      reason,
      status: "PENDING",
    });
  }

  static async getPendingCancellations() {
    return CancellationRepository.findPending();
  }

  static async approveCancellation(id) {
    const request = await CancellationRepository.findById(id);
    if (!request) {
      throw ApiError.notFound("Demande d'annulation introuvable.");
    }

    if (request.status !== "PENDING") {
      throw ApiError.badRequest("Cette demande d'annulation a déjà été traitée.");
    }

    return prisma.$transaction(async (tx) => {
      // 1. Approve request
      await tx.cancellationRequest.update({
        where: { id },
        data: { status: "APPROVED", respondedAt: new Date() },
      });

      // 2. Cancel session
      await tx.session.update({
        where: { id: request.sessionId },
        data: { status: "CANCELLED" },
      });

      // 3. Remove associated publication if it exists
      await tx.publication.deleteMany({
        where: { sessionId: request.sessionId },
      });

      return true;
    });
  }

  static async rejectCancellation(id) {
    const request = await CancellationRepository.findById(id);
    if (!request) {
      throw ApiError.notFound("Demande d'annulation introuvable.");
    }

    if (request.status !== "PENDING") {
      throw ApiError.badRequest("Cette demande d'annulation a déjà été traitée.");
    }

    await prisma.cancellationRequest.update({
      where: { id },
      data: { status: "REJECTED", respondedAt: new Date() },
    });

    return true;
  }
}
export default SessionService;
