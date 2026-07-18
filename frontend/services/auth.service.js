import api from "./api";

export class AuthService {
  static async login(email, password) {
    const response = await api.post("/auth/login", { email, password });
    const { user, accessToken, refreshToken } = response.data.data;
    
    if (typeof window !== "undefined") {
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
    }
    
    return user;
  }

  static async registerStudent(data) {
    const response = await api.post("/auth/register/student", data);
    return response.data.data;
  }

  static async registerTeacher(formData) {
    const response = await api.post("/auth/register/teacher", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data.data;
  }

  static async logout() {
    try {
      const refreshToken = typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
      await api.post("/auth/logout", { refreshToken });
    } catch (err) {
      console.error("Logout API failed:", err);
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    }
  }

  static async getProfile() {
    const response = await api.get("/profile");
    return response.data.data.user;
  }
}
export default AuthService;
