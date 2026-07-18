import prisma from "../config/database.js";

export class SubjectRepository {
  static async findAll() {
    return prisma.subject.findMany({
      orderBy: { name: "asc" },
    });
  }

  static async findById(id) {
    return prisma.subject.findUnique({ where: { id } });
  }
}
export default SubjectRepository;
