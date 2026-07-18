import prisma from "../config/database.js";
import EnrollmentRepository from "../repositories/enrollment.repository.js";
import PaymentRepository from "../repositories/payment.repository.js";
import TransactionRepository from "../repositories/transaction.repository.js";
import { ApiError } from "../utils/apiError.js";

export class PaymentService {
  static async payForSession(studentProfileId, { enrollmentRequestId, cardNumber, cvv }) {
    // 1. Verify card inputs are valid format
    if (!cardNumber || !cvv || cardNumber.length < 16 || cvv.length < 3) {
      throw ApiError.badRequest("Coordonnées bancaires incorrectes ou incomplètes (Algérie CIB/EDAHABIA).");
    }

    const request = await EnrollmentRepository.findById(enrollmentRequestId);
    if (!request || request.studentProfileId !== studentProfileId) {
      throw ApiError.notFound("Demande d'inscription introuvable.");
    }

    if (request.status !== "ACCEPTED") {
      throw ApiError.badRequest("Vous ne pouvez payer que pour des inscriptions validées par l'enseignant.");
    }

    // Get publication to determine the live price
    const publication = await prisma.publication.findUnique({
      where: { sessionId: request.sessionId },
    });
    if (!publication) {
      throw ApiError.notFound("Annonce de cours introuvable.");
    }

    const amount = publication.livePrice;

    return prisma.$transaction(async (tx) => {
      // 2. Create completed payment
      const payment = await tx.payment.create({
        data: {
          studentProfileId,
          sessionId: request.sessionId,
          enrollmentRequestId,
          amount,
          type: "LIVE_SESSION",
          status: "COMPLETED",
          paidAt: new Date(),
        },
      });

      // 3. Update enrollment request status to CONFIRMED
      await tx.enrollmentRequest.update({
        where: { id: enrollmentRequestId },
        data: { status: "CONFIRMED" },
      });

      // 4. Calculate revenue split (70% Teacher, 30% Platform)
      const totalAmount = parseFloat(amount.toString());
      const teacherAmount = totalAmount * 0.70;
      const platformAmount = totalAmount * 0.30;

      // 5. Create Transaction entry
      await tx.transaction.create({
        data: {
          paymentId: payment.id,
          teacherProfileId: request.session.teacherProfileId,
          totalAmount,
          teacherAmount,
          platformAmount,
        },
      });

      // 6. Update student monthly session count for gamification (Sprint 6 logic triggered)
      await tx.studentProfile.update({
        where: { id: studentProfileId },
        data: {
          monthlySessionCount: { increment: 1 },
        },
      });

      return payment;
    });
  }

  static async buyReplay(studentProfileId, { sessionId, cardNumber, cvv }) {
    if (!cardNumber || !cvv || cardNumber.length < 16 || cvv.length < 3) {
      throw ApiError.badRequest("Coordonnées bancaires incorrectes.");
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { publication: true },
    });
    if (!session || !session.publication) {
      throw ApiError.notFound("Publication ou séance introuvable.");
    }

    // Verify student is not already paid/confirmed for live session (live session enrollment grants free replay)
    const existingLive = await prisma.enrollmentRequest.findFirst({
      where: {
        studentProfileId,
        sessionId,
        status: "CONFIRMED",
      },
    });
    if (existingLive) {
      throw ApiError.badRequest("Vous avez déjà accès au replay car vous étiez inscrit à la séance en direct.");
    }

    // Check if replay is already purchased
    const existingReplay = await prisma.payment.findFirst({
      where: {
        studentProfileId,
        sessionId,
        type: "REPLAY",
        status: "COMPLETED",
      },
    });
    if (existingReplay) {
      throw ApiError.badRequest("Vous avez déjà acheté le replay de cette séance.");
    }

    const amount = session.publication.replayPrice;

    return prisma.$transaction(async (tx) => {
      // 1. Create a mock placeholder enrollment for replay reference
      const enrollRef = await tx.enrollmentRequest.create({
        data: {
          studentProfileId,
          sessionId,
          status: "CONFIRMED",
          type: "REPLAY",
        },
      });

      // 2. Create completed payment
      const payment = await tx.payment.create({
        data: {
          studentProfileId,
          sessionId,
          enrollmentRequestId: enrollRef.id,
          amount,
          type: "REPLAY",
          status: "COMPLETED",
          paidAt: new Date(),
        },
      });

      // 3. Calculate split (70% Teacher, 30% Platform)
      const totalAmount = parseFloat(amount.toString());
      const teacherAmount = totalAmount * 0.70;
      const platformAmount = totalAmount * 0.30;

      // 4. Log Transaction
      await tx.transaction.create({
        data: {
          paymentId: payment.id,
          teacherProfileId: session.teacherProfileId,
          totalAmount,
          teacherAmount,
          platformAmount,
        },
      });

      return payment;
    });
  }

  static async getTeacherRevenue(teacherProfileId) {
    const stats = await TransactionRepository.getTeacherRevenueStats(teacherProfileId);
    const transactions = await TransactionRepository.findByTeacher(teacherProfileId);
    
    // Format transactions list
    const history = transactions.map((t) => ({
      id: t.id,
      amount: t.totalAmount,
      teacherShare: t.teacherAmount,
      processedAt: t.processedAt,
      course: t.payment.session.publication?.topic || "Séance",
      type: t.payment.type,
      student: {
        firstName: t.payment.studentProfile.user.firstName,
        lastName: t.payment.studentProfile.user.lastName,
      },
    }));

    return {
      stats,
      history,
    };
  }
}
export default PaymentService;
