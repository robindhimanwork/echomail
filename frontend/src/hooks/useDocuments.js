import { useState } from "react";
import { deleteDocumentById, fetchDocuments, uploadDocuments } from "../services/documents.service";

export function useDocuments(googleAuthId, setStatus) {
  const [savedDocuments, setSavedDocuments] = useState([]);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState([]);
  const [newDocuments, setNewDocuments] = useState([]);

  const loadDocuments = async () => {
    if (!googleAuthId) return;
    try {
      const data = await fetchDocuments(googleAuthId);
      setSavedDocuments(data.documents || []);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  const handleUploadDocuments = async () => {
    if (!newDocuments.length) return;
    try {
      await uploadDocuments(googleAuthId, newDocuments);
      setStatus({ type: "success", text: "Documents uploaded." });
      setNewDocuments([]);
      await loadDocuments();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  const handleDeleteDocument = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this document?");
    if (!confirmed) return;
    try {
      await deleteDocumentById(id, googleAuthId);
      await loadDocuments();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  return {
    savedDocuments,
    selectedDocumentIds,
    setSelectedDocumentIds,
    newDocuments,
    setNewDocuments,
    loadDocuments,
    handleUploadDocuments,
    handleDeleteDocument,
  };
}
