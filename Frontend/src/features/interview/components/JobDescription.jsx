import React from 'react'

const JobDescription = ({ value, onChange }) => {
  return (
    <div className="left panel job-panel">
      <div className="panel-header">
        <div className="title">Target Job Description</div>
        <div className="badge">REQUIRED</div>
      </div>

      <textarea
        id="jobDescription"
        name="jobDescription"
        value={value}
        onChange={onChange}
        placeholder="Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'"
        maxLength={5000}
      />
      <div className="char-count">{(value || '').length}/5000 chars</div>
    </div>
  )
}

export default JobDescription
