import { useState } from "react";
import { createTemplate, deleteTemplateById, fetchTemplates } from "../services/templates.service";
import { DEFAULT_CONTENT_OPTIONS } from "../constants/defaultTemplates";

export function useTemplates(googleAuthId, setStatus) {
  const [contentOptions, setContentOptions] = useState(DEFAULT_CONTENT_OPTIONS);
  const [selectedContentTemplate, setSelectedContentTemplate] = useState(DEFAULT_CONTENT_OPTIONS[0].title);
  const [newTemplateTitle, setNewTemplateTitle] = useState("");
  const [newTemplateContent, setNewTemplateContent] = useState("");

  const loadTemplates = async () => {
    if (!googleAuthId) return;
    try {
      const data = await fetchTemplates(googleAuthId);
      const dbTemplates = (data.templates || []).map((tpl) => ({
        id: tpl.id,
        title: tpl.title,
        body: tpl.content,
      }));
      const combined = [...DEFAULT_CONTENT_OPTIONS, ...dbTemplates];
      setContentOptions(combined);
      if (!combined.some((t) => t.title === selectedContentTemplate)) {
        setSelectedContentTemplate(combined[0]?.title || "");
      }
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  const handleSaveTemplate = async () => {
    if (!newTemplateTitle.trim() || !newTemplateContent.trim()) return;
    try {
      await createTemplate(googleAuthId, newTemplateTitle.trim(), newTemplateContent);
      setNewTemplateTitle("");
      setNewTemplateContent("");
      setStatus({ type: "success", text: "Template saved." });
      await loadTemplates();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  const handleDeleteTemplate = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this template?");
    if (!confirmed) return;
    try {
      await deleteTemplateById(id, googleAuthId);
      await loadTemplates();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  return {
    contentOptions,
    selectedContentTemplate,
    setSelectedContentTemplate,
    newTemplateTitle,
    setNewTemplateTitle,
    newTemplateContent,
    setNewTemplateContent,
    loadTemplates,
    handleSaveTemplate,
    handleDeleteTemplate,
  };
}
