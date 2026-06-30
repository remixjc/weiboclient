const sessions = new Map();
const ttlMs = 5 * 60 * 1000;

export function createSession(buildAuthorizeUrl) {
  const sessionId = crypto.randomUUID();
  const authorizeUrl = buildAuthorizeUrl(sessionId);
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();
  sessions.set(sessionId, {
    status: "pending",
    authorizeUrl,
    expiresAt,
    createdAt: Date.now(),
  });

  return {
    sessionId,
    authorizeUrl,
    expiresAt,
  };
}

export function getSession(sessionId) {
  const session = sessions.get(sessionId);
  if (!session) {
    return null;
  }

  if (Date.now() > new Date(session.expiresAt).getTime()) {
    session.status = "expired";
  }

  return session;
}

export function authorizeSession(sessionId, user) {
  const session = getSession(sessionId);
  if (!session) {
    return false;
  }

  session.status = "authorized";
  session.user = user;
  return true;
}

export function failSession(sessionId, message) {
  const session = getSession(sessionId);
  if (!session) {
    return false;
  }

  session.status = "error";
  session.message = message;
  return true;
}

export function cleanupSessions() {
  const now = Date.now();
  for (const [sessionId, session] of sessions.entries()) {
    if (now - session.createdAt > ttlMs * 2) {
      sessions.delete(sessionId);
    }
  }
}
