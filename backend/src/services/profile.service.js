import UserRepository from "../repositories/user.repository.js";

export class ProfileService {
  static async getProfile(userId) {
    return UserRepository.findById(userId);
  }

  static async updateProfile(userId, { firstName, lastName, phone, avatarUrl }) {
    return UserRepository.updateProfile(userId, {
      firstName,
      lastName,
      phone,
      avatarUrl,
    });
  }
}
export default ProfileService;
