import { useEffect, useRef } from "react";
import { FaBold, FaItalic, FaLink, FaListOl, FaListUl, FaUnderline } from "react-icons/fa";

function ToolbarButton({ title, command, value, icon, onAction }) {
  return (
    <button
      type="button"
      className="toolbarBtn"
      onClick={() => {
        document.execCommand(command, false, value);
        onAction();
      }}
      title={title}
    >
      {icon}
    </button>
  );
}

function RichTextEditor({ value, onChange, placeholder = "Write email content..." }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (!editorRef.current) return;
    const currentHtml = editorRef.current.innerHTML;
    if (value !== currentHtml) {
      editorRef.current.innerHTML = value || "<p><br></p>";
    }
  }, [value]);

  const handleInput = () => {
    const html = editorRef.current?.innerHTML || "";
    onChange(html);
  };

  const insertLink = () => {
    const url = window.prompt("Enter link URL");
    if (!url) return;
    document.execCommand("createLink", false, url);
    handleInput();
  };

  return (
    <div className="richEditorWrap">
      <div className="richToolbar">
        <ToolbarButton title="Bold" command="bold" icon={<FaBold />} onAction={handleInput} />
        <ToolbarButton title="Italic" command="italic" icon={<FaItalic />} onAction={handleInput} />
        <ToolbarButton title="Underline" command="underline" icon={<FaUnderline />} onAction={handleInput} />
        <ToolbarButton title="Numbered list" command="insertOrderedList" icon={<FaListOl />} onAction={handleInput} />
        <ToolbarButton title="Bulleted list" command="insertUnorderedList" icon={<FaListUl />} onAction={handleInput} />
        <button type="button" className="toolbarBtn" onClick={insertLink} title="Link">
          <FaLink />
        </button>
        <button
          type="button"
          className="toolbarBtn clearToolbarBtn"
          onClick={() => {
            document.execCommand("removeFormat");
            handleInput();
          }}
          title="Clear formatting"
        >
          Clear
        </button>
      </div>
      <div
        ref={editorRef}
        className="richEditor"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={handleInput}
      />
    </div>
  );
}

export default RichTextEditor;
