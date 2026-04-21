import { apiRequest } from "./apiClient";

export function fetchTemplates(googleAuthId) {
  return apiRequest(`/templates?googleAuthId=${encodeURIComponent(googleAuthId)}`);
}

export function createTemplate(googleAuthId, title, content) {
  return apiRequest("/templates", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleAuthId, title, content }),
  });
}

export function deleteTemplateById(id, googleAuthId) {
  return apiRequest(`/templates/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleAuthId }),
  });
}
