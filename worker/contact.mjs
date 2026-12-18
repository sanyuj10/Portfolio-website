const EMAIL_PATTERN =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

function json(payload, status = 200, headers = {}) {
  return Response.json(payload, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

async function sendContact(request, env, siteUrl) {
  if (request.method !== "POST") {
    return json({ error: "Use POST to send a message." }, 405, {
      Allow: "POST",
    });
  }

  if (request.headers.get("Origin") !== siteUrl.origin) {
    return json({ error: "Submit the form from the portfolio page." }, 403);
  }

  const contentType = request.headers.get("Content-Type") ?? "";
  if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
    return json({ error: "Invalid submission format." }, 415);
  }

  if (Number(request.headers.get("Content-Length")) > 12000) {
    return json({ error: "Your message is too long." }, 413);
  }

  const body = await request.text();
  if (new TextEncoder().encode(body).length > 12000) {
    return json({ error: "Your message is too long." }, 413);
  }

  let fields;
  try {
    fields = JSON.parse(body);
  } catch {
    return json({ error: "Invalid form submission." }, 400);
  }

  if (!fields || typeof fields !== "object" || Array.isArray(fields) || fields.website) {
    return json({ error: "We couldn’t validate the submission." }, 400);
  }

  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const subject = typeof fields.subject === "string" ? fields.subject.trim() : "";
  const message = typeof fields.message === "string" ? fields.message.trim() : "";

  if (
    !name || name.length > 100 ||
    email.length > 254 || !EMAIL_PATTERN.test(email) ||
    !subject || subject.length > 160 || /[\r\n]/.test(subject) ||
    !message || message.length > 5000
  ) {
    return json({ error: "Check all four fields and try again." }, 400);
  }

  const endpoint = (env.APPS_SCRIPT_URL ?? "").trim().replace(/\/+$/, "");
  const secret = (env.CONTACT_SHARED_SECRET ?? "").trim();

  const missing = [];
  if (!endpoint) missing.push("APPS_SCRIPT_URL");
  if (!secret) missing.push("CONTACT_SHARED_SECRET");

  if (missing.length > 0) {
    console.error("[contact] Missing Worker settings:", missing.join(", "));
    return json({
      error: "The contact form is temporarily unavailable. Please use the email address above.",
    }, 503);
  }

  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    console.error("[contact] APPS_SCRIPT_URL must be the Apps Script Web app URL ending in /exec.");
    return json({
      error: "The contact form is temporarily unavailable. Please use the email address above.",
    }, 503);
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, name, email, subject, message }),
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.error("[contact] Apps Script HTTP status:", response.status);
    } else if (!(response.headers.get("Content-Type") ?? "").includes("application/json")) {
      console.error("[contact] Apps Script returned a page instead of JSON. Check web app access.");
    } else {
      const result = await response.json();

      if (result.success === true) {
        return json({ success: true });
      }

      console.error("[contact] Apps Script rejected the submission. Check Script Properties and Executions.");
    }
  } catch (error) {
    console.error("[contact] Apps Script request failed:", error.name);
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
