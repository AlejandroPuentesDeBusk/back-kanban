import { z } from 'zod';
export const createCardSchema = z.object({
  boardId: z.string().length(24),
  listId: z.string().length(24),
  title: z.string().min(1),
  prevOrder: z.number().optional(),
  nextOrder: z.number().optional()
});
export const updateCardSchema = z.object({
  title: z.string().min(1).optional(),
  desc: z.string().optional(),
  labels: z.array(z.string().length(24)).optional(),
  due: z.string().datetime().optional(),
  checklist: z.array(z.object({ _id: z.string().optional(), title: z.string(), done: z.boolean().optional() })).optional()
});
export const moveCardSchema = z.object({
  listId: z.string().length(24).optional(),
  prevOrder: z.number().optional(),
  nextOrder: z.number().optional()
});