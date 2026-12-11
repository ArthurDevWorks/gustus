/**
 * Public runtime environment configuration for the Gustus web application.
 */
export const env = {
  apiUrl:
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
    "http://localhost:8000/api/v1",
} as const;
