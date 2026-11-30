import * as z from 'zod';
import { visibilitySchema } from '../visibility/visibility';

export const playlistSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Playlist name is required")
        .max(24, "Playlist name must be at most 24 characters"),
    visibility: visibilitySchema,
});

export type PlaylistForm = z.infer<typeof playlistSchema>;

export const editPlaylistSchema = playlistSchema;

export type EditPlaylistForm = z.infer<typeof editPlaylistSchema>;
