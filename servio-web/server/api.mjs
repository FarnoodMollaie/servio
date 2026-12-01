/** Shared frontend adapter. JWT claims control UI navigation only; GET /orders verifies the cookie with the API. */
const allowed =
  /^\/(?:menu(?:\/[a-f\d]{24})?|orders(?:\/[a-f\d]{24})?|auth\/(?:login|logout))$/i;
const writeMethods = new Set(["POST", "PATCH", "DELETE"]);
function json(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(body));
}
export function readClaims(cookie = "") {
  try {
    const token = cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("access_token="))
      ?.slice(13);
    if (!token) return null;
    const parts = decodeURIComponent(token).split(".");
    if (parts.length !== 3) return null;
    const claims = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf8"),
    );
    if (
      claims.type !== "access" ||
      typeof claims.sub !== "string" ||
      typeof claims.email !== "string" ||
      !["admin", "staff"].includes(claims.role) ||
      typeof claims.exp !== "number" ||
      claims.exp <= Date.now() / 1000
    )
      return null;
    return {
      id: claims.sub,
      email: claims.email,
      role: claims.role,
      expiresAt: claims.exp * 1000,
    };
  } catch {
    return null;
  }
}
async function verifySession(target, cookie) {
  const user = readClaims(cookie);
  if (!user) return null;
  const result = await fetch(new URL("/orders", target), {
    headers: { cookie, accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
    redirect: "manual",
  });
  await result.body?.cancel();
  if (result.status === 401 || result.status === 403) return null;
  if (!result.ok) throw new Error("The API could not validate the session.");
  return user;
}
export function createApiMiddleware(target) {
  const upstream = new URL(target);
  if (!["http:", "https:"].includes(upstream.protocol))
    throw new Error("API_TARGET must use HTTP or HTTPS.");
  return async (request, response, next) => {
    const url = new URL(request.url || "/", "http://localhost");
    if (!url.pathname.startsWith("/api/")) {
      if (next) next();
      else json(response, 404, { message: "Not found." });
      return;
    }
    const path = url.pathname.slice(4);
    try {
      const cookie = request.headers.cookie || "";
      if (writeMethods.has(request.method)) {
        const origin = request.headers.origin;
        if (origin && new URL(origin).host !== request.headers.host) {
          json(response, 403, {
            message: "Cross-origin requests are not allowed.",
          });
          return;
        }
        if (request.headers["sec-fetch-site"] === "cross-site") {
          json(response, 403, {
            message: "Cross-site requests are not allowed.",
          });
          return;
        }
      }
      if (path === "/session" && request.method === "GET") {
        json(response, 200, { user: await verifySession(upstream, cookie) });
        return;
      }
      if (
        !allowed.test(path) ||
        !["GET", "POST", "PATCH", "DELETE"].includes(request.method)
      ) {
        json(response, 404, { message: "API route not found." });
        return;
      }
      // The current API omits guards on order writes. The frontend adapter requires
      // a verified API session for those requests, without changing backend code.
      if (
        writeMethods.has(request.method) &&
        /^\/(orders|menu)(\/|$)/.test(path)
      ) {
        const user = await verifySession(upstream, cookie);
        if (!user) {
          json(response, 401, { message: "Authentication required." });
          return;
        }
        if (path.startsWith("/menu") && user.role !== "admin") {
          json(response, 403, {
            message: "Only administrators can manage the menu.",
          });
          return;
        }
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > 1_048_576) {
          json(response, 413, { message: "Request is too large." });
          return;
        }
        chunks.push(chunk);
      }
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const result = await fetch(new URL(path + url.search, upstream), {
        method: request.method,
        headers: {
          accept: "application/json",
          ...(cookie ? { cookie } : {}),
          ...(body
            ? {
                "content-type":
                  request.headers["content-type"] || "application/json",
              }
            : {}),
        },
        body: request.method === "GET" ? undefined : body,
        redirect: "manual",
        signal: AbortSignal.timeout(12_000),
      });
      const headers = {
        "Content-Type":
          result.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      };
      const cookies = result.headers
        .getSetCookie()
        .map((value) =>
          value.replace(/Path=\/auth(?=;|$)/gi, "Path=/api/auth"),
        );
      if (cookies.length) headers["Set-Cookie"] = cookies;
      response.writeHead(result.status, headers);
      response.end(Buffer.from(await result.arrayBuffer()));
    } catch {
      if (!response.headersSent)
        json(response, 502, {
          message:
            "The restaurant API is unavailable. Please try again shortly.",
        });
      else response.end();
    }
  };
}
