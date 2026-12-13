import * as z from 'zod';

export const commentSchema = z.object({
    content: z.string()
        .trim()
        .min(1, "Comment can't be empty")
        .max(360, "Comment must be at most 360 characters"),
});

export type CommentForm = z.infer<typeof commentSchema>;
