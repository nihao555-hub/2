import type { IncomingMessage, ServerResponse } from "node:http";

export type NodeReq = IncomingMessage & {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
};

export type NodeRes = ServerResponse;

export function queryParam(req: NodeReq, key: string): string {
  const value = req.query?.[key];
  if (Array.isArray(value)) return value[0] ?? "";
  if (typeof value === "string") return value;
  const url = req.url ? new URL(req.url, "http://localhost") : null;
  return url?.searchParams.get(key) ?? "";
}

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      out[name] = decodeURIComponent(value);
    } catch {
      out[name] = value;
    }
  }
  return out;
}

export function cookieHeader(
  name: string,
  value: string,
  opts: { maxAge: number; httpOnly?: boolean; path?: string },
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${opts.path ?? "/"}`,
    `Max-Age=${opts.maxAge}`,
    "SameSite=Lax",
  ];
  if (opts.httpOnly !== false) parts.push("HttpOnly");
  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function requestOrigin(req: NodeReq): string {
  const protoHeader = headerValue(req, "x-forwarded-proto");
  const host = headerValue(req, "x-forwarded-host") || headerValue(req, "host") || "localhost";
  const proto = protoHeader || (process.env.VERCEL === "1" ? "https" : "http");
  return `${proto}://${host}`;
}

export function headerValue(req: NodeReq, name: string): string {
  const raw = req.headers[name];
  if (Array.isArray(raw)) return raw[0] ?? "";
  return raw ?? "";
}

export function sendJson(res: NodeRes, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function sendRedirect(res: NodeRes, location: string, cookies: string[] = []) {
  res.statusCode = 302;
  if (cookies.length === 1) res.setHeader("Set-Cookie", cookies[0]!);
  else if (cookies.length > 1) res.setHeader("Set-Cookie", cookies);
  res.setHeader("Location", location);
  res.end();
}

export async function readRawBody(req: NodeReq): Promise<Buffer> {
  if (typeof req.body === "string") return Buffer.from(req.body);
  if (Buffer.isBuffer(req.body)) return req.body;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export function bearerToken(req: NodeReq): string {
  const header = headerValue(req, "authorization");
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match?.[1]?.trim() ?? "";
}
