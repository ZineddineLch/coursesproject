import PricingService from "../services/pricing.service.js";
import { ApiResponse } from "../utils/apiResponse.js";

export class PricingController {
  static async getPricingCatalog(req, res, next) {
    try {
      const catalog = await PricingService.getPricingCatalog();
      return ApiResponse.success(res, catalog, "Grille tarifaire récupérée.");
    } catch (err) {
      next(err);
    }
  }

  static async upsertPricing(req, res, next) {
    try {
      const { subjectId, levelId, livePrice, replayPrice } = req.body;
      const pricing = await PricingService.upsertPricing(subjectId, levelId, {
        livePrice: parseFloat(livePrice),
        replayPrice: parseFloat(replayPrice),
      });

      return ApiResponse.success(res, pricing, "Tarif enregistré pour cette combinaison matière/niveau.");
    } catch (err) {
      next(err);
    }
  }
}
export default PricingController;
