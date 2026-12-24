import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { handleRouteError, jsonError, parseJsonBody } from "@/lib/api";
import * as ProjectService from "@/lib/services/project-service";
import { updateStatusBodySchema } from "@/lib/validation/project-api";

type Params = Promise<{ id: string }>;

export async function PATCH(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const { status } = await parseJsonBody(request, updateStatusBodySchema);
    const project = await ProjectService.updateProjectStatus(
      projectId,
      session.user.id,
      status,
    );

    return NextResponse.json({ project });
  } catch (error) {
    return handleRouteError(error, "Error updating project status");
  }
}
