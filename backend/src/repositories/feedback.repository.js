import prisma from "../config/database.js";

export class FeedbackRepository {
  static async create(data) {
    return prisma.feedback.create({ data });
  }

  static async findAll() {
    return prisma.feedback.findMany({
      include: {
        studentProfile: { include: { user: true } },
        session: {
          include: {
            subject: true,
            level: true,
            teacherProfile: { include: { user: true } },
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    });
  }

  static async findBySession(sessionId) {
    return prisma.feedback.findMany({
      where: { sessionId },
      include: {
        studentProfile: { include: { user: true } },
      },
      orderBy: { submittedAt: "desc" },
    });
  }
}
export default FeedbackRepository;
