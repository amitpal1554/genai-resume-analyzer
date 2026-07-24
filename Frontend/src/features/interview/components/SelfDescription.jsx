import React from 'react'

const SelfDescription = ({ value, onChange }) => {
  return (
    <div className="input-group">
      <label htmlFor="selfDescription">Quick Self-Description</label>
      <textarea
        id="selfDescription"
        name="selfDescription"
        value={value}
        onChange={onChange}
        placeholder="Briefly describe your experience, key skills, and years of experience"
      />
    </div>
  )
}

export default SelfDescription
