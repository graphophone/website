import * as z from 'zod';

export const playlistSchema = z.object({
    name: z.string()
        .trim()
        .min(1, "Playlist name is required")
        .max(24, "Playlist name must be at most 24 characters"),
    visibility: z.enum(["public", "private"]),
});

export type PlaylistForm = z.infer<typeof playlistSchema>;

export const editPlaylistSchema = playlistSchema.pick({
    name: true,
});

export type EditPlaylistForm = z.infer<typeof editPlaylistSchema>;
