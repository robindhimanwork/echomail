import { FaTrash } from "react-icons/fa";
import RichTextEditor from "../components/RichTextEditor";
import { toPlainText } from "../utils/richText";

function TemplatesPage({
  newTemplateTitle,
  setNewTemplateTitle,
  newTemplateContent,
  setNewTemplateContent,
  saveTemplate,
  contentOptions,
  deleteTemplate,
}) {
  return (
    <div className="sectionCard">
      <h3>Saved Templates</h3>
      <label>
        Template Title
        <input
          value={newTemplateTitle}
          onChange={(event) => setNewTemplateTitle(event.target.value)}
          placeholder="Frontend Referral Template"
        />
      </label>
      <label>
        Template Content
        <RichTextEditor
          value={newTemplateContent}
          onChange={setNewTemplateContent}
          placeholder="Write template content..."
        />
      </label>
      <button type="button" onClick={saveTemplate}>
        Save Template
      </button>
      <div className="fileList">
        {contentOptions.length === 0 ? <p>No templates yet.</p> : null}
        {contentOptions.map((template) => (
          <div key={template.id || template.title} className="appliedItem">
            <strong>{template.title}</strong>
            <p>{toPlainText(template.body).slice(0, 140)}...</p>
            {template.id ? (
              <button type="button" className="iconBtn deleteIconBtn" onClick={() => deleteTemplate(template.id)}>
                <FaTrash />
              </button>
            ) : (
              <p className="fileHint">Default template</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TemplatesPage;
