import { NextResponse } from "next/server";
import { z } from "zod";
import { ProjectServiceError } from "@/lib/services/project-service";

/** Invalid request input. Its message and issues are safe to return. */
export class RequestValidationError extends Error {
  readonly issues: { path: string; message: string }[];

  constructor(
    message: string,
    issues: { path: string; message: string }[] = [],
  ) {
    super(message);
    this.name = "RequestValidationError";
    this.issues = issues;
  }
}

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Parse the JSON body and validate it against `schema`. */
export async function parseJsonBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new RequestValidationError("Invalid JSON body");
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new RequestValidationError(
      "Invalid request",
      result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  return result.data;
}

/**
 * Map an error to an API response. Only expected errors expose their
 * message; anything else (Prisma, storage, bugs) is logged server-side and
 * answered with a generic 500 so internals never reach the client.
 */
export function handleRouteError(error: unknown, context: string) {
  if (error instanceof RequestValidationError) {
    return NextResponse.json(
      { error: error.message, issues: error.issues },
      { status: 400 },
    );
  }

  if (error instanceof ProjectServiceError) {
    return jsonError(error.message, error.status);
  }

  console.error(`${context}:`, error);
  return jsonError("Internal server error", 500);
}
