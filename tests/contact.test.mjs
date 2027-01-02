// Node 24. All SMTP connections target a temporary loopback receiver.
import { test } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { registerHooks } from "node:module";
import nodemailer from "nodemailer";
registerHooks({
  resolve(specifier, ctx, next) {
    if (specifier === "@/lib/contact")
      return {
        shortCircuit: true,
        url: new URL("../lib/contact.ts", import.meta.url).href,
      };
    return next(specifier, ctx);
  },
});
const { POST } = await import("../app/api/contact/route.ts");
const data = {
  name: "Portfolio Test",
  email: "visitor@example.org",
  message: "Test <b>text only</b>",
};
function send(payload = data, type = "application/json") {
  return POST(
    new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "Content-Type": type },
      body: JSON.stringify(payload),
    }),
  );
}
test("guards input before any SMTP call", async () => {
  assert.equal((await send(null)).status, 400);
  for (const input of [
    { name: "\r\nBcc: other" },
    { email: "a@b.co,b@c.co" },
    { email: "\na@b.co" },
    { message: " " },
    { message: 100 },
    { website: "spam" },
    { message: "a".repeat(3001) },
  ])
    assert.equal((await send({ ...data, ...input })).status, 400);
  assert.equal((await send(data, "text/plain")).status, 415);
  assert.equal((await send({ message: "a".repeat(17000) })).status, 413);
});
test("single delivery, fixed recipient, SMTP rejection and rate limit", async (t) => {
  const messages = [],
    recipients = [];
  let reject = false;
  const server = net.createServer((socket) => {
    socket.write("220 test.local ESMTP\r\n");
    let buffer = "",
      body = null;
    socket.on("data", (chunk) => {
      buffer += chunk;
      while (buffer.includes("\r\n")) {
        const i = buffer.indexOf("\r\n"),
          line = buffer.slice(0, i);
        buffer = buffer.slice(i + 2);
        if (body !== null) {
          if (line !== ".") {
            body += line + "\n";
            continue;
          }
          messages.push(body);
          body = null;
        } else if (line === "DATA") {
          body = "";
          socket.write("354 Send\r\n");
          continue;
        } else if (line.startsWith("RCPT TO:")) {
          if (reject) {
            socket.write("550 unavailable\r\n");
            continue;
          }
          recipients.push(line);
        } else if (line === "QUIT") {
          socket.end("221 Bye\r\n");
          return;
        }
        socket.write("250 OK\r\n");
      }
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const create = nodemailer.createTransport.bind(nodemailer);
  t.mock.method(nodemailer, "createTransport", () =>
    create({
      host: "127.0.0.1",
      port: server.address().port,
      secure: false,
      ignoreTLS: true,
    }),
  );
  delete process.env.GMAIL_USER;
  assert.equal((await send()).status, 503);
  process.env.GMAIL_USER = "local@example.org";
  process.env.GMAIL_APP_PASSWORD = "test-only";
  process.env.VERCEL = "";
  const response = await send({ ...data, to: "ignored@example.org" });
  assert.deepEqual(await response.json(), { success: true });
  assert.deepEqual(recipients, ["RCPT TO:<djamarisfakhri@gmail.com>"]);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /Reply-To: visitor@example.org/i);
  assert.match(messages[0], /Content-Type: text\/plain/i);
  reject = true;
  for (let i = 1; i < 25; i++) assert.equal((await send()).status, 502);
  const limited = await send();
  assert.equal(limited.status, 429);
  assert.ok(+limited.headers.get("retry-after") > 0);
  assert.equal(messages.length, 1);
});
