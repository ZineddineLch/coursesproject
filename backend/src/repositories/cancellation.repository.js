import prisma from "../config/database.js";

export class CancellationRepository {
  static async findById(id) {
    return prisma.cancellationRequest.findUnique({
      where: { id },
      include: {
        session: true,
        teacherProfile: { include: { user: true } },
      },
    });
  }

  static async findPending() {
    return prisma.cancellationRequest.findMany({
      where: { status: "PENDING" },
      include: {
        session: {
          include: {
            subject: true,
            level: true,
          },
        },
        teacherProfile: { include: { user: true } },
      },
      orderBy: { requestedAt: "asc" },
    });
  }

  static async create(data) {
    return prisma.cancellationRequest.create({ data });
  }

  static async updateStatus(id, status, respondedAt = new Date()) {
    return prisma.cancellationRequest.update({
      where: { id },
      data: { status, respondedAt },
    });
  }
}
export default CancellationRepository;
