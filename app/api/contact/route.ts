import nodemailer from "nodemailer";
import { isIP } from "node:net";
import { validateContact } from "@/lib/contact";
export const runtime = "nodejs";
const recipient = "djamarisfakhri@gmail.com";
const limit = 16384;
const windowMs = 900000;
const attempts = new Map<string, { count: number; until: number }>();
function throttle(req: Request) {
  // Only trust the platform-owned header on Vercel. Outside Vercel, use a
  // process-wide circuit breaker and configure per-IP limits at the proxy.
  const ip =
    process.env.VERCEL === "1"
      ? req.headers.get("x-vercel-forwarded-for")?.trim()
      : "";
  const key = ip && isIP(ip) ? ip : "shared";
  const now = Date.now();
  if (attempts.size >= 2048) {
    for (const [source, item] of attempts)
      if (now >= item.until) attempts.delete(source);
    if (attempts.size >= 2048 && !attempts.has(key)) return 60;
  }
  let item = attempts.get(key);
  if (!item || now >= item.until) {
    item = { count: 0, until: now + windowMs };
    attempts.set(key, item);
  }
  if (++item.count > (key === "shared" ? 25 : 5))
    return Math.ceil((item.until - now) / 1000);
  return 0;
}
function fail(status: number, code: string, retry = 0) {
  return Response.json(
    { success: false, code },
    { status, headers: retry ? { "Retry-After": String(retry) } : {} },
  );
}
export async function POST(req: Request) {
  if (
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return fail(415, "format");
  if (Number(req.headers.get("content-length")) > limit)
    return fail(413, "size");
  const reader = req.body?.getReader();
  if (!reader) return fail(400, "invalid");
  let input;
  try {
    let raw = "",
      bytes = 0;
    const decoder = new TextDecoder("utf-8", { fatal: true });
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return fail(413, "size");
      }
      raw += decoder.decode(value, { stream: true });
    }
    input = JSON.parse(raw + decoder.decode());
  } catch {
    return fail(400, "invalid");
  }
  const error = validateContact(input);
  if (error) return fail(400, error);
  const user = process.env.GMAIL_USER,
    pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return fail(503, "unavailable");
  const retry = throttle(req);
  if (retry) return fail(429, "limit", retry);
  const { name, email, message } = input;
  const transport = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 7000,
    greetingTimeout: 5000,
    socketTimeout: 12000,
  });
  try {
    const result = await transport.sendMail({
      from: user,
      to: recipient,
      replyTo: email.trim(),
      subject: "Portfolio — " + name.trim(),
      text: [name.trim(), email.trim(), "", message.trim()].join("\n"),
    });
    if (!result.accepted.includes(recipient)) return fail(502, "rejected");
    return Response.json({ success: true });
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    return code === "ETIMEDOUT" || code === "ESOCKET" || code === "ECONNECTION"
      ? fail(504, "unknown")
      : fail(502, "failed");
  }
}
