import prisma from "../config/database.js";

export class PricingRepository {
  static async findBySubjectAndLevel(subjectId, levelId) {
    return prisma.sessionPricing.findUnique({
      where: {
        subjectId_levelId: {
          subjectId,
          levelId,
        },
      },
    });
  }

  static async upsert(subjectId, levelId, { livePrice, replayPrice }) {
    return prisma.sessionPricing.upsert({
      where: {
        subjectId_levelId: {
          subjectId,
          levelId,
        },
      },
      update: {
        livePrice,
        replayPrice,
        effectiveFrom: new Date(),
      },
      create: {
        subjectId,
        levelId,
        livePrice,
        replayPrice,
      },
    });
  }

  static async findAll() {
    return prisma.sessionPricing.findMany({
      include: {
        subject: true,
        level: true,
      },
    });
  }
}
export default PricingRepository;
