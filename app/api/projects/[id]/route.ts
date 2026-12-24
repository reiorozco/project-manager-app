import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { handleRouteError, jsonError, parseJsonBody } from "@/lib/api";
import * as ProjectService from "@/lib/services/project-service";
import { updateProjectBodySchema } from "@/lib/validation/project-api";

type Params = Promise<{ id: string }>;

export async function GET(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const project = await ProjectService.getProjectById(
      projectId,
      session.user.id,
    );
    return NextResponse.json({ project });
  } catch (error) {
    return handleRouteError(error, "Error loading project");
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const body = await parseJsonBody(request, updateProjectBodySchema);
    const project = await ProjectService.updateProject(
      projectId,
      session.user.id,
      body,
    );

    return NextResponse.json({ project });
  } catch (error) {
    return handleRouteError(error, "Error updating project");
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Params },
) {
  try {
    const { id: projectId } = await params;

    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    await ProjectService.deleteProject(projectId, session.user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleRouteError(error, "Error deleting project");
  }
}
