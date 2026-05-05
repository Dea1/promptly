import 'dotenv/config';
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const connectionString = `${process.env.DATABASE_URL}`;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const categories = [
    "Image generation",
    "LinkedIn post",
    "Copywriting",
    "Code",
    "Marketing",
    "Productivity",
    "Design",
    "Data & Analysis",
    "Customer Support",
    "Interview Questions",
    "Brainstorming",
    "Education & Learning",
    "Legal & Compliance",
    "Sales"
];

const users = [
  { username: 'Anna', passwordHash: 'hash-for-anna' },
  { username: 'System', passwordHash: 'hash-for-system' },
];

const prompts = [
    {
        id: 1,
        title: "Generate a photorealistic scene",
        content: `Create a photorealistic image description for a 4k render: \n\n
                Subject: a cozy modern living room with large windows at golden hour \n
                Style: photorealistic, soft natural lighting, high detail \n
                Colors: warm tones, natural wood, green plants \n
                Camera: wide-angle, shallow depth of field \n
                Include short negative prompts to avoid: text, people, low-res artifacts.`,
        categoryName: 'Image generation',
        username: 'Anna',
        score: 0,
        createdAt: new Date("2026-04-01T10:00:00.000Z")
    },
    {
        id: 2,
        title: "Engaging LinkedIn post about remote work",
        content: `Write a short LinkedIn post (150–200 words) that:\n\n
                starts with a hook (a question or striking stat)\n
                shares one practical tip for remote collaboration\n
                ends with a call-to-action inviting comments\n\n
                Tone: professional but human.`,
        categoryName: 'LinkedIn post',
        username: 'Anna',
        score: 0,
        createdAt: new Date("2026-04-02T09:30:00.000Z")
    },
    {
        id: 3,
        title: "Product launch email subject + first paragraph",
        content: `Write a concise marketing email subject line and the first paragraph to announce a new product feature:\n\n
                Audience: existing product users\n
                Benefit-focused language\n
                Include a clear next step (CTA) to learn more\n\n
                Tone: enthusiastic and trustworthy.`,
        categoryName: 'Marketing',
        username: 'System',
        score: 0,
        createdAt: new Date("2026-04-03T08:45:00.000Z")
    },
    {
        id: 4,
        title: "Refactor: simplify function to be pure and testable",
        content: `You have a function that fetches remote data and mutates global state. \nProvide a refactored TypeScript implementation that:\n
                separates IO from logic\n
                is pure and returns data only\n
                includes types and a simple unit test example\n
                Keep code concise and idiomatic.`,
        categoryName: 'Code',
        username: 'System',
        score: 0,
        createdAt: new Date("2026-04-04T11:15:00.000Z")
    }, 
    {
        id: 5,
        title: "3 growth experiments to try this month",
        content: `Suggest three concrete growth experiments for a B2B SaaS app with low free-to-paid conversion:\n
                For each experiment: hypothesis, key metric, short implementation steps\n
                Prioritize by expected impact and ease of implementation\n
                Tone: practical and data-informed.`,
        categoryName: 'Marketing',
        username: 'System',
        score: 0,
        createdAt: new Date("2026-04-05T12:00:00.000Z")
    }, 
    {
        id: 6,
        title: "Daily productivity checklist for deep work",
        content: `Create a daily productivity checklist focused on achieving 3 hours of uninterrupted deep work:\n
                Include timed rituals (start/end), environment tips, and quick recovery tactics\n
                Keep it actionable and simple to follow\n Tone: focused and encouraging.`,
        categoryName: 'Productivity',
        username: 'Anna',
        score: 0,
        createdAt: new Date("2026-04-06T07:30:00.000Z")
    },
    {
        id: 7,
        title: "Design critique checklist",
        content: `Provide a short design critique checklist to evaluate a landing page:\n\n
                Cover hierarchy, accessibility, visual clarity, CTAs, and loading performance\n
                For each item, add one concrete question to ask during a review\n\n
                Tone: constructive and concise.`,
        categoryName: 'Design',
        username: 'Anna',
        score: 0,
        createdAt: new Date("2026-04-07T14:20:00.000Z")
    }, 
    {
        id: 8,
        title: "Data analysis plan for A/B test",
        content: `Outline a data analysis plan for a 2-variant A/B test:\n

                Define primary metric, sample size considerations, sanity checks, and stopping rules\n
                Include how to report results and common pitfalls to avoid\n
                Tone: precise and practical.`,
        categoryName: 'Data & Analysis',
        username: 'System',
        score: 0,
        createdAt: new Date("2026-04-08T09:10:00.000Z")
    },
    {
        id: 9,
        title: "Support reply template for billing issues",
        content: `Write a customer support template for handling billing disputes:\n\n
                Acknowledge the issue, ask for necessary details, explain next steps, and offer timelines\n
                Keep the tone empathetic and professional\n\n
                Include placeholders for invoice id and dates.`,
        categoryName: 'Customer Support',
        username: 'System',
        score: 0,
        createdAt: new Date("2026-04-09T16:40:00.000Z")
    },
    {
        id: 10,
        title: "Brainstorm: 10 feature ideas for note-taking app",
        content: `Generate 10 concise feature ideas for a note-taking app aimed at students:\n\n
                Each idea in one sentence\n
                Focus on utility and differentiation\n\n
                Tone: creative and actionable.`,
        categoryName: 'Brainstorming',
        username: 'Anna',
        score: 0,
        createdAt: new Date("2026-04-10T13:55:00.000Z")
    }
];

async function ensureCategory(name: string) {
  const existing = await prisma.category.findFirst({ where: { name } });
  if (existing) return existing.id;
  const created = await prisma.category.create({ data: { name } });

  return created.id;
}

async function ensureUser(username: string, passwordHash: string) {
  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) return existing.id;
  const created = await prisma.user.create({ data: { username, passwordHash } });

  return created.id;
}

async function main() {
    // create categories
    const categoryMap = new Map<string, number>();
    for (const name of categories) {
        const id = await ensureCategory(name);
        categoryMap.set(name, id);
    }

    // create users
    const userMap = new Map<string, number>();
    for (const u of users) {
        const id = await ensureUser(u.username, u.passwordHash);
        userMap.set(u.username, id);
    }

    // create prompts (skip if identical prompt exists for same title+user)
    for (const prompt of prompts) {
        let categoryId = categoryMap.get(prompt.categoryName?.trim());
        let userId = userMap.get(prompt.username?.trim());
        
        if (!categoryId) {
            throw new Error(`Category not found for prompt "${prompt.title}": ${prompt.categoryName}`);
        }

        if (!userId) throw new Error(`User not found: ${prompt.username}`);

        const exists = await prisma.prompt.findFirst({
            where: {
                title: prompt.title,
                userId,
            },
        });

        if (exists) continue;

        await prisma.prompt.create({
            data: {
                title: prompt.title,
                content: prompt.content,
                categoryId,
                userId,
                score: prompt.score,
                createdAt: prompt.createdAt,
            },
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