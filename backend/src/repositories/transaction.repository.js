import prisma from "../config/database.js";

export class TransactionRepository {
  static async create(data) {
    return prisma.transaction.create({ data });
  }

  static async findByTeacher(teacherProfileId) {
    return prisma.transaction.findMany({
      where: { teacherProfileId },
      include: {
        payment: {
          include: {
            studentProfile: { include: { user: true } },
            session: { include: { subject: true, level: true } },
          },
        },
      },
      orderBy: { processedAt: "desc" },
    });
  }

  static async findAll() {
    return prisma.transaction.findMany({
      include: {
        payment: {
          include: {
            studentProfile: { include: { user: true } },
            session: { include: { subject: true, level: true } },
          },
        },
        teacherProfile: { include: { user: true } },
      },
      orderBy: { processedAt: "desc" },
    });
  }

  static async getTeacherRevenueStats(teacherProfileId) {
    const aggregations = await prisma.transaction.aggregate({
      where: { teacherProfileId },
      _sum: {
        teacherAmount: true,
      },
      _count: {
        id: true,
      },
    });

    return {
      totalEarnings: aggregations._sum.teacherAmount || 0,
      totalSalesCount: aggregations._count.id || 0,
    };
  }
}
export default TransactionRepository;
