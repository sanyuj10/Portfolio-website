const recipient = "sanyujrathod1764@gmail.com";
const mailbox = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:[.][a-z0-9-]+)+$/i;
const utf8Base64 = (value) =>
  btoa(Array.from(new TextEncoder().encode(value), byte => String.fromCharCode(byte)).join(""));

const json = (payload, status = 200) =>
  Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });

async function sendContact(request, env, url) {
  if (request.method !== "POST") return json({ error: "Use POST to send a message." }, 405);
  if (request.headers.get("Origin") !== url.origin) return json({ error: "Submit from the portfolio." }, 403);
  const body = await request.text();
  if (body.length > 12000) return json({ error: "Your message is too long." }, 413);

  let fields;
  try {
    fields = JSON.parse(body);
  } catch {
    return json({ error: "Invalid form submission." }, 400);
  }
  if (!fields || typeof fields !== "object" || fields.website) {
    return json({ error: "We couldn’t validate the submission." }, 400);
  }
  const { name, email, subject, message } = Object.fromEntries(
    ["name", "email", "subject", "message"].map(key =>
      [key, typeof fields[key] === "string" ? fields[key].trim() : ""]),
  );
  if (!name || name.length > 100 || email.length > 254 ||
      !mailbox.test(email) ||
      !subject || subject.length > 160 || /[\r\n]/.test(subject) ||
      !message || message.length > 5000) {
    return json({ error: "Check all four fields and try again." }, 400);
  }
  const {
    GMAIL_CLIENT_ID: clientId,
    GMAIL_CLIENT_SECRET: clientSecret,
    GMAIL_REFRESH_TOKEN: refreshToken,
    CONTACT_FROM_EMAIL: sender,
  } = env;
  if (!clientId || !clientSecret || !refreshToken || !sender || !mailbox.test(sender)) {
    return json({ error: "Email delivery is being set up. Please use the email address above." }, 503);
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
      signal: AbortSignal.timeout(10000),
    });
    const token = tokenResponse.ok ? await tokenResponse.json() : null;
    if (!token?.access_token) {
      console.error("Gmail authorization failed", tokenResponse.status);
    } else {
      const body = [
        "Name: " + name, "Email: " + email, "Subject: " + subject,
        "Submitted: " + new Date().toISOString(), "", message,
      ].join("\r\n");
      const mime = [
        "From: " + sender,
        "To: " + recipient,
        "Reply-To: " + email,
        "Subject: New message from your portfolio",
        "MIME-Version: 1.0",
        "Content-Type: text/plain; charset=UTF-8",
        "Content-Transfer-Encoding: base64",
        "",
        (utf8Base64(body).match(/.{1,76}/g) ?? []).join("\r\n"),
      ].join("\r\n");
      const raw = utf8Base64(mime).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
      const result = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: { Authorization: "Bearer " + token.access_token, "Content-Type": "application/json" },
        body: JSON.stringify({ raw }),
        signal: AbortSignal.timeout(10000),
      });
      const response = result.ok ? await result.json() : null;
      if (response?.id) return json({ success: true });
      console.error("Gmail send failed", result.status);
    }
  } catch (error) {
    console.error("Gmail request failed", error.name);
  }
  return json({ error: "Your message couldn’t be sent. Please try again or use the email address above." }, 502);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") return sendContact(request, env, url);
    return env.ASSETS.fetch(request);
  },
};
