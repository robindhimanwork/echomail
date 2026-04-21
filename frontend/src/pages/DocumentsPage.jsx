import { FaTrash } from "react-icons/fa";
import FilePicker from "../components/FilePicker";

function DocumentsPage({ newDocuments, setNewDocuments, uploadDocuments, savedDocuments, deleteDocument }) {
  return (
    <div className="sectionCard documentsSection">
      <div className="documentsHeader">
        <h3>Saved Documents</h3>
        <p className="fileHint">Upload and manage your reusable resume/cover-letter files.</p>
      </div>
      <div className="documentsActions">
        <FilePicker label="Choose Documents" accept=".pdf,.docx" onFiles={setNewDocuments} multiple />
        <button type="button" onClick={uploadDocuments} className="uploadBtn">
          Upload Documents
        </button>
      </div>
      {newDocuments.length ? <p className="fileHint">{newDocuments.length} file(s) ready to upload</p> : null}
      <div className="fileList">
        {savedDocuments.length === 0 ? <p>No documents saved yet.</p> : null}
        {savedDocuments.map((doc) => (
          <div key={doc.id} className="fileItem documentItem">
            <span className="docName">{doc.filename}</span>
            <button type="button" className="iconBtn deleteIconBtn docDeleteBtn" onClick={() => deleteDocument(doc.id)}>
              <FaTrash />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DocumentsPage;
