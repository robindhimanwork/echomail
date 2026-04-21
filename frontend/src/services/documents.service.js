import { apiRequest } from "./apiClient";

export function fetchDocuments(googleAuthId) {
  return apiRequest(`/documents?googleAuthId=${encodeURIComponent(googleAuthId)}`);
}

export function uploadDocuments(googleAuthId, files) {
  const payload = new FormData();
  payload.append("googleAuthId", googleAuthId);
  files.forEach((file) => payload.append("documents", file));
  return apiRequest("/documents", {
    method: "POST",
    body: payload,
  });
}

export function deleteDocumentById(id, googleAuthId) {
  return apiRequest(`/documents/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ googleAuthId }),
  });
}
