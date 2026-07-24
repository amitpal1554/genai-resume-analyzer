import React from 'react'

const ResumeUploader = ({ fileName, onFileChange }) => {
  return (
    <div className="resume-uploader">
      <p className="uploader-label">Upload Resume <span className="best">BEST RESULTS</span></p>

      <label className="upload-box" htmlFor="resume">
        <div className="upload-icon" aria-hidden>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3v10" stroke="#ff6ea6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 7l4-4 4 4" stroke="#ff6ea6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="3" y="13" width="18" height="6" rx="2" stroke="#90b1c8" strokeWidth="1"/>
          </svg>
        </div>
        <div className="upload-text">Click to upload or drag & drop</div>
        <div className="upload-sub">PDF or DOCX (Max 5MB)</div>
      </label>
      <input hidden type="file" name="resume" id="resume" accept=".pdf,.doc,.docx" onChange={onFileChange} />

      <div className="file-name">{fileName || 'No file selected'}</div>
    </div>
  )
}

export default ResumeUploader
