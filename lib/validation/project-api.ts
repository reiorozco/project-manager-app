import { z } from "zod";
import { ProjectStatus } from "@/generated/prisma";
import { MAX_FILE_SIZE, MAX_FILES } from "@/app/projects/_utils/types";

/** Server-side schemas for the project API request bodies. */

const fileUploadSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  path: z.string().min(1).max(512),
  size: z.number().int().min(0).max(MAX_FILE_SIZE),
});

const filesSchema = z.array(fileUploadSchema).max(MAX_FILES);

const dateStringSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date");

export const createProjectBodySchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().max(500).optional(),
  status: z.enum(ProjectStatus).optional(),
  dueDate: dateStringSchema.nullable().optional(),
  files: filesSchema.optional(),
});

export const updateProjectBodySchema = createProjectBodySchema.extend({
  assignedToId: z.string().max(64).nullable().optional(),
});

export const updateStatusBodySchema = z.object({
  status: z.enum(ProjectStatus),
});

export const addFilesBodySchema = z.object({
  files: filesSchema.min(1),
});
