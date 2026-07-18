import prisma from "../config/database.js";

export class UserRepository {
  static async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      include: {
        teacherProfile: true,
        studentProfile: true,
      },
    });
  }

  static async findById(id) {
    return prisma.user.findUnique({
      where: { id },
      include: {
        teacherProfile: true,
        studentProfile: true,
      },
    });
  }

  static async createStudent({ email, passwordHash, firstName, lastName, phone }) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          phone,
          role: "STUDENT",
          status: "ACTIVE",
        },
      });

      const studentProfile = await tx.studentProfile.create({
        data: {
          userId: user.id,
        },
      });

      return {
        ...user,
        studentProfile,
      };
    });
  }

  static async createTeacher({ email, passwordHash, firstName, lastName, phone, bio, documents }) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          phone,
          role: "TEACHER",
          status: "PENDING", // Pending until admin approval
        },
      });

      const teacherProfile = await tx.teacherProfile.create({
        data: {
          userId: user.id,
          bio,
          documents, // JSON array of file metadata
          applicationStatus: "PENDING",
        },
      });

      return {
        ...user,
        teacherProfile,
      };
    });
  }

  static async updateProfile(id, { firstName, lastName, phone, avatarUrl }) {
    return prisma.user.update({
      where: { id },
      data: {
        firstName,
        lastName,
        phone,
        avatarUrl,
      },
      include: {
        teacherProfile: true,
        studentProfile: true,
      },
    });
  }

  static async updateTeacherBio(teacherProfileId, bio) {
    return prisma.teacherProfile.update({
      where: { id: teacherProfileId },
      data: { bio },
    });
  }

  static async createRefreshToken(userId, token, expiresAt) {
    return prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  }

  static async findRefreshToken(token) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });
  }

  static async revokeRefreshToken(token) {
    return prisma.refreshToken.update({
      where: { token },
      data: { revoked: true },
    });
  }

  static async deleteExpiredTokens() {
    return prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { revoked: true },
        ],
      },
    });
  }
}
export default UserRepository;
