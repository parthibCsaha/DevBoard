import { z } from "zod";

export const createTaskSchema = z.object({
  body: z.object({
    title:       z.string().min(1, "Title is required").max(200),
    description: z.string().max(1000).optional(),
    priority:    z.enum(["low", "medium", "high", "critical"]).optional(),
    assignee:    z.string().length(24, "Invalid user ID").optional(),
    dueDate:     z.string().datetime({ offset: true }).nullable().optional(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title:       z.string().min(1).max(200).optional(),
    description: z.string().max(1000).optional(),
    status:      z.enum(["todo", "in_progress", "in_review", "done"]).optional(),
    priority:    z.enum(["low", "medium", "high", "critical"]).optional(),
    assignee:    z.string().length(24).nullable().optional(),
    dueDate:     z.string().datetime({ offset: true }).nullable().optional(),
  }),
});