import { NextRequest, NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { auth } from "@/lib/auth";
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
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId, fileId } = await params;

  let file;
  try {
    file = await ProjectService.getProjectFile(
      projectId,
      fileId,
      session.user.id,
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Failed to load the file";
    return NextResponse.json({ error: errorMessage }, { status: 403 });
  }

  try {
    const result = await get(file.path, { access: "private" });

    if (!result) {
      return NextResponse.json(
        { error: "File not available" },
        { status: 404 },
      );
    }

    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType || "application/octet-stream",
        "Content-Disposition": attachmentDisposition(file.filename),
        "Cache-Control": "private, no-cache",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not available" }, { status: 404 });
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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    try {
      await ProjectService.removeFileFromProject(projectId, fileId, userId);
      return NextResponse.json({ success: true });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete file.";

      return NextResponse.json({ error: errorMessage }, { status: 403 });
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
