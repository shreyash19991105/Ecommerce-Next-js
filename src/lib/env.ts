import { z } from "zod";

/**
 * Centralized, type-safe environment variables.
 *
 * Server-only secrets live in `serverSchema` — never import `env` into a
 * Client Component or those values would be bundled to the browser. For
 * values the browser legitimately needs, use `clientEnv` (only `NEXT_PUBLIC_*`).
 */
const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),

  AUTH_SECRET: z.string().min(1),
  AUTH_URL: z.string().url().optional(),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),

  EMAIL_SERVER_HOST: z.string().optional(),
  EMAIL_SERVER_PORT: z.coerce.number().optional(),
  EMAIL_SERVER_USER: z.string().optional(),
  EMAIL_SERVER_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),

  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_UPLOAD_PRESET: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("NextShop"),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().optional(),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().optional(),
});

/** Parse and cache, throwing a readable error on misconfiguration. */
function parse<T extends z.ZodTypeAny>(schema: T, values: unknown, scope: string): z.infer<T> {
  const result = schema.safeParse(values);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid ${scope} environment variables:\n${issues}`);
  }
  return result.data;
}

// Client env is safe on both server and browser (only NEXT_PUBLIC_* values).
export const clientEnv = parse(
  clientSchema,
  {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  },
  "client",
);

// During `next build` the server schema is not validated for pages that only
// need client env; validation runs the first time server `env` is accessed.
let cachedServerEnv: z.infer<typeof serverSchema> | null = null;

export const env: z.infer<typeof serverSchema> & z.infer<typeof clientSchema> = new Proxy(
  {} as z.infer<typeof serverSchema> & z.infer<typeof clientSchema>,
  {
    get(_target, prop: string) {
      if (prop in clientEnv) return clientEnv[prop as keyof typeof clientEnv];
      if (!cachedServerEnv) cachedServerEnv = parse(serverSchema, process.env, "server");
      return cachedServerEnv[prop as keyof typeof cachedServerEnv];
    },
  },
);
