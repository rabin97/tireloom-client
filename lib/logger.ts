/**
 * lib/logger.ts
 *
 * Thin logger wrapper.
 * - In development: forwards to the console with labels.
 * - In production:  suppresses debug/info noise; warn/error still surface
 *   so you can catch them in Vercel logs or pipe them to a service like
 *   Sentry, Datadog, or LogRocket.
 *
 * Swap the production branch with your preferred logging SDK if needed.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

const isDev = process.env.NODE_ENV !== "production";

function log(level: LogLevel, message: string, ...args: unknown[]) {
  if (isDev) {
    console[level](`[${level.toUpperCase()}] ${message}`, ...args);
    return;
  }

  // Production: suppress debug + info to keep logs clean.
  // Promote warn/error so they appear in Vercel function logs.
  if (level === "warn" || level === "error") {
    // If you use Sentry:
    //   import * as Sentry from "@sentry/nextjs";
    //   Sentry.captureMessage(message, level === "error" ? "error" : "warning");

    // If you use Datadog / LogRocket / etc., replace the console call below
    // with the appropriate SDK call.
    console[level](message, ...args);
  }
}

export const logger = {
  debug: (message: string, ...args: unknown[]) => log("debug", message, ...args),
  info:  (message: string, ...args: unknown[]) => log("info",  message, ...args),
  warn:  (message: string, ...args: unknown[]) => log("warn",  message, ...args),
  error: (message: string, ...args: unknown[]) => log("error", message, ...args),
};