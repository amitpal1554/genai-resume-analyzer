import { useEffect, useRef, useState } from 'react';
import { AudioLines, Camera, CameraOff, Mic, MicOff, Square, Timer, Volume2 } from 'lucide-react';

export function Countdown({ paused }) {
  const [left, setLeft] = useState(120);
  useEffect(() => {
    if (paused || !left) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, paused]);
  return <span className="mock-clock" role="timer" title="Suggested answer time">
    <Timer size={16} /> {left ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : 'Wrap up when ready'}
  </span>;
}

function CameraPreview() {
  const video = useRef(null);
  const [enabled, setEnabled] = useState(true);
  const [state, setState] = useState('Waiting for permission');
  useEffect(() => {
    if (!enabled) return;
    const element = video.current;
    let disposed = false;
    let stream;
    const release = () => {
      disposed = true;
      stream?.getTracks().forEach(track => track.stop());
      element.srcObject = null;
    };
    async function open() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 360 } }, audio: false,
        });
        if (disposed) return release();
        element.srcObject = stream;
        await element.play();
        if (!disposed) setState('');
      } catch {
        if (!disposed) {
          release();
          setState('Camera unavailable. Check permission or continue with voice.');
          setEnabled(false);
        }
      }
    }
    open();
    const hide = () => {
      release();
      setEnabled(false);
      setState('Camera off');
    };
    window.addEventListener('pagehide', hide);
    return () => {
      window.removeEventListener('pagehide', hide);
      release();
    };
  }, [enabled]);
  return <div className="studio-preview">
    <video muted autoPlay playsInline ref={video} aria-label="Your local camera preview" />
    {state && <span role="status">{state}</span>}
    <button type="button" onClick={() => {
      setState(enabled ? 'Camera off' : 'Waiting for permission');
      setEnabled(!enabled);
    }}>
      {enabled ? <CameraOff size={16} /> : <Camera size={16} />}
      {enabled ? 'Turn off camera' : 'Turn on camera'}
    </button>
  </div>;
}

export default function InterviewStudio({ video, language, question, answer, setAnswer, listening, setListening, busy }) {
  const recognition = useRef(null);
  const utterance = useRef(null);
  const [speaking, setSpeaking] = useState(false);
  const [notice, setNotice] = useState('');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  function silence() {
    if (utterance.current) {
      utterance.current = null;
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }

  function speak() {
    if (recognition.current) return;
    silence();
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    const speech = new SpeechSynthesisUtterance(question);
    speech.lang = language;
    const voices = window.speechSynthesis.getVoices();
    const matches = voices.filter(v => v.lang.toLowerCase().startsWith(language.slice(0, 2)));
    if (voices.length && !matches.length) {
      setNotice('No matching voice installed. Read the question below or install a voice for this language.');
      return;
    }
    if (matches.length) speech.voice = matches.find(v => v.lang === language) || matches[0];
    utterance.current = speech;
    speech.onstart = () => { if (utterance.current === speech) setSpeaking(true); };
    speech.onend = speech.onerror = event => {
      if (utterance.current !== speech) return;
      utterance.current = null;
      setSpeaking(false);
      if (event.error) setNotice('Playback unavailable. Tap Read aloud to retry.');
    };
    window.speechSynthesis.speak(speech);
  }

  useEffect(() => {
    if (busy) return;
    const timer = setTimeout(speak, 100);
    const stop = () => {
      clearTimeout(timer);
      silence();
      const current = recognition.current;
      recognition.current = null;
      current?.abort();
      if (current) setListening(false);
    };
    window.addEventListener('pagehide', stop);
    return () => {
      window.removeEventListener('pagehide', stop);
      stop();
    };
  }, [question, language, busy]);

  function toggleMic() {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    silence();
    setNotice('');
    try {
      const mic = new Recognition();
      recognition.current = mic;
      mic.lang = language;
      mic.continuous = true;
      mic.interimResults = true;
      const prefix = answer.trimEnd();
      mic.onresult = event => {
        if (recognition.current !== mic) return;
        const spoken = Array.from(event.results, result => result[0].transcript.trim()).join(' ');
        const text = [prefix, spoken].filter(Boolean).join(' ');
        setAnswer(text.slice(0, 1600));
        if (text.length >= 1600) {
          setNotice('Answer limit reached. Review the transcript before continuing.');
          mic.stop();
        }
      };
      mic.onend = () => {
        if (recognition.current !== mic) return;
        recognition.current = null;
        setListening(false);
      };
      mic.onerror = event => {
        if (recognition.current !== mic) return;
        setNotice(event.error === 'not-allowed' ? 'Allow microphone access or type your answer.' : 'Speech recognition stopped. Try again or type your answer.');
        mic.onend();
      };
      mic.start();
      setListening(true);
    } catch {
      recognition.current = null;
      setListening(false);
      setNotice('Microphone unavailable. Type your answer below.');
    }
  }

  return <>
    <div className="studio-stage">
      <div className="studio-host">
        <AudioLines size={36} aria-hidden="true" />
        <strong>{speaking ? 'Speaking' : listening ? 'Listening' : busy ? 'Preparing' : 'Interviewer'}</strong>
        <button type="button" disabled={busy || listening || !window.speechSynthesis} onClick={speaking ? silence : speak}>
          {speaking ? <Square size={15} /> : <Volume2 size={16} />} {speaking ? 'Stop voice' : 'Read aloud'}
        </button>
      </div>
      {video && <CameraPreview />}
    </div>
    <div className="mock-actions">
      <button className="report-action report-action--primary" type="button" onClick={toggleMic} disabled={!Recognition || busy}>
        {listening ? <MicOff size={16} /> : <Mic size={16} />} {listening ? 'Stop mic' : 'Start mic'}
      </button>
      <span role="status" className="mock-note">{!Recognition ? 'Voice input unavailable here. Type your answer below.' :
        notice || (listening ? 'Listening… Stop the mic to edit or submit.' : 'Speak or type your answer below.')}</span>
    </div>
  </>;
}
