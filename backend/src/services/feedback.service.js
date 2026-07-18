import FeedbackRepository from "../repositories/feedback.repository.js";
import prisma from "../config/database.js";
import { ApiError } from "../utils/apiError.js";

export class FeedbackService {
  static async submitFeedback(studentProfileId, { sessionId, rating, comment }) {
    // 1. Verify student participated in this session (paid enrollment is confirmed)
    const enrollment = await prisma.enrollmentRequest.findFirst({
      where: {
        studentProfileId,
        sessionId,
        status: "CONFIRMED",
      },
    });

    if (!enrollment) {
      throw ApiError.forbidden("Vous ne pouvez laisser un commentaire que pour les séances auxquelles vous avez participé.");
    }

    // 2. Validate rating (1-5)
    const rateValue = parseInt(rating, 10);
    if (isNaN(rateValue) || rateValue < 1 || rateValue > 5) {
      throw ApiError.badRequest("La note doit être comprise entre 1 et 5 étoiles.");
    }

    if (!comment || !comment.trim()) {
      throw ApiError.badRequest("Le commentaire ne peut pas être vide.");
    }

    return FeedbackRepository.create({
      studentProfileId,
      sessionId,
      rating: rateValue,
      comment: comment.trim(),
    });
  }

  static async getAllFeedback() {
    return FeedbackRepository.findAll();
  }
}
export default FeedbackService;
