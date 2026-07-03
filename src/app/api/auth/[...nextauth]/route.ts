import { handlers } from "@/auth";

// Auth.js catch-all route: /api/auth/* (sign-in, callback, csrf, session, …).
export const { GET, POST } = handlers;
