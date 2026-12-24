import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { isUserUploadPath } from "@/lib/file-paths";

class InvalidUploadPathError extends Error {}

/**
 * Issues client upload tokens for Vercel Blob. Only token generation is
 * handled: no upload-completed callback is registered, so the route never
 * receives unauthenticated webhook calls.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body?.type !== "blob.generate-client-token") {
    return NextResponse.json(
      { error: "Invalid upload event" },
      { status: 400 },
    );
  }

  const userId = session.user.id;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        // The token is bound to this pathname, so the caller can only write
        // inside their own prefix.
        if (!isUserUploadPath(pathname, userId)) {
          throw new InvalidUploadPathError();
        }

        return {
          allowedContentTypes: [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "image/svg+xml",
            "application/zip",
            "application/x-zip-compressed",
          ],
          maximumSizeInBytes: 5 * 1024 * 1024,
          addRandomSuffix: false,
          allowOverwrite: false,
        };
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    if (error instanceof InvalidUploadPathError) {
      return NextResponse.json(
        { error: "Invalid upload path" },
        { status: 400 },
      );
    }

    console.error("Error generating upload token:", error);
    return NextResponse.json(
      { error: "Could not authorize the upload" },
      { status: 400 },
    );
  }
}
