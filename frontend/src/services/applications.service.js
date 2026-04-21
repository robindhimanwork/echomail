import { apiRequest } from "./apiClient";

export function fetchApplications(googleAuthId) {
  return apiRequest(`/applications?googleAuthId=${encodeURIComponent(googleAuthId)}`);
}

export function sendFollowUp(applicationId, googleAuthId) {
  return apiRequest(`/applications/${applicationId}/follow-up`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleAuthId }),
  });
}

export function deleteApplicationById(applicationId, googleAuthId) {
  return apiRequest(`/applications/${applicationId}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleAuthId }),
  });
}
