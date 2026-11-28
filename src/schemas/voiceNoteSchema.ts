import { z } from "zod";

export const voiceNoteNameSchema = z
  .string()
  .trim()
  .max(100, "Recording name cannot exceed 100 characters");
