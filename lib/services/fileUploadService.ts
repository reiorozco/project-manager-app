import { upload } from "@vercel/blob/client";
import { del } from "@vercel/blob";
import { PrismaFilePreview } from "@/app/projects/_utils/types";
import { getUserUploadPrefix } from "@/lib/file-paths";

// Keep the blob name within the 255-character limit enforced by the server
// (the UUID prefix takes 37), preserving the extension at the end.
const MAX_SANITIZED_NAME_LENGTH = 150;

function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(-MAX_SANITIZED_NAME_LENGTH);
}

export class FileUploadService {
  async uploadFile(
    file: File,
    userId: string,
    projectId: string,
    fileId: string,
  ): Promise<PrismaFilePreview> {
    const pathname = `${getUserUploadPrefix(userId)}${fileId}-${sanitizeFilename(file.name)}`;

    const blob = await upload(pathname, file, {
      access: "private",
      handleUploadUrl: "/api/upload",
      multipart: file.size > 5_000_000,
    });

    return {
      filename: file.name,
      path: blob.pathname,
      size: file.size,
    };
  }

  async uploadMultipleFiles(
    files: File[],
    userId: string,
    projectId: string,
  ): Promise<PrismaFilePreview[]> {
    if (!files.length) return [];
    return await Promise.all(
      files.map((file) =>
        this.uploadFile(file, userId, projectId, crypto.randomUUID()),
      ),
    );
  }

  async deleteFile(filePath: string): Promise<void> {
    await del(filePath);
  }

  async deleteMultipleFiles(filePaths: string[]): Promise<void> {
    if (!filePaths.length) return;
    await Promise.all(filePaths.map((path) => del(path)));
  }
}
