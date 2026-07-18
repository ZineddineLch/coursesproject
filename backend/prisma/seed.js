import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding database...");

  // 1. Seed Levels
  const levelsData = [
    { name: "1ère année Lycée", order: 1 },
    { name: "2ème année Lycée", order: 2 },
    { name: "3ème année Lycée (BAC)", order: 3 },
  ];

  console.log("Seeding Levels...");
  const levels = [];
  for (const lvl of levelsData) {
    const level = await prisma.level.upsert({
      where: { name: lvl.name },
      update: {},
      create: lvl,
    });
    levels.push(level);
  }
  console.log(`Seeded ${levels.length} levels.`);

  // 2. Seed Subjects
  const subjectsData = [
    { name: "Mathématiques", description: "Algèbre, géométrie, analyse" },
    { name: "Physique-Chimie", description: "Mécanique, électricité, chimie organique" },
    { name: "Sciences de la Nature et de la Vie", description: "Géologie, biologie cellulaire, génétique" },
    { name: "Philosophie", description: "Thèmes philosophiques et méthodologie d'analyse" },
    { name: "Anglais", description: "Grammaire, vocabulaire, expression écrite et orale" },
    { name: "Français", description: "Compréhension de texte, syntaxe et production écrite" },
    { name: "Arabe", description: "Littérature, grammaire et syntaxe arabes" },
  ];

  console.log("Seeding Subjects...");
  const subjects = [];
  for (const subj of subjectsData) {
    const subject = await prisma.subject.upsert({
      where: { name: subj.name },
      update: {},
      create: subj,
    });
    subjects.push(subject);
  }
  console.log(`Seeded ${subjects.length} subjects.`);

  // 3. Seed Admin Account
  const adminEmail = "admin@lescours.dz";
  const adminPassword = "AdminSecurePassword2026!";
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(adminPassword, salt);

  console.log("Seeding Admin User...");
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash, // update if password changed
    },
    create: {
      email: adminEmail,
      passwordHash,
      firstName: "Admin",
      lastName: "LesCours",
      phone: "+213555000000",
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  console.log(`Seeded Admin User: ${adminUser.email}`);
  console.log("Database seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
