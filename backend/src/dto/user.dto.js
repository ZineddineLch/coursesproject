export class UserDto {
  constructor(user) {
    this.id = user.id;
    this.email = user.email;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.phone = user.phone;
    this.role = user.role;
    this.status = user.status;
    this.avatarUrl = user.avatarUrl;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;

    if (user.teacherProfile) {
      this.teacherProfile = new TeacherProfileDto(user.teacherProfile);
    }
    if (user.studentProfile) {
      this.studentProfile = new StudentProfileDto(user.studentProfile);
    }
  }
}

export class TeacherProfileDto {
  constructor(profile) {
    this.id = profile.id;
    this.userId = profile.userId;
    this.bio = profile.bio;
    this.documents = profile.documents;
    this.applicationStatus = profile.applicationStatus;
    this.approvedAt = profile.approvedAt;
    this.rejectionReason = profile.rejectionReason;
  }
}

export class StudentProfileDto {
  constructor(profile) {
    this.id = profile.id;
    this.userId = profile.userId;
    this.levelId = profile.levelId;
    this.monthlySessionCount = profile.monthlySessionCount;
    this.hasActiveReward = profile.hasActiveReward;
  }
}
