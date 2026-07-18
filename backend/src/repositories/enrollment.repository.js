import prisma from "../config/database.js";

export class EnrollmentRepository {
  static async findById(id) {
    return prisma.enrollmentRequest.findUnique({
      where: { id },
      include: {
        studentProfile: { include: { user: true } },
        session: { include: { subject: true, level: true } },
      },
    });
  }

  static async findByStudent(studentProfileId) {
    return prisma.enrollmentRequest.findMany({
      where: { studentProfileId },
      include: {
        session: {
          include: {
            teacherProfile: { include: { user: true } },
            subject: true,
            level: true,
            publication: true,
          },
        },
      },
      orderBy: { requestedAt: "desc" },
    });
  }

  static async findPendingByTeacher(teacherProfileId) {
    return prisma.enrollmentRequest.findMany({
      where: {
        status: "PENDING",
        session: { teacherProfileId },
      },
      include: {
        studentProfile: { include: { user: true } },
        session: { include: { subject: true, level: true, publication: true } },
      },
      orderBy: { requestedAt: "asc" },
    });
  }

  static async findByStudentAndSession(studentProfileId, sessionId, type = "LIVE") {
    return prisma.enrollmentRequest.findUnique({
      where: {
        studentProfileId_sessionId_type: {
          studentProfileId,
          sessionId,
          type,
        },
      },
    });
  }

  static async create(data) {
    return prisma.enrollmentRequest.create({ data });
  }

  static async updateStatus(id, status, respondedAt = new Date()) {
    return prisma.enrollmentRequest.update({
      where: { id },
      data: { status, respondedAt },
    });
  }
}
export default EnrollmentRepository;
