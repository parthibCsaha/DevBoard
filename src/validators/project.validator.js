import { z } from "zod";

export const createProjectSchema = z.object({
  body: z.object({
    name:        z.string().min(1, "Name is required").max(100),
    description: z.string().max(500).optional(),
  }),
});

export const addMemberSchema = z.object({
  body: z.object({
    userId: z.string().length(24, "Invalid MongoDB ObjectId"),
    role:   z.enum(["owner", "member"]).optional().default("member"),
  }),
});