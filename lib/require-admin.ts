import "server-only";
import { getSession } from "@/lib/session";

/**
 * Server Actions are reachable by direct POST from any page, so the /admin
 * proxy check doesn't cover them: each action has to verify the session itself.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");
  return session;
}
