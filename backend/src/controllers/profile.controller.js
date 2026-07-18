import ProfileService from "../services/profile.service.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { UserDto } from "../dto/user.dto.js";

export class ProfileController {
  static async getProfile(req, res, next) {
    try {
      const user = await ProfileService.getProfile(req.user.id);
      return ApiResponse.success(res, { user: new UserDto(user) }, "Profil récupéré.");
    } catch (err) {
      next(err);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { firstName, lastName, phone, avatarUrl } = req.body;
      const user = await ProfileService.updateProfile(req.user.id, {
        firstName,
        lastName,
        phone,
        avatarUrl,
      });

      return ApiResponse.success(res, { user: new UserDto(user) }, "Profil mis à jour avec succès.");
    } catch (err) {
      next(err);
    }
  }
}
export default ProfileController;
