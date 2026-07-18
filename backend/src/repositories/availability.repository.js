import prisma from "../config/database.js";

export class AvailabilityRepository {
  static async findByTeacherProfileId(teacherProfileId) {
    return prisma.availability.findMany({
      where: { teacherProfileId },
      orderBy: [
        { dayOfWeek: "asc" },
        { startTime: "asc" },
      ],
    });
  }

  static async create(data) {
    return prisma.availability.create({ data });
  }

  static async deleteById(id) {
    return prisma.availability.delete({ where: { id } });
  }

  static async deleteAllByTeacherProfileId(teacherProfileId) {
    return prisma.availability.deleteMany({ where: { teacherProfileId } });
  }

  static async findOverlapping(teacherProfileId, dayOfWeek, startTime, endTime, excludeId = null) {
    const conditions = {
      teacherProfileId,
      dayOfWeek,
      OR: [
        {
          AND: [
            { startTime: { lte: startTime } },
            { endTime: { gt: startTime } },
          ],
        },
        {
          AND: [
            { startTime: { lt: endTime } },
            { endTime: { gte: endTime } },
          ],
        },
        {
          AND: [
            { startTime: { gte: startTime } },
            { endTime: { lte: endTime } },
          ],
        },
      ],
    };

    if (excludeId) {
      conditions.id = { not: excludeId };
    }

    return prisma.availability.findMany({ where: conditions });
  }
}
export default AvailabilityRepository;
