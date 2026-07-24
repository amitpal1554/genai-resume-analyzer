import React from 'react'

const GenerateButton = ({ onClick, disabled, busy }) => {
  return (
    <button className="generate-btn" onClick={onClick} disabled={disabled}>
      {busy ? 'Generating...' : '★  Generate My Interview Strategy'}
    </button>
  )
}

export default GenerateButton
