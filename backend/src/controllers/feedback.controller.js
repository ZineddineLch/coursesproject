import FeedbackService from "../services/feedback.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export class FeedbackController {
  static async submitFeedback(req, res, next) {
    try {
      const studentProfileId = req.user.studentProfile?.id;
      if (!studentProfileId) {
        throw ApiError.forbidden("Seuls les élèves peuvent soumettre des retours d'expérience.");
      }
      const { sessionId, rating, comment } = req.body;
      const feedback = await FeedbackService.submitFeedback(studentProfileId, {
        sessionId,
        rating,
        comment,
      });

      return ApiResponse.created(res, feedback, "Merci pour votre avis ! Il a été enregistré.");
    } catch (err) {
      next(err);
    }
  }

  static async getAllFeedback(req, res, next) {
    try {
      const feedbacks = await FeedbackService.getAllFeedback();
      return ApiResponse.success(res, feedbacks, "Commentaires élèves récupérés.");
    } catch (err) {
      next(err);
    }
  }
}
export default FeedbackController;
