import { FaTrash } from "react-icons/fa";
import { formatDate } from "../utils/formatDate";

function ApplicationModal({ selectedApplication, onClose, onFollowUp, onDelete }) {
  if (!selectedApplication) return null;

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modalCard" onClick={(event) => event.stopPropagation()}>
        <h3>Application Details</h3>
        <p>
          <strong>Subject:</strong> {selectedApplication.subject}
        </p>
        <p>
          <strong>Recipients:</strong>{" "}
          {Array.isArray(selectedApplication.recipients)
            ? selectedApplication.recipients.join(", ")
            : selectedApplication.recipients}
        </p>
        <p>
          <strong>Sent:</strong> {formatDate(selectedApplication.sentAt)}
        </p>
        <p>
          <strong>Last Follow-up:</strong> {selectedApplication.lastFollowUpAt ? formatDate(selectedApplication.lastFollowUpAt) : "Not sent yet"}
        </p>
        <p>
          <strong>Message ID:</strong> {selectedApplication.messageId || "N/A"}
        </p>
        <p>
          <strong>Attachments:</strong>{" "}
          {selectedApplication.attachments?.length
            ? selectedApplication.attachments.map((file) => file.filename).join(", ")
            : "None"}
        </p>
        <label>
          <strong>Email Content:</strong>
          <div className="richContentPreview" dangerouslySetInnerHTML={{ __html: selectedApplication.content || "" }} />
        </label>
        <div className="appliedActions">
          <button type="button" onClick={() => onFollowUp(selectedApplication.id)}>
            Send Follow-up
          </button>
          <button type="button" className="iconBtn deleteIconBtn" onClick={() => onDelete(selectedApplication.id)}>
            <FaTrash />
          </button>
          <button type="button" className="tab" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ApplicationModal;
