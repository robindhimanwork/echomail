import { FaEye, FaTrash } from "react-icons/fa";
import { formatDate } from "../utils/formatDate";
import { toPlainText } from "../utils/richText";

function AppliedPage({ isLoadingApplied, appliedList, onView, onDelete, onFollowUp }) {
  return (
    <div className="appliedList">
      {isLoadingApplied ? <p>Loading...</p> : null}
      {!isLoadingApplied && appliedList.length === 0 ? <p>No applications sent in this session yet.</p> : null}
      {!isLoadingApplied
        ? appliedList.map((item) => (
            <div key={item.id} className="appliedItem">
              <strong>{item.subject}</strong>
              <p>{Array.isArray(item.recipients) ? item.recipients.join(", ") : item.recipients}</p>
              <p>{toPlainText(item.content || "").slice(0, 120)}...</p>
              <p>Sent: {formatDate(item.sentAt)}</p>
              {item.lastFollowUpAt ? <p>Last follow-up: {formatDate(item.lastFollowUpAt)}</p> : null}
              <div className="appliedActions">
                <button type="button" className="iconBtn" title="View Details" onClick={() => onView(item)}>
                  <FaEye />
                </button>
                <button type="button" className="iconBtn deleteIconBtn" title="Delete" onClick={() => onDelete(item.id)}>
                  <FaTrash />
                </button>
                <button type="button" onClick={() => onFollowUp(item.id)}>
                  Send Follow-up
                </button>
              </div>
            </div>
          ))
        : null}
    </div>
  );
}

export default AppliedPage;
