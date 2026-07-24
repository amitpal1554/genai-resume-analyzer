import React from 'react'
import ResumeUploader from './ResumeUploader'
import SelfDescription from './SelfDescription'

const ProfilePanel = ({ resumeName, onFileChange, selfValue, onSelfChange }) => {
  return (
    <div className="right panel profile-panel">
      <div className="panel-header">
        <div className="title">Your Profile</div>
        <div className="badge small">Best Results</div>
      </div>

      <div className="profile-box">
        <ResumeUploader fileName={resumeName} onFileChange={onFileChange} />

        <div className="or-sep"><span>OR</span></div>

        <SelfDescription value={selfValue} onChange={onSelfChange} />

        <div className="info-box">
          <div className="info-text">Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePanel
