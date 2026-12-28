import { useState } from 'react';

export function useMicrophones() {
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);
  async function load() {
    setAsking(true);
    try {
      setFailed(false);
      // Chrome only shows the names after the user allows the microphone.
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chosenId = stream.getAudioTracks()[0].getSettings().deviceId;
      stream.getTracks().forEach((track) => track.stop());

      const devices = await navigator.mediaDevices.enumerateDevices();
      const list = devices.filter(
        (device) =>
          device.kind === 'audioinput' && device.deviceId !== 'communications',
      );
      const first =
        list.find((device) => device.deviceId === chosenId) ?? list[0];

      setMicrophones(list);
      setSelectedId(first?.deviceId ?? '');
    } catch {
      setFailed(true);
    } finally {
      setAsking(false);
    }
  }

  async function refresh() {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const list = devices.filter(
      (device) =>
        device.kind === 'audioinput' && device.deviceId !== 'communications',
    );
    setMicrophones(list);
    setSelectedId('');
  }

  return { microphones, selectedId, setSelectedId, load, refresh, failed, asking };
}
