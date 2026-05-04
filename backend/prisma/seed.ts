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
        categoryId: 1,
        userId: 2,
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
        categoryId: 2,
        userId: 2,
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
        categoryId: 5,
        userId: 2,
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
        categoryId: 4,
        userId: 2,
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
        categoryId: 5,
        userId: 2,
        score: 0,
        createdAt: new Date("2026-04-05T12:00:00.000Z")
    }, 
    {
        id: 6,
        title: "Daily productivity checklist for deep work",
        content: `Create a daily productivity checklist focused on achieving 3 hours of uninterrupted deep work:\n
                Include timed rituals (start/end), environment tips, and quick recovery tactics\n
                Keep it actionable and simple to follow\n Tone: focused and encouraging.`,
        categoryId: 6,
        userId: 2,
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
        categoryId: 7,
        userId: 2,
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
        categoryId: 8,
        userId: 2,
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
        categoryId: 9,
        userId: 2,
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
        categoryId: 11,
        userId: 1,
        score: 0,
        createdAt: new Date("2026-04-10T13:55:00.000Z")
    }
];

async function main() {
    for (const category of categories) {
        await prisma.category.upsert({
            where: { id: category.id },
            update: {},
            create: category,
        });
    };

    for (const prompt of prompts) {
        await prisma.prompt.upsert({
            where: { id: prompt.id },
            update: {
                title: prompt.title,
                content: prompt.content,
                categoryId: prompt.categoryId,
                userId: prompt.userId,
                score: prompt.score,
                createdAt: prompt.createdAt,
            },
            create: {
                id: prompt.id,
                title: prompt.title,
                content: prompt.content,
                categoryId: prompt.categoryId,
                userId: prompt.userId,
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