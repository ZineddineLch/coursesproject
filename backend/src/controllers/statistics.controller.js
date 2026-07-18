import StatisticsService from "../services/statistics.service.js";
import { ApiResponse } from "../utils/apiResponse.js";

export class StatisticsController {
  static async getPlatformStatistics(req, res, next) {
    try {
      const stats = await StatisticsService.getPlatformStatistics();
      return ApiResponse.success(res, stats, "Statistiques de la plateforme récupérées.");
    } catch (err) {
      next(err);
    }
  }
}
export default StatisticsController;
