import { API_BASE, apiRequest } from "./apiClient";

export function startGoogleAuth() {
  window.location.assign(`${API_BASE}/auth/google/start?t=${Date.now()}`);
}

export function logout(googleAuthId) {
  return apiRequest("/auth/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleAuthId }),
  });
}
