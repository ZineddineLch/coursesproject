import prisma from "../config/database.js";

export class PublicationRepository {
  static async findById(id) {
    return prisma.publication.findUnique({
      where: { id },
      include: {
        session: {
          include: {
            teacherProfile: { include: { user: true } },
            subject: true,
            level: true,
          },
        },
      },
    });
  }

  static async findBySessionId(sessionId) {
    return prisma.publication.findUnique({
      where: { sessionId },
    });
  }

  static async findAllPublished() {
    return prisma.publication.findMany({
      include: {
        session: {
          include: {
            teacherProfile: { include: { user: true } },
            subject: true,
            level: true,
          },
        },
      },
      orderBy: { publishedAt: "desc" },
    });
  }

  static async create(data) {
    return prisma.publication.create({ data });
  }

  static async update(id, data) {
    return prisma.publication.update({
      where: { id },
      data,
    });
  }

  static async delete(id) {
    return prisma.publication.delete({
      where: { id },
    });
  }
}
export default PublicationRepository;
