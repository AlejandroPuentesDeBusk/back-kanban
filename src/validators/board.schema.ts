import { z } from 'zod';
export const createBoardSchema = z.object({
  workspaceId: z.string().length(24),
  name: z.string().min(1),
  integrationToken: z.string().optional()
});
export const updateBoardSchema = z.object({ name: z.string().min(1).optional(), integrationToken: z.string().optional() });