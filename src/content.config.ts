import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Newspaper sections. Add a tag here to open a new one.
const TAGS = ["Go", "Life", "Programming", "Shell"] as const;

const posts = defineCollection({
	loader: glob({ base: "./src/content/posts", pattern: "**/*.{md,mdx}" }),
	schema: () =>
		z.object({
			title: z.string(),
			description: z.string(),
			createdAt: z.coerce.date(),
			updatedAt: z.coerce.date().optional(),
			tags: z.array(z.enum(TAGS)),
		}),
});

export const collections = { posts };
