const mailbox = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

function json(payload, status = 200) {
  return Response.json(payload, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function sendContact(request, env, url) {
  if (request.method !== "POST") {
    return json({ error: "Use POST to send a message." }, 405);
  }

  if (request.headers.get("Origin") !== url.origin) {
    return json({ error: "Submit from the portfolio." }, 403);
  }

  const raw = await request.text();
  if (raw.length > 12000) {
    return json({ error: "Your message is too long." }, 413);
  }

  let fields;
  try {
    fields = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid form submission." }, 400);
  }

  if (!fields || typeof fields !== "object" || fields.website) {
    return json({ error: "We couldn’t validate the submission." }, 400);
  }

  const { name, email, subject, message } = Object.fromEntries(
    ["name", "email", "subject", "message"].map((key) => [
      key,
      typeof fields[key] === "string" ? fields[key].trim() : "",
    ]),
  );

  if (
    !name || name.length > 100 ||
    email.length > 254 || !mailbox.test(email) ||
    !subject || subject.length > 160 || /[\r\n]/.test(subject) ||
    !message || message.length > 5000
  ) {
    return json({ error: "Check all four fields and try again." }, 400);
  }

  const { APPS_SCRIPT_URL: endpoint, CONTACT_SHARED_SECRET: secret } = env;

  if (!secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint ?? "")) {
    return json({ error: "Email delivery is being set up. Please use the email address above." }, 503);
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, name, email, subject, message }),
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });

    if (response.ok && (await response.json()).success === true) {
      return json({ success: true });
    }

    console.error("Apps Script rejected contact submission", response.status);
  } catch (error) {
    console.error("Apps Script request failed", error.name);
  }

  return json({
    error: "Your message couldn’t be sent. Please try again or use the email address above.",
  }, 502);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      return sendContact(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },
};
