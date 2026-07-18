import api from "./api";

export class StatisticsService {
  // Submit feedback rating/comment on a session
  static async submitFeedback(sessionId, rating, comment) {
    const response = await api.post("/feedback", { sessionId, rating, comment });
    return response.data.data;
  }

  // Get list of all feedbacks for admin
  static async getFeedbacks() {
    const response = await api.get("/feedback/admin");
    return response.data.data;
  }

  // Get full pricing catalog for admin
  static async getPricingCatalog() {
    const response = await api.get("/pricing");
    return response.data.data;
  }

  // Save/Upsert a pricing value
  static async upsertPricing(subjectId, levelId, livePrice, replayPrice) {
    const response = await api.post("/pricing", {
      subjectId,
      levelId,
      livePrice,
      replayPrice,
    });
    return response.data.data;
  }

  // Get platform-wide admin statistics reports
  static async getPlatformStatistics() {
    const response = await api.get("/statistics");
    return response.data.data;
  }
}
export default StatisticsService;
