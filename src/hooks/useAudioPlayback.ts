import {
    setAudioModeAsync,
    useAudioPlayer,
    useAudioPlayerStatus,
} from "expo-audio";
import { useCallback, useEffect, useState } from "react";

const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function useAudioPlayback(uri: string | null, fallbackDuration: number) {
  const player = useAudioPlayer(null, { updateInterval: 100 });
  const status = useAudioPlayerStatus(player);

  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  useEffect(() => {
    if (!uri) return;

    player.replace(uri);
    player.setPlaybackRate(1);
  }, [player, uri]);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: false,
    }).catch((error) => {
      console.error("Audio playback mode failed:", error);
    });
  }, []);

  const duration = status.duration > 0 ? status.duration : fallbackDuration;

  const seek = useCallback(
    async (position: number) => {
      const safePosition = Math.max(0, Math.min(position, duration));

      try {
        await player.seekTo(safePosition);
      } catch (error) {
        console.error("Audio seek failed:", error);
      }
    },
    [player, duration],
  );

  const play = useCallback(async () => {
    if (!status.isLoaded) return;

    try {
      if (status.didJustFinish || status.currentTime >= duration) {
        await player.seekTo(0);
      }

      player.play();
    } catch (error) {
      console.error("Audio playback failed:", error);
    }
  }, [
    player,
    status.isLoaded,
    status.didJustFinish,
    status.currentTime,
    duration,
  ]);

  const pause = useCallback(() => {
    player.pause();
  }, [player]);

  const togglePlayback = useCallback(() => {
    if (status.playing) {
      pause();
    } else {
      void play();
    }
  }, [status.playing, pause, play]);

  const skip = useCallback(
    (seconds: number) => {
      void seek(status.currentTime + seconds);
    },
    [seek, status.currentTime],
  );

  const changeSpeed = useCallback(() => {
    setPlaybackSpeed((previous) => {
      const currentIndex = PLAYBACK_SPEEDS.indexOf(previous);
      const nextSpeed =
        PLAYBACK_SPEEDS[(currentIndex + 1) % PLAYBACK_SPEEDS.length];

      player.setPlaybackRate(nextSpeed);

      return nextSpeed;
    });
  }, [player]);

  return {
    position: status.currentTime,
    duration,
    isPlaying: status.playing,
    isLoaded: status.isLoaded,
    playbackSpeed,
    error: status.error,
    play,
    pause,
    togglePlayback,
    seek,
    skip,
    changeSpeed,
  };
}
