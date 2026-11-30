import * as z from 'zod';

export const visibilitySchema = z.enum(["public", "private"]);

export type Visibility = z.infer<typeof visibilitySchema>;

export function toIsVisible(visibility: Visibility) {
    return visibility === "public";
}

export function toVisibility(isVisible: boolean): Visibility {
    return isVisible ? "public" : "private";
}
