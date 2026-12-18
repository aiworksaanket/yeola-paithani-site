import { unstable_rethrow } from "next/navigation";

/**
 * Runs a panel action from the browser. With no internet the call itself throws, which would replace
 * the whole page with an error and lose what the owner typed; this answers null instead, so the form
 * can say so and stay as it is. Redirects (a sign-in that worked, an expired session) still go through.
 */
export async function attempt<T>(action: () => Promise<T>): Promise<T | null> {
  try {
    return await action();
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}
