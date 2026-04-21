import { useState } from "react";
import { deleteApplicationById, fetchApplications, sendFollowUp } from "../services/applications.service";

export function useApplications(googleAuthId, setStatus) {
  const [appliedList, setAppliedList] = useState([]);
  const [isLoadingApplied, setIsLoadingApplied] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  const loadApplied = async (showLoading = true) => {
    if (!googleAuthId) return;
    if (showLoading) setIsLoadingApplied(true);
    try {
      const data = await fetchApplications(googleAuthId);
      setAppliedList(data.applications || []);
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      if (showLoading) setIsLoadingApplied(false);
    }
  };

  const handleFollowUp = async (applicationId) => {
    try {
      await sendFollowUp(applicationId, googleAuthId);
      setStatus({ type: "success", text: "Follow-up email sent." });
      await loadApplied();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    const confirmed = window.confirm("Are you sure you want to delete this application?");
    if (!confirmed) return;
    try {
      await deleteApplicationById(applicationId, googleAuthId);
      setStatus({ type: "success", text: "Application deleted." });
      setSelectedApplication(null);
      await loadApplied();
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    }
  };

  return {
    appliedList,
    isLoadingApplied,
    selectedApplication,
    setSelectedApplication,
    loadApplied,
    handleFollowUp,
    handleDeleteApplication,
  };
}
