import { Router } from "express";
import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import teacherRoutes from "./teacher.routes.js";
import scheduleRoutes from "./schedule.routes.js";
import publicationRoutes from "./publication.routes.js";
import sessionRoutes from "./session.routes.js";
import enrollmentRoutes from "./enrollment.routes.js";
import paymentRoutes from "./payment.routes.js";
import feedbackRoutes from "./feedback.routes.js";
import pricingRoutes from "./pricing.routes.js";
import statisticsRoutes from "./statistics.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/teachers", teacherRoutes); // includes /teachers/admin/...
router.use("/schedule", scheduleRoutes);
router.use("/publications", publicationRoutes);
router.use("/sessions", sessionRoutes);
router.use("/enrollments", enrollmentRoutes);
router.use("/payments", paymentRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/pricing", pricingRoutes);
router.use("/statistics", statisticsRoutes);

// Simple healthcheck route
router.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date() });
});

export default router;
