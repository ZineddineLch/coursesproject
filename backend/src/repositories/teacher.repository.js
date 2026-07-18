import prisma from "../config/database.js";

export class TeacherRepository {
  static async findPendingApplications() {
    return prisma.teacherProfile.findMany({
      where: {
        applicationStatus: "PENDING",
      },
      include: {
        user: true,
      },
    });
  }

  static async findApplicationById(id) {
    return prisma.teacherProfile.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
  }

  static async updateApplicationStatus(id, applicationStatus, rejectionReason = null) {
    return prisma.$transaction(async (tx) => {
      const profile = await tx.teacherProfile.update({
        where: { id },
        data: {
          applicationStatus,
          approvedAt: applicationStatus === "APPROVED" ? new Date() : null,
          rejectionReason: applicationStatus === "REJECTED" ? rejectionReason : null,
        },
      });

      // Update User status accordingly
      let userStatus = "PENDING";
      if (applicationStatus === "APPROVED") userStatus = "ACTIVE";
      if (applicationStatus === "REJECTED") userStatus = "REJECTED";

      await tx.user.update({
        where: { id: profile.userId },
        data: {
          status: userStatus,
        },
      });

      return tx.teacherProfile.findUnique({
        where: { id },
        include: { user: true },
      });
    });
  }
}
export default TeacherRepository;
