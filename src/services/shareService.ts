import { Share } from "react-native";
import { buildProgressShareMessage } from "../utils/shareProgress";
import type { ShareableProgress } from "../utils/shareProgress";

/** Opens the native share sheet with a progress summary. Never throws on user cancel. */
export async function shareProgress(progress: ShareableProgress): Promise<void> {
  try {
    await Share.share({ message: buildProgressShareMessage(progress) });
  } catch {
    // User cancelled or share failed — not an error worth surfacing.
  }
}
