import 'dotenv/config';
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const categories = [
    { id: 1, name: "Image generation" },
    { id: 2, name: "LinkedIn post" },
    { id: 3, name: "Copywriting" },
    { id: 4, name: "Code" },
    { id: 5, name: "Marketing" },
    { id: 6, name: "Productivity" },
    { id: 7, name: "Design" },
    { id: 8, name: "Data & Analysis" },
    { id: 9, name: "Customer Support" },
    { id: 10, name: "Interview Questions" },
    { id: 11, name: "Brainstorming" },
    { id: 12, name: "Education & Learning" },
    { id: 13, name: "Legal & Compliance" },
    { id: 14, name: "Sales" }
];

async function main() {
    for (const category of categories) {
        await prisma.category.upsert({
            where: { id: category.id },
            update: {},
            create: category,
        });
    }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });