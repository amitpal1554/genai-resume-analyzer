import { Target } from 'lucide-react';

const JOB_DESCRIPTION_LIMIT = 5000;

export default function JobDescription({ value, onChange, error, readOnly }) {
  return (
    <section className="analysis-panel" aria-labelledby="job-description-heading">
      <div className="analysis-panel__intro">
        <span className="analysis-panel__icon"><Target size={19} aria-hidden="true" /></span>
        <div>
          <h2 id="job-description-heading" className="analysis-panel__heading">
            <label htmlFor="jobDescription">Job description</label>
          </h2>
          <p id="job-description-help">Use the posting for your target role.</p>
        </div>
      </div>
      <div className="analysis-field analysis-field--job">
        <textarea
          id="jobDescription"
          name="jobDescription"
          value={value}
          onChange={onChange}
          placeholder="Paste the key responsibilities and requirements here."
          maxLength={JOB_DESCRIPTION_LIMIT}
          aria-describedby={error ? 'job-description-help job-description-count job-description-error' : 'job-description-help job-description-count'}
          aria-invalid={error ? true : undefined}
          readOnly={readOnly}
          required
        />
        <p className="analysis-counter" id="job-description-count">
          {value.length.toLocaleString()} / {JOB_DESCRIPTION_LIMIT.toLocaleString()} characters
        </p>
        {error && <p className="analysis-error" id="job-description-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
