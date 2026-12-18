export default function SelfDescription({ value, onChange, readOnly }) {
  return (
    <div className="analysis-field">
      <label htmlFor="selfDescription">Relevant experience or skills</label>
      <textarea
        id="selfDescription"
        name="selfDescription"
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        rows={3}
        maxLength={6000}
        placeholder="For example, a recent project missing from your resume."
      />
    </div>
  );
}
