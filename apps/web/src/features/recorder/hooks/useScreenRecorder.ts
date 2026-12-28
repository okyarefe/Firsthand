import { useEffect, useRef, useState } from 'react';

type Status = 'idle' | 'recording' | 'finished';

export function useScreenRecorder() {
  const [status, setStatus] = useState<Status>('idle');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [screenFailed, setScreenFailed] = useState(false);
  const [microphoneFailed, setMicrophoneFailed] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | undefined>(undefined);

  // When the component is removed, stop everything that still runs in the browser.
  useEffect(() => {
    return () => {
      if (recorderRef.current) recorderRef.current.onstop = null;
      clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Free the old video when it is replaced, or when the component is removed.
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  async function start(microphoneId: string, refreshMicrophones: () => void) {
    setScreenFailed(false);
    setMicrophoneFailed(false);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    } catch {
      setScreenFailed(true);
      return;
    }

    streamRef.current = stream;
    stream.getVideoTracks()[0].onended = stop;

    if (microphoneId) {
      try {
        const mic = await navigator.mediaDevices.getUserMedia({
          audio: { deviceId: { exact: microphoneId } },
        });

        stream.addTrack(mic.getAudioTracks()[0]);
      } catch {
        stream.getTracks().forEach((track) => track.stop());
        setMicrophoneFailed(true);
        refreshMicrophones();
        return;
      }
    }

    const recorder = new MediaRecorder(stream);
    recorderRef.current = recorder;
    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      chunksRef.current.push(event.data);
    };

    const startedAt = Date.now();
    setSeconds(0);
    timerRef.current = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    recorder.onstop = () => {
      clearInterval(timerRef.current);
      const video = new Blob(chunksRef.current, { type: recorder.mimeType });
      const url = URL.createObjectURL(video);
      chunksRef.current = [];
      setVideoUrl(url);
      setStatus('finished');
    };

    recorder.start(1000);
    setStatus('recording');
  }

  function stop() {
    recorderRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }

  function reset() {
    setVideoUrl(null);
    setStatus('idle');
  }

  return { status, videoUrl, seconds, screenFailed, microphoneFailed, start, stop, reset };
}
