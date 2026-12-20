import { env } from "./env";
// The origins of the application itself: APP_URL and every address in APP_URL_ALIASES.
export const applicationOrigins = (): string[] => [
  ...new Set([env().APP_URL, ...env().APP_URL_ALIASES].map((url) => new URL(url).origin)),
];
export const isApplicationOrigin = (origin: string | null): boolean =>
  origin !== null && applicationOrigins().includes(origin);
