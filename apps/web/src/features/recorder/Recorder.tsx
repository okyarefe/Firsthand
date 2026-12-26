import { SplitLayout } from '@/shared/SplitLayout';
import { Button } from '@/shared/ui/button';
import { useScreenRecorder } from './useScreenRecorder';

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function Recorder() {
  const { status, videoUrl, seconds, start, stop, reset } = useScreenRecorder();
  if (status === 'idle') {
    return (
      <SplitLayout
        mint={<h1 className="text-title">Record your screen</h1>}
        white={
          <Button
            onClick={() => {
              start();
            }}
          >
            Start recording
          </Button>
        }
      />
    );
  }

  if (status === 'recording') {
    return (
      <SplitLayout
        mint={
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <span className="size-4 rounded-full bg-record" />
              <h1 className="text-title">Recording</h1>
            </div>
            <p className="text-moment tabular-nums">{formatTime(seconds)}</p>
          </div>
        }
        white={<Button onClick={stop}>Stop</Button>}
      />
    );
  }

  return (
    <SplitLayout
      mint={<h1 className="text-title">Your recording is ready</h1>}
      white={
        <div className="flex flex-col items-start gap-6">
          <video src={videoUrl ?? undefined} controls className="w-full rounded-lg" />
          <Button onClick={reset}>Record another</Button>
        </div>
      }
    />
  );
}
