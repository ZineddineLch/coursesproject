import PricingRepository from "../repositories/pricing.repository.js";
import SubjectRepository from "../repositories/subject.repository.js";
import LevelRepository from "../repositories/level.repository.js";
import { ApiError } from "../utils/apiError.js";

export class PricingService {
  static async upsertPricing(subjectId, levelId, { livePrice, replayPrice }) {
    // 1. Verify subject and level exist
    const subject = await SubjectRepository.findById(subjectId);
    const level = await LevelRepository.findById(levelId);

    if (!subject || !level) {
      throw ApiError.badRequest("Matière ou Niveau scolaire incorrect.");
    }

    if (livePrice < 0 || replayPrice < 0) {
      throw ApiError.badRequest("Les tarifs ne peuvent pas être négatifs.");
    }

    return PricingRepository.upsert(subjectId, levelId, {
      livePrice,
      replayPrice,
    });
  }

  static async getPricingCatalog() {
    return PricingRepository.findAll();
  }

  static async getSessionBasePrice(subjectId, levelId) {
    const config = await PricingRepository.findBySubjectAndLevel(subjectId, levelId);
    if (!config) {
      // Return defaults if not configured
      return { livePrice: 1000.0, replayPrice: 500.0 };
    }
    return config;
  }
}
export default PricingService;
