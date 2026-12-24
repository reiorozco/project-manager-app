import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { handleRouteError, jsonError, parseJsonBody } from "@/lib/api";
import * as ProjectService from "@/lib/services/project-service";
import { addFilesBodySchema } from "@/lib/validation/project-api";

type Params = Promise<{ id: string }>;

export async function POST(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const { files } = await parseJsonBody(request, addFilesBodySchema);
    await ProjectService.addFilesToProject(projectId, session.user.id, files);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error, "Error adding files to project");
  }
}
