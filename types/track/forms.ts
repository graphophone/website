import * as z from 'zod';
import { visibilitySchema } from '../visibility/visibility';

export const uploadTrackSchema = z.object({
    title: z.string()
        .min(3, "Track title must be at least 3 characters")
        .max(64, "Track title must be at most 64 characters"),
    description: z.string()
        .max(360, "Description must be at most 360 characters")
        .optional(),
    categories: z.array(
        z.object({
            id: z.number(),
            name: z.string(),
        }),
    )
        .min(1, "Select at least 1 category")
        .max(3, "Select at most 3 categories"),
    visibility: visibilitySchema,
    thumbnail: z.instanceof(File)
        .refine(
            file => [
                "image/png",
                "image/jpeg",
            ].includes(file.type),
            { error: "Invalid image" },
        )
        .optional(),
    audio: z.instanceof(File, { error: "Audio file is required" })
        .refine(
            file => !!file,
            { error: "Audio file is required" },
        )
        .refine(
            file => [
                "audio/mpeg",
                "audio/wav",
            ].includes(file.type),
            { error: "Invalid audio" },
        ),
});

export type UploadTrackForm = z.infer<typeof uploadTrackSchema>;

export const editTrackSchema = uploadTrackSchema.omit({
    audio: true,
}).extend({
    thumbnail: z.instanceof(File).optional(),
});

export type EditTrackForm = z.infer<typeof editTrackSchema>;

export const reuploadAudioSchema = uploadTrackSchema.pick({
    audio: true,
});

export type ReuploadAudioForm = z.infer<typeof reuploadAudioSchema>;