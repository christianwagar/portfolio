import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const books = defineCollection({
  loader: glob({ base: "./src/content/books", pattern: "**/*.md" }),
  schema: z.object({
    /** Optional narration MP3 path, e.g. /audio/shoe-dog.mp3. Renders a Listen player. */
    audio: z.string().optional(),
    /** Narration length in minutes, shown in the Listen label. */
    audioMinutes: z.number().optional(),
  }),
});

const notes = defineCollection({
  loader: glob({ base: "./src/content/notes", pattern: "**/*.{md,mdx}" }),
  schema: z.object({
    title: z.string(),
    teaser: z.string(),
    status: z.string().default("Tinkering"),
    /** Small uppercase label above the title. Falls back to status. */
    eyebrow: z.string().optional(),
    /** Document title and social title. Falls back to the note title plus the site name. */
    seoTitle: z.string().optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    /** Optional narration MP3 path, e.g. /audio/burnout.mp3. Renders a Listen player. */
    audio: z.string().optional(),
    /** Narration length in minutes, shown in the Listen label. */
    audioMinutes: z.number().optional(),
    order: z.number(),
    /** tool: something built. note: an essay. Omitted notes stay essays. */
    kind: z.enum(["tool", "note"]).default("note"),
    hidden: z.boolean().optional().default(false),
    /** Listed on the homepage, but served by its own page instead of the note template. */
    standalone: z.boolean().optional().default(false),
  }),
});

export const collections = { books, notes };
