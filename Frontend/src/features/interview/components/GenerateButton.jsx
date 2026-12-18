import { ArrowRight, LoaderCircle } from 'lucide-react';

export default function GenerateButton({ busy }) {
  return (
    <button type="submit" className="analysis-generate" disabled={busy}>
      {busy ? 'Analyzing resume…' : 'Generate analysis'}
      {busy ? <LoaderCircle size={18} className="analysis-spinner" aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
    </button>
  );
}
