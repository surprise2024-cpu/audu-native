import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

import {
    voiceNoteNameSchema,
    voiceNoteSchema,
    voiceNotesSchema,
} from "@/schemas/voiceNoteSchema";
import type { VoiceNote } from "@/types/voiceNote";
import { isValidAudioFile } from "@/utils/audioFile";

const STORAGE_KEY = "@audu/voice-notes";
const COUNTER_KEY = "@audu/recording-counter";

async function readRecordings(): Promise<VoiceNote[]> {
  try {
    const storedData = await AsyncStorage.getItem(STORAGE_KEY);

    if (!storedData) return [];

    const parsedData: unknown = JSON.parse(storedData);
    const result = voiceNotesSchema.safeParse(parsedData);

    if (!result.success) {
      console.error("Stored recordings failed validation:", result.error);
      throw new Error("Stored recording data is invalid.");
    }

    return result.data;
  } catch (error) {
    console.error("Unable to read recordings:", error);
    throw error;
  }
}

async function getRecordingCounter(): Promise<number> {
  const storedCounter = await AsyncStorage.getItem(COUNTER_KEY);
  return Math.max(0, Number(storedCounter) || 0);
}

function getHighestNamedNumber(recordings: VoiceNote[]): number {
  return recordings.reduce((highest, note) => {
    const match = /^note-(\d+)$/i.exec(note.name.trim());

    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
}

export async function getVoiceNotes(): Promise<VoiceNote[]> {
  const recordings = await readRecordings();

  return recordings.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function getNextRecordingName(): Promise<string> {
  const recordings = await readRecordings();
  const storedCounter = await getRecordingCounter();

  const counter = Math.max(storedCounter, getHighestNamedNumber(recordings));

  return `note-${counter + 1}`;
}

export async function saveVoiceNote(
  name: string,
  uri: string,
  duration: number,
): Promise<VoiceNote> {
  if (!uri || !isValidAudioFile(uri)) {
    throw new Error("The recording audio file is invalid or missing.");
  }

  if (!Number.isFinite(duration) || duration < 0) {
    throw new Error("The recording duration is invalid.");
  }

  const recordings = await readRecordings();
  const storedCounter = await getRecordingCounter();

  const counter = Math.max(storedCounter, getHighestNamedNumber(recordings));

  const nextName = `note-${counter + 1}`;
  const finalName = voiceNoteNameSchema.parse(name.trim() || nextName);
  const now = new Date().toISOString();

  const note: VoiceNote = {
    id: Crypto.randomUUID(),
    name: finalName,
    fileName: uri.split(/[\\/]/).pop() || `${Crypto.randomUUID()}.m4a`,
    uri,
    duration,
    createdAt: now,
    updatedAt: now,
  };

  const validatedNote = voiceNoteSchema.parse(note);
  const updatedRecordings = [validatedNote, ...recordings];

  await AsyncStorage.multiSet([
    [STORAGE_KEY, JSON.stringify(updatedRecordings)],
    [COUNTER_KEY, String(counter + 1)],
  ]);

  return validatedNote;
}

export async function renameVoiceNote(id: string, name: string): Promise<void> {
  const recordings = await readRecordings();
  const existingNote = recordings.find((note) => note.id === id);

  if (!existingNote) {
    throw new Error("Recording not found.");
  }

  const validatedName = voiceNoteNameSchema.parse(name.trim());

  const updatedRecordings = recordings.map((note) =>
    note.id === id
      ? {
          ...note,
          name: validatedName || note.name,
          updatedAt: new Date().toISOString(),
        }
      : note,
  );

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecordings));
}

export async function deleteVoiceNote(id: string): Promise<void> {
  const recordings = await readRecordings();
  const existingNote = recordings.find((note) => note.id === id);

  if (!existingNote) {
    throw new Error("Recording not found.");
  }

  const updatedRecordings = recordings.filter((note) => note.id !== id);

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecordings));
}
