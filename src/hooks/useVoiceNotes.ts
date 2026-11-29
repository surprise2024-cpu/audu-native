import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert } from "react-native";

import {
    deleteVoiceNote,
    getVoiceNotes,
    renameVoiceNote,
} from "@/services/voiceNoteStorage";
import type { VoiceNote } from "@/types/voiceNote";
import { deleteAudioFile } from "@/utils/audioFile";

export function useVoiceNotes() {
  const [recordings, setRecordings] = useState<VoiceNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRecordings = useCallback(async () => {
    setIsLoading(true);

    try {
      const savedRecordings = await getVoiceNotes();
      setRecordings(savedRecordings);
    } catch (error) {
      console.error("Loading recordings failed:", error);
      Alert.alert(
        "Unable to load recordings",
        "Your saved recordings could not be loaded. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadRecordings();
    }, [loadRecordings]),
  );

  const rename = useCallback(async (id: string, name: string) => {
    await renameVoiceNote(id, name);

    setRecordings((previous) =>
      previous.map((note) =>
        note.id === id
          ? { ...note, name: name.trim(), updatedAt: new Date().toISOString() }
          : note,
      ),
    );
  }, []);

  const remove = useCallback(
    async (id: string) => {
      const note = recordings.find((item) => item.id === id);
      if (!note) return;

      await deleteVoiceNote(id);
      setRecordings((previous) => previous.filter((item) => item.id !== id));

      try {
        deleteAudioFile(note.uri);
      } catch (error) {
        console.error("Recording file cleanup failed:", error);
        Alert.alert(
          "Recording removed",
          "The recording was removed from your list, but its audio file could not be deleted.",
        );
      }
    },
    [recordings],
  );

  return { recordings, isLoading, rename, remove };
}
