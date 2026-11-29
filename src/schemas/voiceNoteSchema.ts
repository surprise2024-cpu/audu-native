import { z } from "zod";

export const voiceNoteNameSchema = z
  .string()
  .trim()
  .max(100, "Recording name cannot exceed 100 characters");

export const voiceNoteSchema = z.object({
  id: z.string().min(1),
  name: voiceNoteNameSchema,
  fileName: z.string().min(1),
  uri: z.string().min(1),
  duration: z.number().finite().nonnegative(),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});

export const voiceNotesSchema = z.array(voiceNoteSchema);
