import prisma from "../config/database.js";

export class PaymentRepository {
  static async findById(id) {
    return prisma.payment.findUnique({
      where: { id },
      include: {
        studentProfile: { include: { user: true } },
        session: { include: { subject: true, level: true } },
      },
    });
  }

  static async findConfirmedPaymentsByStudent(studentProfileId) {
    return prisma.payment.findMany({
      where: {
        studentProfileId,
        status: "COMPLETED",
      },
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
      orderBy: { paidAt: "desc" },
    });
  }

  static async create(data) {
    return prisma.payment.create({ data });
  }

  static async updateStatus(id, status, paidAt = new Date()) {
    return prisma.payment.update({
      where: { id },
      data: { status, paidAt },
    });
  }
}
export default PaymentRepository;
