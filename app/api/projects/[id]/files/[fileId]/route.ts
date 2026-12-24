import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { auth } from "@/lib/auth";
import { handleRouteError, jsonError } from "@/lib/api";
import * as ProjectService from "@/lib/services/project-service";

type Params = Promise<{ id: string; fileId: string }>;

/** RFC 6266 Content-Disposition with an ASCII fallback and a UTF-8 name. */
function attachmentDisposition(filename: string): string {
  const asciiFallback = filename.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId, fileId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const file = await ProjectService.getProjectFile(
      projectId,
      fileId,
      session.user.id,
    );

    const result = await get(file.path, { access: "private" }).catch(
      (error: unknown) => {
        console.error("Error reading file from storage:", error);
        return null;
      },
    );

    if (!result) {
      return jsonError("File not available", 404);
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType || "application/octet-stream",
        "Content-Disposition": attachmentDisposition(file.filename),
        "Cache-Control": "private, no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleRouteError(error, "Error downloading file");
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId, fileId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    await ProjectService.removeFileFromProject(
      projectId,
      fileId,
      session.user.id,
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error, "Error deleting file");
  }
}
