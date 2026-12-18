import { ChevronRight, FileText } from 'lucide-react';
import ResumeUploader from './ResumeUploader.jsx';
import SelfDescription from './SelfDescription.jsx';

export default function ProfilePanel({
  resumeFile,
  onFileChange,
  uploadError,
  onUploadError,
  uploadButtonRef,
  selfValue,
  onSelfChange,
  disabled,
}) {
  return (
    <section className="analysis-panel" aria-labelledby="resume-heading">
      <div className="analysis-panel__intro">
        <span className="analysis-panel__icon"><FileText size={19} aria-hidden="true" /></span>
        <div>
          <h2 className="analysis-panel__heading" id="resume-heading">Your resume</h2>
          <p>Upload the PDF you plan to submit.</p>
        </div>
      </div>
      <ResumeUploader
        file={resumeFile}
        onFileChange={onFileChange}
        error={uploadError}
        onError={onUploadError}
        buttonRef={uploadButtonRef}
        disabled={disabled}
      />
      <details className="analysis-context">
        <summary><ChevronRight size={16} aria-hidden="true" /> Add context <span>(optional)</span></summary>
        <SelfDescription value={selfValue} onChange={onSelfChange} readOnly={disabled} />
      </details>
    </section>
  );
}
