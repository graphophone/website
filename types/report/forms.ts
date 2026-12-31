import * as z from 'zod';

export const reportSchema = z.discriminatedUnion(
    "category",
    [
        z.object({
            category: z.enum(["inappropriate_content", "ip_theft"]),
        }),
        z.object({
            category: z.literal("other"),
            customCategory: z.string()
                .trim()
                .min(1, "Category is required")
                .max(16, "Category must be at most 16 characters"),
        }),
    ],
    { error: "Select a category" },
);

export type ReportForm = z.infer<typeof reportSchema>;
