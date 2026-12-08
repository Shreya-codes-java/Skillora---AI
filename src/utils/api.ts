export class ApiRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export async function postJson<T>(
  url: string,
  payload: unknown,
  fallbackError: string
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 50000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const rawText = await response.text();
    const isJsonContent = contentType.toLowerCase().includes("application/json");
    const looksLikeHtml = /^\s*</.test(rawText);

    let parsed: Record<string, unknown> | null = null;
    if (rawText && (isJsonContent || !looksLikeHtml)) {
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const serverError =
        parsed && typeof parsed.error === "string" && parsed.error.trim()
          ? parsed.error.trim()
          : null;
      const serverCode =
        parsed && typeof parsed.code === "string" ? parsed.code : undefined;

      if (serverError) {
        throw new ApiRequestError(serverError, response.status, serverCode);
      }

      if (looksLikeHtml || !isJsonContent) {
        throw new ApiRequestError(
          `The server returned an unexpected response (HTTP ${response.status}). Please try again.`,
          response.status,
          "PROXY_HTML_ERROR"
        );
      }

      throw new ApiRequestError(fallbackError, response.status, serverCode);
    }

    if (!parsed || looksLikeHtml) {
      throw new ApiRequestError(
        "The AI service returned an unavailable proxy page instead of JSON. Please retry or use Local Demonstration Mode.",
        503,
        "GEMINI_UNAVAILABLE"
      );
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiRequestError(
        "The AI request timed out while waiting for a response. Please try again.",
        504,
        "GEMINI_UNAVAILABLE"
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
