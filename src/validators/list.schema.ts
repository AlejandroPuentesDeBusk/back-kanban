import { z } from 'zod';
export const createListSchema = z.object({
  boardId: z.string().length(24),
  name: z.string().min(1),
  prevOrder: z.number().optional(),
  nextOrder: z.number().optional()
});
export const moveListSchema = z.object({
  boardId: z.string().length(24).optional(),
  prevOrder: z.number().optional(),
  nextOrder: z.number().optional()
});