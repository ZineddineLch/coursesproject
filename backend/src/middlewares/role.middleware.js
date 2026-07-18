import { ApiError } from "../utils/apiError.js";

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized("Non authentifié"));
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden("Vous n'êtes pas autorisé à accéder à cette ressource."));
    }

    next();
  };
}
