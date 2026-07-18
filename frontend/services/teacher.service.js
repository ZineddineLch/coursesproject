import api from "./api";

export class TeacherService {
  // Get all available subjects in the database
  static async getAvailableSubjects() {
    const response = await api.get("/teachers/subjects/available");
    return response.data.data;
  }

  // Get subjects declared by the teacher
  static async getTeacherSubjects() {
    const response = await api.get("/teachers/subjects");
    return response.data.data;
  }

  // Save subject selections
  static async saveTeacherSubjects(subjectIds) {
    const response = await api.post("/teachers/subjects", { subjectIds });
    return response.data.data;
  }

  // Get all available education levels in the database
  static async getAvailableLevels() {
    const response = await api.get("/teachers/levels/available");
    return response.data.data;
  }

  // Save level selections for a specific teacher subject
  static async saveTeacherSubjectLevels(teacherSubjectId, levelIds) {
    const response = await api.post(`/teachers/subjects/${teacherSubjectId}/levels`, { levelIds });
    return response.data.data;
  }

  // Get weekly availability slots
  static async getAvailability() {
    const response = await api.get("/teachers/availability");
    return response.data.data;
  }

  // Replace weekly availability calendar
  static async replaceAvailability(slots) {
    const response = await api.put("/teachers/availability", { slots });
    return response.data.data;
  }

  // Add a single availability slot
  static async addAvailability(dayOfWeek, startTime, endTime) {
    const response = await api.post("/teachers/availability", { dayOfWeek, startTime, endTime });
    return response.data.data;
  }

  // Delete a single availability slot
  static async deleteAvailability(id) {
    const response = await api.delete(`/teachers/availability/${id}`);
    return response.data.data;
  }
}
export default TeacherService;
