export const API_BASE_URL = (process.env.REACT_APP_API_URL || "http://localhost:5163").replace(/\/+$/, "");

const AUTH_STORAGE_KEY = "smartHeartCare.auth";

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function storeAuth(auth) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getAuthToken() {
  return getStoredAuth()?.token || "";
}

export function apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function getErrorMessage(payload, fallback) {
  if (!payload || typeof payload !== "object") return fallback;
  if (payload.message) return payload.message;
  if (Array.isArray(payload.errors) && payload.errors.length > 0) return payload.errors.join(" ");
  if (payload.errors && typeof payload.errors === "object") {
    const messages = Object.values(payload.errors)
      .flatMap(value => Array.isArray(value) ? value : [value])
      .filter(Boolean);

    if (messages.length > 0) return messages.join(" ");
  }
  if (payload.title) return payload.title;
  if (payload.error) return payload.error;
  return fallback;
}

export async function apiFetch(path, options = {}) {
  const { body, headers = {}, skipAuth = false, ...rest } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const token = getAuthToken();

  const response = await fetch(apiUrl(path), {
    ...rest,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body == null || isFormData ? body : JSON.stringify(body),
  });

  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";
  let payload = null;

  if (text) {
    if (contentType.includes("application/json")) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    } else {
      payload = { message: text };
    }
  }

  if (!response.ok) {
    const fallbackMessage = response.status === 429
      ? "Too many attempts. Please wait a minute and try again."
      : `Request failed with HTTP ${response.status}`;
    const message = getErrorMessage(payload, fallbackMessage);
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  if (payload && typeof payload === "object" && "success" in payload) {
    if (payload.success === false) {
      throw new Error(getErrorMessage(payload, "Request failed."));
    }
    return "data" in payload ? payload.data : payload;
  }

  return payload;
}
