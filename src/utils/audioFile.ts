import { File } from "expo-file-system";

export function isValidAudioFile(uri: string): boolean {
  try {
    const file = new File(uri);

    return file.exists && file.size > 0;
  } catch {
    return false;
  }
}

export function deleteAudioFile(uri: string): void {
  const file = new File(uri);

  if (file.exists) {
    file.delete();
  }
}
