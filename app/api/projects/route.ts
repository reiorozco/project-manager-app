import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { handleRouteError, jsonError, parseJsonBody } from "@/lib/api";
import * as ProjectService from "@/lib/services/project-service";
import { createProjectBodySchema } from "@/lib/validation/project-api";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const projects = await ProjectService.getProjectsForUser(session.user.id);
    return NextResponse.json({ projects });
  } catch (error) {
    return handleRouteError(error, "Error loading projects");
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const body = await parseJsonBody(request, createProjectBodySchema);
    const project = await ProjectService.createProject({
      ...body,
      userId: session.user.id,
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return handleRouteError(error, "Error creating project");
  }
}
