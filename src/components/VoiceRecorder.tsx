import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import { uploadMediaFile } from '../lib/supabase';

interface VoiceRecorderProps {
  value?: string;
  onChange: (url?: string) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ value, onChange }) => {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Tu navegador no soporta grabación de audio.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const mime = recorder.mimeType || 'audio/webm';
        const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        const url = await uploadMediaFile(blob, 'audio', ext);
        onChange(url);
      };

      recorder.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => {
          if (s >= 29) {
            stopRecording();
            return 30;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setError('No se pudo acceder al micrófono. Revisa los permisos.');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setRecording(false);
  };

  return (
    <div className="subtle-surface rounded-xl p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">Nota de voz (máx. 30s)</span>
        {!recording ? (
          <button
            type="button"
            onClick={() => void startRecording()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 bg-white/75 px-3 py-1.5 text-xs font-semibold text-neutral-900 hover:bg-white"
          >
            <Mic className="h-3.5 w-3.5 text-rose-600" />
            {value ? 'Grabar de nuevo' : 'Grabar nota de voz'}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white animate-pulse"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Detener ({seconds}s)
          </button>
        )}
      </div>

      {value && !recording && (
        <div className="mt-2.5 flex items-center gap-2">
          <audio controls src={value} className="h-9 flex-1" />
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/10"
            title="Quitar nota de voz"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  );
};
