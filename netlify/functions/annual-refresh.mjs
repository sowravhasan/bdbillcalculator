// 00:05 Bangladesh time on January 1. Only configured Git deployments rebuild.
export const config = { schedule: "5 18 31 12 *" };
export default async function refreshCalendar() {
  const hook = process.env.YEARLY_BUILD_HOOK;
  if (!hook) return;
  const url = new URL(hook);
  if (url.origin !== "https://api.netlify.com" || !url.pathname.startsWith("/build_hooks/")) {
    throw new Error("Expected a Netlify build hook");
  }
  const result = await fetch(url, {method: "POST", redirect: "error"});
  if (!result.ok) throw new Error("Build hook returned " + result.status);
}
