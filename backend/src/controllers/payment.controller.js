import PaymentService from "../services/payment.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/apiError.js";

export class PaymentController {
  static async payForSession(req, res, next) {
    try {
      const studentProfileId = req.user.studentProfile?.id;
      if (!studentProfileId) {
        throw ApiError.forbidden("Seuls les élèves peuvent effectuer des paiements.");
      }
      const { enrollmentRequestId, cardNumber, cvv } = req.body;
      const payment = await PaymentService.payForSession(studentProfileId, {
        enrollmentRequestId,
        cardNumber,
        cvv,
      });

      return ApiResponse.success(res, payment, "Paiement effectué avec succès. Inscription confirmée.");
    } catch (err) {
      next(err);
    }
  }

  static async buyReplay(req, res, next) {
    try {
      const studentProfileId = req.user.studentProfile?.id;
      if (!studentProfileId) {
        throw ApiError.forbidden("Seuls les élèves peuvent acheter des replays.");
      }
      const { sessionId, cardNumber, cvv } = req.body;
      const payment = await PaymentService.buyReplay(studentProfileId, {
        sessionId,
        cardNumber,
        cvv,
      });

      return ApiResponse.success(res, payment, "Replay acheté avec succès. Accès accordé.");
    } catch (err) {
      next(err);
    }
  }

  static async getTeacherRevenue(req, res, next) {
    try {
      const teacherProfileId = req.user.teacherProfile?.id;
      if (!teacherProfileId) {
        throw ApiError.forbidden("Profil enseignant introuvable ou non approuvé.");
      }
      const data = await PaymentService.getTeacherRevenue(teacherProfileId);
      return ApiResponse.success(res, data, "Historique de revenus récupéré.");
    } catch (err) {
      next(err);
    }
  }
}
export default PaymentController;
