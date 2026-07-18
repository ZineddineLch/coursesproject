import api from "./api";

export class EnrollmentService {
  // Search teachers by name and subject
  static async searchTeachers(params) {
    const response = await api.get("/enrollments/search/teachers", { params });
    return response.data.data;
  }

  // Search published courses
  static async searchCourses(params) {
    const response = await api.get("/enrollments/search/courses", { params });
    return response.data.data;
  }

  // Get public teacher profile details
  static async getTeacherPublicProfile(teacherId) {
    const response = await api.get(`/enrollments/teachers/${teacherId}/profile`);
    return response.data.data;
  }

  // Get active student enrollments
  static async getStudentEnrollments() {
    const response = await api.get("/enrollments/student");
    return response.data.data;
  }

  // Request enrollment in a course session
  static async requestEnrollment(sessionId, type = "LIVE") {
    const response = await api.post("/enrollments", { sessionId, type });
    return response.data.data;
  }

  // Get pending enrollment requests for teacher
  static async getPendingRequestsForTeacher() {
    const response = await api.get("/enrollments/teacher/pending");
    return response.data.data;
  }

  // Accept or reject an enrollment request
  static async respondToEnrollment(requestId, status) {
    const response = await api.patch(`/enrollments/${requestId}/respond`, { status });
    return response.data.data;
  }
}
export default EnrollmentService;
