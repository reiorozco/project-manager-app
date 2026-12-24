/**
 * Blob pathnames for uploaded project files. Every upload lives under a
 * per-user prefix (`projects/<userId>/<name>`) so the server can check that a
 * client only registers files it uploaded itself. Names are a single segment
 * (no "/"), so they cannot escape the prefix.
 */
const FILE_NAME_PATTERN = /^[A-Za-z0-9._-]{1,255}$/;
const UPLOAD_PATH_PATTERN = /^projects\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]{1,255}$/;

export function getUserUploadPrefix(userId: string): string {
  return `projects/${userId}/`;
}

/** Whether `path` is a well-formed upload path, whoever uploaded it. */
export function isUploadPath(path: string): boolean {
  return UPLOAD_PATH_PATTERN.test(path);
}

/** Whether `path` is a well-formed upload path inside `userId`'s prefix. */
export function isUserUploadPath(path: string, userId: string): boolean {
  const prefix = getUserUploadPrefix(userId);
  if (!path.startsWith(prefix)) {
    return false;
  }

  const fileName = path.slice(prefix.length);
  return FILE_NAME_PATTERN.test(fileName) && isUploadPath(path);
}
