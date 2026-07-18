import api from "./api";

export class SessionService {
  // ========== Admin Scheduling APIs ==========

  static async getTeachersForScheduling() {
    const response = await api.get("/schedule/teachers");
    return response.data.data;
  }

  static async scheduleSession(data) {
    const response = await api.post("/schedule/sessions", data);
    return response.data.data;
  }

  // ========== Teacher Publications & Sessions APIs ==========

  static async getTeacherScheduledSessions() {
    const response = await api.get("/publications/sessions");
    return response.data.data;
  }

  static async publishAnnouncement(data) {
    const response = await api.post("/publications", data);
    return response.data.data;
  }

  static async updatePublication(id, data) {
    const response = await api.put(`/publications/${id}`, data);
    return response.data.data;
  }

  static async deletePublication(id) {
    const response = await api.delete(`/publications/${id}`);
    return response.data.data;
  }

  // ========== Cancellation Request APIs ==========

  static async requestCancellation(sessionId, reason) {
    const response = await api.post(`/sessions/${sessionId}/cancel-request`, { reason });
    return response.data.data;
  }

  static async getPendingCancellations() {
    const response = await api.get("/sessions/admin/cancellations");
    return response.data.data;
  }

  static async approveCancellation(id) {
    const response = await api.patch(`/sessions/admin/cancellations/${id}/approve`);
    return response.data.data;
  }

  static async rejectCancellation(id) {
    const response = await api.patch(`/sessions/admin/cancellations/${id}/reject`);
    return response.data.data;
  }
}
export default SessionService;
