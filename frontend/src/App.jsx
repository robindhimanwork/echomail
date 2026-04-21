import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import TopBar from "./components/TopBar";
import Tabs from "./components/Tabs";
import StatusBanner from "./components/StatusBanner";
import ApplicationModal from "./components/ApplicationModal";
import LoginPage from "./pages/LoginPage";
import ApplyPage from "./pages/ApplyPage";
import AppliedPage from "./pages/AppliedPage";
import DocumentsPage from "./pages/DocumentsPage";
import TemplatesPage from "./pages/TemplatesPage";
import { useAuthSession } from "./hooks/useAuthSession";
import { useApplications } from "./hooks/useApplications";
import { useDocuments } from "./hooks/useDocuments";
import { useTemplates } from "./hooks/useTemplates";
import { useEmailComposer } from "./hooks/useEmailComposer";

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [theme, setTheme] = useState(() => window.localStorage.getItem("theme") || "light");
  const [status, setStatus] = useState({ type: "", text: "" });
  const location = useLocation();
  const { googleAuthId, googleEmail, loginWithGoogle, logout } = useAuthSession();
  const applications = useApplications(googleAuthId, setStatus);
  const documents = useDocuments(googleAuthId, setStatus);
  const templates = useTemplates(googleAuthId, setStatus);
  const composer = useEmailComposer({
    googleAuthId,
    loadApplied: applications.loadApplied,
    setStatus,
  });

  useEffect(() => {
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!googleAuthId) return;
    if (location.pathname === "/applied") {
      applications.loadApplied();
      return;
    }
    if (location.pathname === "/documents") {
      documents.loadDocuments();
      return;
    }
    if (location.pathname === "/templates") {
      templates.loadTemplates();
      return;
    }
    if (location.pathname === "/" || location.pathname === "/apply") {
      documents.loadDocuments();
      templates.loadTemplates();
    }
  }, [googleAuthId, location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!googleAuthId) return <LoginPage onLogin={loginWithGoogle} status={status} />;

  return (
    <main className={`page ${theme === "dark" ? "themeDark" : "themeLight"}`}>
      <div className="card">
        <TopBar
          googleEmail={googleEmail}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          onLogout={logout}
          theme={theme}
          setTheme={setTheme}
          mobileNavOpen={mobileNavOpen}
          setMobileNavOpen={setMobileNavOpen}
        />
        <Tabs
          mobileNavOpen={mobileNavOpen}
          onNavigate={() => {
            setMenuOpen(false);
            setMobileNavOpen(false);
          }}
        />

        <Routes>
          <Route path="/" element={<Navigate to="/apply" replace />} />
          <Route
            path="/apply"
            element={
              <ApplyPage
                form={composer.form}
                handleChange={composer.handleChange}
                subjectOptions={composer.subjectOptions}
                customSubject={composer.customSubject}
                setCustomSubject={composer.setCustomSubject}
                addCustomSubject={composer.addCustomSubject}
                contentOptions={templates.contentOptions}
                selectedContentTemplate={templates.selectedContentTemplate}
                setSelectedContentTemplate={templates.setSelectedContentTemplate}
                setForm={composer.setForm}
                savedDocuments={documents.savedDocuments}
                selectedDocumentIds={documents.selectedDocumentIds}
                setSelectedDocumentIds={documents.setSelectedDocumentIds}
                attachments={composer.attachments}
                setAttachments={composer.setAttachments}
                isSending={composer.isSending}
                onSubmit={composer.handleSubmit}
              />
            }
          />
          <Route
            path="/applied"
            element={
              <AppliedPage
                isLoadingApplied={applications.isLoadingApplied}
                appliedList={applications.appliedList}
                onView={applications.setSelectedApplication}
                onDelete={applications.handleDeleteApplication}
                onFollowUp={applications.handleFollowUp}
              />
            }
          />
          <Route
            path="/documents"
            element={
              <DocumentsPage
                newDocuments={documents.newDocuments}
                setNewDocuments={documents.setNewDocuments}
                uploadDocuments={documents.handleUploadDocuments}
                savedDocuments={documents.savedDocuments}
                deleteDocument={documents.handleDeleteDocument}
              />
            }
          />
          <Route
            path="/templates"
            element={
              <TemplatesPage
                newTemplateTitle={templates.newTemplateTitle}
                setNewTemplateTitle={templates.setNewTemplateTitle}
                newTemplateContent={templates.newTemplateContent}
                setNewTemplateContent={templates.setNewTemplateContent}
                saveTemplate={templates.handleSaveTemplate}
                contentOptions={templates.contentOptions}
                deleteTemplate={templates.handleDeleteTemplate}
              />
            }
          />
        </Routes>

        <StatusBanner status={status} />
      </div>
      <ApplicationModal
        selectedApplication={applications.selectedApplication}
        onClose={() => applications.setSelectedApplication(null)}
        onFollowUp={applications.handleFollowUp}
        onDelete={applications.handleDeleteApplication}
      />
    </main>
  );
}

export default App;
