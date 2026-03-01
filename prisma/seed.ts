import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_COLORS = [
  "#7cb9e8",
  "#c4b5d4",
  "#a8d8b9",
  "#ffdab9",
  "#f0b8c8",
  "#e8dff5",
  "#d4eaf7",
  "#ffd700",
  "#ff9a76",
  "#2d2b3d",
  "#ffffff",
];

async function main() {
  const adminUsername = process.env.ADMIN_USERNAME || "מיתר";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";

  const otherUsers = await prisma.user.findMany({
    where: { username: { not: adminUsername } },
    select: { id: true, username: true },
  });

  if (otherUsers.length > 0) {
    const otherIds = otherUsers.map((u) => u.id);

    await prisma.score.deleteMany({ where: { userId: { in: otherIds } } });
    await prisma.drawing.deleteMany({ where: { userId: { in: otherIds } } });
    await prisma.user.deleteMany({ where: { id: { in: otherIds } } });

    console.log(
      `Deleted ${otherUsers.length} users: ${otherUsers.map((u) => u.username).join(", ")}`
    );
  } else {
    console.log("No other users to delete");
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const existing = await prisma.user.findUnique({
    where: { username: adminUsername },
  });

  if (existing) {
    await prisma.user.update({
      where: { username: adminUsername },
      data: { isAdmin: true, password: hashedPassword },
    });
    console.log(`Admin user "${adminUsername}" updated — isAdmin=true, password reset`);
  } else {
    await prisma.user.create({
      data: {
        username: adminUsername,
        password: hashedPassword,
        isAdmin: true,
      },
    });
    console.log(`Admin user "${adminUsername}" created successfully`);
  }

  await prisma.siteConfig.upsert({
    where: { key: "drawingColors" },
    update: {},
    create: {
      key: "drawingColors",
      value: JSON.stringify(DEFAULT_COLORS),
    },
  });

  console.log("Site config initialized");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
