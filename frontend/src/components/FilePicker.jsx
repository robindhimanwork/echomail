function FilePicker({ label, accept, onFiles, multiple = true }) {
  return (
    <label className="filePickerBtn">
      {label}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => onFiles(Array.from(event.target.files || []))}
      />
    </label>
  );
}

export default FilePicker;
