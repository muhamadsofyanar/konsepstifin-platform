import "server-only";
import { getOperationsService } from "./operations-store";

// Only expose the three verified fields, never internal admin instructions.
export async function transferAccount() {
  if (process.env.LEARNING_MANUAL_TRANSFER !== "true") return null;
  try {
    const { bankName, accountNumber, accountHolder } =
      await getOperationsService().settings();
    if (
      !bankName.trim() ||
      !accountHolder.trim() ||
      !/^[- 0-9]+$/.test(accountNumber) ||
      !/[0-9]/.test(accountNumber)
    )
      return null;
    return { bankName, accountNumber, accountHolder };
  } catch {
    return null;
  }
}
