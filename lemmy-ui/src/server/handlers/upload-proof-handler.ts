import type { Request, Response } from "express";

/**
 * Unauthenticated upload proxy for registration proof files.
 *
 * The browser posts the file as multipart/form-data to this lemmy-ui endpoint.
 * This handler authenticates against the Lemmy backend using a service-account
 * (LEMMY_UI_UPLOAD_PROXY_USER / LEMMY_UI_UPLOAD_PROXY_PASS env vars), then
 * forwards the raw multipart body to pictrs and returns the resulting URL.
 *
 * This allows unauthenticated users (signup page) to attach proof documents
 * without requiring backend changes.
 */

// Cache the service-account JWT so we only log in once per process lifetime.
// We re-authenticate lazily if the token is rejected (401).
let cachedJwt: string | undefined;

function getLemmyInternalBase(): string {
  return `http://${process.env["LEMMY_UI_LEMMY_INTERNAL_HOST"] ?? "0.0.0.0:8536"}`;
}

async function fetchServiceJwt(): Promise<string> {
  const username =
    process.env["LEMMY_UI_UPLOAD_PROXY_USER"] ?? "lemmy";
  const password =
    process.env["LEMMY_UI_UPLOAD_PROXY_PASS"] ?? "lemmylemmy";

  const base = getLemmyInternalBase();
  const res = await fetch(`${base}/api/v3/user/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username_or_email: username, password }),
  });

  if (!res.ok) {
    throw new Error(
      `Service account login failed: ${res.status} ${await res.text()}`,
    );
  }

  const json = (await res.json()) as { jwt?: string };
  if (!json.jwt) {
    throw new Error("Service account login returned no JWT");
  }
  return json.jwt;
}

async function getJwt(forceRefresh = false): Promise<string> {
  if (!cachedJwt || forceRefresh) {
    cachedJwt = await fetchServiceJwt();
  }
  return cachedJwt;
}

export default async function uploadProofHandler(
  req: Request,
  res: Response,
): Promise<void> {
  // req.body is a Buffer (raw multipart body) thanks to the express.raw() middleware
  // applied specifically for this route in index.tsx.
  const body = req.body as Buffer;
  const contentType = req.headers["content-type"];

  if (!body || !contentType?.startsWith("multipart/form-data")) {
    res.status(400).json({ error: "Expected multipart/form-data body" });
    return;
  }

  const base = getLemmyInternalBase();
  const pictrsUrl = `${base}/pictrs/image`;

  const doUpload = async (jwt: string) => {
    return fetch(pictrsUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": contentType,
      },
      body: body,
    });
  };

  try {
    let jwt = await getJwt();
    let pictrsRes = await doUpload(jwt);

    // If pictrs returns 401 the cached JWT may have expired — refresh once.
    if (pictrsRes.status === 401) {
      jwt = await getJwt(true);
      pictrsRes = await doUpload(jwt);
    }

    if (pictrsRes.status === 413) {
      res.status(413).json({ error: "upload_too_large" });
      return;
    }

    if (!pictrsRes.ok) {
      const text = await pictrsRes.text();
      res.status(pictrsRes.status).json({ error: text });
      return;
    }

    const json = (await pictrsRes.json()) as {
      msg: string;
      files?: { file: string; delete_token: string }[];
    };

    if (json.msg !== "ok" || !json.files?.length) {
      res.status(500).json({ error: "pictrs returned unexpected response", detail: json });
      return;
    }

    const { file: hash } = json.files[0];
    const url = `${pictrsUrl}/${hash}`;

    res.json({ url });
  } catch (err: any) {
    console.error("[upload-proof] error:", err);
    res.status(500).json({ error: err?.message ?? "upload failed" });
  }
}
