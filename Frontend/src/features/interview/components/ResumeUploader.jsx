import { useRef, useState } from 'react';
import { Check, Upload, X } from 'lucide-react';

const MAX_RESUME_BYTES = 3 * 1024 * 1024;

export default function ResumeUploader({ file, onFileChange, error, onError, buttonRef, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function selectFiles(files) {
    if (disabled || !files.length) return;

    const [nextFile] = files;
    if (files.length > 1) {
      onError('Choose one PDF resume at a time.');
    } else if (!/\.pdf$/i.test(nextFile.name)) {
      onError('Choose a PDF resume.');
    } else if (nextFile.size === 0) {
      onError('This PDF is empty. Choose another file.');
    } else if (nextFile.size >= MAX_RESUME_BYTES) {
      onError('Choose a PDF under 3 MB.');
    } else {
      onError('');
      onFileChange(nextFile);
    }
  }

  function removeFile() {
    onFileChange(null);
    onError('');
    buttonRef.current?.focus();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`analysis-upload${file ? ' analysis-upload--selected' : ''}${dragging && !disabled ? ' analysis-upload--dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-label={file ? 'Replace PDF' : 'Choose PDF'}
        aria-describedby={[file && 'resume-filename', 'resume-help', error && 'resume-error'].filter(Boolean).join(' ')}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFiles(event.dataTransfer.files);
        }}
      >
        <span className="analysis-upload__icon">{file ? <Check size={20} aria-hidden="true" /> : <Upload size={20} aria-hidden="true" />}</span>
        <span className="analysis-upload__filename" id={file ? 'resume-filename' : undefined}>
          {file ? file.name : 'Choose PDF'}
        </span>
        <span id="resume-help">{file ? 'Ready to analyze · Click to replace' : <>or drag and drop<small>PDF under 3 MB</small></>}</span>
      </button>
      <input
        ref={inputRef}
        id="resume"
        name="resume"
        type="file"
        accept=".pdf,application/pdf"
        hidden
        disabled={disabled}
        onChange={(event) => {
          selectFiles(event.currentTarget.files);
          event.currentTarget.value = '';
        }}
      />
      {file && (
        <button type="button" className="analysis-file-button--remove" onClick={removeFile} disabled={disabled}>
          <X size={15} aria-hidden="true" /> Remove resume
        </button>
      )}
      {error && <p id="resume-error" className="analysis-error" role="alert">{error}</p>}
    </>
  );
}
