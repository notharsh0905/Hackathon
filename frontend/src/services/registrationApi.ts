import type {
  ApiErrorDetail,
  RegistrationPayload,
  RegistrationSuccessResponse,
} from "@/types/registration";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "";
const DEV_MOCK_STORAGE_KEY = "sustainovate_2027_dev_mock_registrations";

export class RegistrationApiError extends Error {
  fieldErrors?: Partial<Record<keyof RegistrationPayload, string>>;
  statusCode: number;

  constructor(
    message: string,
    statusCode = 400,
    fieldErrors?: Partial<Record<keyof RegistrationPayload, string>>
  ) {
    super(message);
    this.name = "RegistrationApiError";
    this.statusCode = statusCode;
    this.fieldErrors = fieldErrors;
  }
}

export function isDevMockMode(): boolean {
  return process.env.NODE_ENV !== "production" && !API_BASE_URL;
}

export function isBackendMissingInProd(): boolean {
  return process.env.NODE_ENV === "production" && !API_BASE_URL;
}

/**
 * Submits a registration to POST /api/registrations per docs/API.md when NEXT_PUBLIC_API_BASE_URL is set.
 * Falls back to an explicitly labelled dev-only mock adapter when no backend URL is configured.
 */
export async function submitRegistration(
  payload: RegistrationPayload
): Promise<RegistrationSuccessResponse> {
  if (!API_BASE_URL) {
    if (process.env.NODE_ENV === "production") {
      throw new RegistrationApiError(
        "Registration backend is not configured (missing NEXT_PUBLIC_API_BASE_URL). Registrations cannot be persisted right now.",
        503
      );
    }
    return submitWithDevMockAdapter(payload);
  }

  const normalizedBase = API_BASE_URL.replace(/\/$/, "");
  const endpoint = normalizedBase.endsWith("/api")
    ? `${normalizedBase}/registrations`
    : `${normalizedBase}/api/registrations`;

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 45000);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new RegistrationApiError(
        "The server is taking longer than expected to respond (it may be waking up). Your registration may still have been received—please wait a moment before trying again to avoid duplicate submissions.",
        408
      );
    }
    throw new RegistrationApiError(
      "Unable to reach the registration server. Please check your connection and try again.",
      503
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
  }

  const body = await response.json().catch(() => null);

  if (!response.ok || body?.success === false) {
    const fieldErrors: Partial<Record<keyof RegistrationPayload, string>> = {};
    const details: ApiErrorDetail[] | undefined = body?.error?.details;
    if (Array.isArray(details)) {
      for (const item of details) {
        if (item.field && item.issue) {
          fieldErrors[item.field as keyof RegistrationPayload] = item.issue;
        }
      }
    }

    throw new RegistrationApiError(
      body?.error?.message ||
        body?.message ||
        "Registration could not be completed. Please try again.",
      response.status,
      Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined
    );
  }

  return {
    status: "success",
    registrationId: body?.data?.id || "CONFIRMED",
    message: body?.message || "Registration received successfully.",
    mode: "live",
  };
}

async function submitWithDevMockAdapter(
  payload: RegistrationPayload
): Promise<RegistrationSuccessResponse> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const normalizedEmail = payload.email.trim().toLowerCase();
  const normalizedRoll = payload.roll_number.trim().toUpperCase();

  if (typeof window !== "undefined") {
    const existingRaw = window.sessionStorage.getItem(DEV_MOCK_STORAGE_KEY);
    const existing: Array<{ email: string; roll_number: string }> = existingRaw
      ? JSON.parse(existingRaw)
      : [];

    const isDuplicate = existing.some(
      (entry) =>
        entry.email === normalizedEmail || entry.roll_number === normalizedRoll
    );

    if (isDuplicate) {
      throw new RegistrationApiError(
        "A registration with this email or roll number already exists.",
        409
      );
    }

    existing.push({ email: normalizedEmail, roll_number: normalizedRoll });
    window.sessionStorage.setItem(
      DEV_MOCK_STORAGE_KEY,
      JSON.stringify(existing)
    );
  }

  return {
    status: "success",
    registrationId: `DEV-MOCK-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    message:
      "Development-only mock submission succeeded. Set NEXT_PUBLIC_API_BASE_URL for live backend persistence.",
    mode: "dev-mock",
  };
}
