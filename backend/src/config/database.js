import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

// Test connection on startup
prisma.$connect()
  .then(() => {
    console.log("Database connected successfully via Prisma");
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
  });

export default prisma;
export { prisma };
