import { useState } from "react";
import { DEFAULT_SUBJECT_OPTIONS } from "../constants/subjects";
import { DEFAULT_CONTENT_OPTIONS } from "../constants/defaultTemplates";
import { sendApplicationEmail } from "../services/email.service";
import { toHtmlContent, toPlainText } from "../utils/richText";

export function useEmailComposer({ googleAuthId, loadApplied, setStatus }) {
  const [subjectOptions, setSubjectOptions] = useState(DEFAULT_SUBJECT_OPTIONS);
  const [customSubject, setCustomSubject] = useState("");
  const [form, setForm] = useState({
    recipients: "",
    subject: DEFAULT_SUBJECT_OPTIONS[0],
    content: toHtmlContent(DEFAULT_CONTENT_OPTIONS[0].body),
  });
  const [attachments, setAttachments] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (!trimmed) return;
    if (!subjectOptions.includes(trimmed)) setSubjectOptions((prev) => [...prev, trimmed]);
    setForm((prev) => ({ ...prev, subject: trimmed }));
    setCustomSubject("");
  };

  const handleSubmit = async ({ selectedDocumentIds }) => {
    if (!toPlainText(form.content)) {
      setStatus({ type: "error", text: "Please add email content before sending." });
      return;
    }
    setIsSending(true);
    setStatus({ type: "", text: "" });
    try {
      const data = await sendApplicationEmail({
        form,
        googleAuthId,
        attachments,
        selectedDocumentIds,
      });
      setStatus({ type: "success", text: `Sent successfully. Message ID: ${data.messageId}` });
      await loadApplied();
      setForm((prev) => ({ ...prev, recipients: "", content: "<p><br></p>" }));
      setAttachments([]);
    } catch (error) {
      if (String(error.message).includes("Google login expired")) {
        window.localStorage.removeItem("googleAuthId");
        window.localStorage.removeItem("googleEmail");
      }
      setStatus({ type: "error", text: error.message });
    } finally {
      setIsSending(false);
    }
  };

  return {
    subjectOptions,
    customSubject,
    setCustomSubject,
    form,
    setForm,
    attachments,
    setAttachments,
    isSending,
    handleChange,
    addCustomSubject,
    handleSubmit,
  };
}
