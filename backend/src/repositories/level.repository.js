import prisma from "../config/database.js";

export class LevelRepository {
  static async findAll() {
    return prisma.level.findMany({
      orderBy: { order: "asc" },
    });
  }

  static async findById(id) {
    return prisma.level.findUnique({ where: { id } });
  }
}
export default LevelRepository;
