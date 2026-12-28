import { SplitLayout } from '@/shared/SplitLayout';
import { Button } from '@/shared/ui/button';
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select';
import { useMicrophones } from '../hooks/useMicrophones';
import { useScreenRecorder } from '../hooks/useScreenRecorder';

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

// Phones and some browsers don't have getDisplayMedia.
const canRecordScreen =
  typeof navigator.mediaDevices?.getDisplayMedia === 'function';

export function Recorder() {
  const {
    status,
    videoUrl,
    seconds,
    screenFailed,
    microphoneFailed,
    start,
    stop,
    reset,
  } = useScreenRecorder();
  const {
    microphones,
    selectedId,
    setSelectedId,
    load,
    refresh,
    failed,
    asking,
  } = useMicrophones();

  if (!canRecordScreen) {
    return (
      <SplitLayout
        mint={<h1 className="font-display text-title">Record your screen</h1>}
        white={
          <p>
            Recording doesn't work here. Open this link in Chrome on a computer.
          </p>
        }
      />
    );
  }
  if (status === 'idle') {
    return (
      <SplitLayout
        mint={<h1 className="font-display text-title">Record your screen</h1>}
        white={
          <div className="flex flex-col items-start gap-6">
            <Button
              size="lg"
              disabled={asking}
              onClick={() => start(selectedId, refresh)}
            >
              Start recording
            </Button>
            {screenFailed && (
              <p>
                We can't see your screen yet. Press Start recording and choose a
                screen.
              </p>
            )}
            {microphoneFailed && (
              <p>
                Your microphone isn't available. Choose another one, or record
                without sound.
              </p>
            )}
            {microphones.length === 0 ? (
              <Button variant="secondary" onClick={load}>
                Turn on microphone
              </Button>
            ) : (
              <label className="flex w-full max-w-md flex-col gap-2">
                Microphone
                <NativeSelect
                  className="w-full"
                  value={selectedId}
                  onChange={(event) => setSelectedId(event.target.value)}
                >
                  <NativeSelectOption value="">
                    No microphone
                  </NativeSelectOption>
                  {microphones.map((microphone) => (
                    <NativeSelectOption
                      key={microphone.deviceId}
                      value={microphone.deviceId}
                    >
                      {microphone.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </label>
            )}
            {failed && (
              <p>
                We can't use your microphone. You can still record without
                sound.
              </p>
            )}
          </div>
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
              <h1 className="font-display text-title">Recording</h1>
            </div>
            <p className="font-display text-moment tabular-nums">{formatTime(seconds)}</p>
          </div>
        }
        white={<Button size="lg" onClick={stop}>Stop</Button>}
      />
    );
  }

  return (
    <SplitLayout
      mint={<h1 className="font-display text-title">Your recording is ready</h1>}
      white={
        <div className="flex flex-col items-start gap-6">
          <video
            src={videoUrl ?? undefined}
            controls
            className="w-full rounded-lg"
          />
          <Button size="lg" onClick={reset}>Record another</Button>
        </div>
      }
    />
  );
}
