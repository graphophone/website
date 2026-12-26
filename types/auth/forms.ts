import * as z from 'zod';

export const usernameSchema = z.string()
    .min(3, "Username must be at least 3 characters")
    .max(16, "Username must be at most 16 characters")
    .refine(v => /^[A-Za-z0-9_]+$/.test(v), {
        error: "Username must only include letters, digits and underscores",
    });

export const passwordSchema = z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password must be at most 16 characters")
    .refine(v => /^[\x00-\x7F]*$/.test(v), {
        error: "Password must only include ASCII characters",
    })
    .refine(v => v.toLowerCase() !== v, {
        error: "Password must include uppercase character",
    })
    .refine(v => v.toUpperCase() !== v, {
        error: "Password must include lowercase character",
    })
    .refine(v => /.*[0-9].*/.test(v), {
        error: "Password must include a number",
    })
    .refine(v => /[^A-Za-z0-9]/.test(v), {
        error: "Password must include special character",
    });

export const signUpSchema = z.object({
    username: usernameSchema,
    email: z.email(),
    password: passwordSchema,
    confirmPassword: z.string(),
    firstName: z.string()
        .max(16, "First name must be at most 16 characters")
        .optional(),
    lastName: z.string()
        .max(16, "Last name must be at most 16 characters")
        .optional(),
}).refine(data => data.password === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
});

export type SignUpForm = z.infer<typeof signUpSchema>;

export const loginSchema = z.object({
    username: z.string(),
    password: z.string(),
})

export type LoginForm = z.infer<typeof loginSchema>;