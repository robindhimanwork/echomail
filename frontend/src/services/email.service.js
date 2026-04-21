import { apiRequest } from "./apiClient";

export function sendApplicationEmail({ form, googleAuthId, attachments, selectedDocumentIds }) {
  const payload = new FormData();
  Object.entries(form).forEach(([key, value]) => payload.append(key, value));
  if (googleAuthId) payload.append("googleAuthId", googleAuthId);
  attachments.forEach((file) => payload.append("attachments", file));
  selectedDocumentIds.forEach((id) => payload.append("selectedDocumentIds", id));
  return apiRequest("/send-email", { method: "POST", body: payload });
}
