import prisma from "../config/database.js";
import TransactionRepository from "../repositories/transaction.repository.js";

export class StatisticsService {
  static async getPlatformStatistics() {
    const transactions = await TransactionRepository.findAll();

    // 1. Calculate financial stats
    const totalRevenue = transactions.reduce((acc, t) => acc + parseFloat(t.totalAmount), 0);
    const totalTeacherEarnings = transactions.reduce((acc, t) => acc + parseFloat(t.teacherAmount), 0);
    const totalPlatformProfit = transactions.reduce((acc, t) => acc + parseFloat(t.platformAmount), 0);

    // 2. Count users
    const studentCount = await prisma.user.count({ where: { role: "STUDENT" } });
    const teacherCount = await prisma.user.count({ where: { role: "TEACHER" } });
    const pendingTeacherCount = await prisma.teacherProfile.count({ where: { applicationStatus: "PENDING" } });

    // 3. Count sessions
    const sessionCount = await prisma.session.count();
    const publishedSessionCount = await prisma.session.count({ where: { status: "PUBLISHED" } });

    // 4. Group transactions by subject to find top subjects
    const subjectsStats = await prisma.session.groupBy({
      by: ["subjectId"],
      _count: {
        id: true,
      },
    });

    const subjectsList = await prisma.subject.findMany();
    const formattedSubjects = subjectsStats.map((stat) => {
      const match = subjectsList.find((s) => s.id === stat.subjectId);
      return {
        name: match ? match.name : "Inconnu",
        count: stat._count.id,
      };
    });

    return {
      financials: {
        totalRevenue,
        totalTeacherEarnings,
        totalPlatformProfit,
      },
      users: {
        students: studentCount,
        teachers: teacherCount,
        pendingTeachers: pendingTeacherCount,
      },
      sessions: {
        total: sessionCount,
        published: publishedSessionCount,
      },
      topSubjects: formattedSubjects,
      transactions: transactions.map((t) => ({
        id: t.id,
        totalAmount: t.totalAmount,
        teacherAmount: t.teacherAmount,
        platformAmount: t.platformAmount,
        processedAt: t.processedAt,
        teacher: `${t.teacherProfile.user.firstName} ${t.teacherProfile.user.lastName}`,
        course: t.payment.session.publication?.topic || "Séance",
      })),
    };
  }
}
export default StatisticsService;
