import FilePicker from "../components/FilePicker";
import RichTextEditor from "../components/RichTextEditor";
import { toHtmlContent } from "../utils/richText";

function ApplyPage({
  form,
  handleChange,
  subjectOptions,
  customSubject,
  setCustomSubject,
  addCustomSubject,
  contentOptions,
  selectedContentTemplate,
  setSelectedContentTemplate,
  setForm,
  savedDocuments,
  selectedDocumentIds,
  setSelectedDocumentIds,
  attachments,
  setAttachments,
  isSending,
  onSubmit,
}) {
  const submit = async (event) => {
    event.preventDefault();
    await onSubmit({ selectedDocumentIds });
  };

  return (
    <form onSubmit={submit} className="form">
      <div className="sectionCard">
        <h3>Job Details</h3>
        <label>
          Recipients (comma separated)
          <textarea
            name="recipients"
            value={form.recipients}
            onChange={handleChange}
            placeholder="a@example.com, b@example.com"
            required
          />
        </label>

        <label>
          Subject
          <select name="subject" value={form.subject} onChange={handleChange} required>
            {subjectOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="subjectRow">
          <input
            type="text"
            value={customSubject}
            placeholder="Type a new subject option"
            onChange={(event) => setCustomSubject(event.target.value)}
          />
          <button type="button" onClick={addCustomSubject}>
            Add Subject
          </button>
        </div>
      </div>

      <div className="sectionCard">
        <h3>Email Content</h3>
        <label>
          Email Content Template
          <select
            value={selectedContentTemplate}
            onChange={(event) => {
              const value = event.target.value;
              const selectedTemplate = contentOptions.find((option) => option.title === value);
              if (!selectedTemplate) return;
              setSelectedContentTemplate(value);
              setForm((prev) => ({ ...prev, content: toHtmlContent(selectedTemplate.body) }));
            }}
          >
            {contentOptions.map((option) => (
              <option key={option.id || option.title} value={option.title}>
                {option.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          Email Content
          <RichTextEditor
            value={form.content}
            onChange={(value) => handleChange({ target: { name: "content", value } })}
            placeholder="Write your application message with formatting..."
          />
        </label>
      </div>

      <div className="sectionCard">
        <h3>Attachments</h3>
        <p className="fileHint">Upload files (resume, cover letter, etc.)</p>
        <div className="attachRow">
          <FilePicker label="Choose Files" accept=".pdf,.doc,.docx" onFiles={setAttachments} multiple />
          <span className="fileHint">{attachments.length > 0 ? `${attachments.length} file(s) selected` : "No files selected"}</span>
        </div>
        {savedDocuments.length ? (
          <div className="fileList">
            {savedDocuments.map((doc) => (
              <label key={doc.id} className="docSelectItem">
                <input
                  type="checkbox"
                  checked={selectedDocumentIds.includes(doc.id)}
                  onChange={(event) => {
                    if (event.target.checked) {
                      setSelectedDocumentIds((prev) => [...prev, doc.id]);
                    } else {
                      setSelectedDocumentIds((prev) => prev.filter((id) => id !== doc.id));
                    }
                  }}
                />
                <span>{doc.filename}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="fileHint">No saved documents yet. Add from Documents tab.</p>
        )}
        {attachments.length > 0 ? (
          <div className="fileList">
            {attachments.map((file, index) => (
              <div key={`${file.name}-${index}`} className="fileItem">
                <span>{file.name}</span>
                <button
                  type="button"
                  className="removeBtn"
                  onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <button type="submit" className="primaryBtn" disabled={isSending}>
        {isSending ? "Sending..." : "Send Application"}
      </button>
    </form>
  );
}

export default ApplyPage;
