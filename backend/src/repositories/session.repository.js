import prisma from "../config/database.js";

export class SessionRepository {
  static async findById(id) {
    return prisma.session.findUnique({
      where: { id },
      include: {
        teacherProfile: { include: { user: true } },
        subject: true,
        level: true,
        publication: true,
      },
    });
  }

  static async findByTeacher(teacherProfileId) {
    return prisma.session.findMany({
      where: { teacherProfileId },
      include: {
        subject: true,
        level: true,
        publication: true,
        cancellationRequests: true,
      },
      orderBy: { scheduledAt: "asc" },
    });
  }

  static async create(data) {
    return prisma.session.create({ data });
  }

  static async updateStatus(id, status) {
    return prisma.session.update({
      where: { id },
      data: { status },
    });
  }

  static async checkTeacherConflict(teacherProfileId, scheduledAt, durationMinutes) {
    const start = new Date(scheduledAt);
    const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

    // Find any session for this teacher overlapping this time block
    return prisma.session.findFirst({
      where: {
        teacherProfileId,
        status: { notIn: ["CANCELLED"] },
        OR: [
          // Overlaps start
          {
            AND: [
              { scheduledAt: { lte: start } },
              // We compute the end on server side or compare directly
            ],
          },
        ],
      },
    });
  }

  // Find overlapping sessions for teacher using direct overlap math
  static async findOverlappingSessions(teacherProfileId, start, end) {
    const sessions = await prisma.session.findMany({
      where: {
        teacherProfileId,
        status: { notIn: ["CANCELLED"] },
      },
    });

    // Manually filter because Prisma doesn't natively add columns on where clauses (like scheduledAt + durationMinutes)
    return sessions.filter((s) => {
      const sStart = new Date(s.scheduledAt).getTime();
      const sEnd = sStart + s.durationMinutes * 60 * 1000;
      const targetStart = start.getTime();
      const targetEnd = end.getTime();

      return sStart < targetEnd && targetStart < sEnd;
    });
  }
}
export default SessionRepository;
