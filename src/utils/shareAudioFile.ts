import * as Sharing from "expo-sharing";

import { isValidAudioFile } from "@/utils/audioFile";

export async function shareAudioFile(
  uri: string,
  recordingName: string,
): Promise<void> {
  if (!isValidAudioFile(uri)) {
    throw new Error("The recording file is missing or invalid.");
  }

  const available = await Sharing.isAvailableAsync();

  if (!available) {
    throw new Error("File sharing is unavailable on this device.");
  }

  await Sharing.shareAsync(uri, {
    dialogTitle: `Share ${recordingName}`,
    mimeType: "audio/mp4",
  });
}
