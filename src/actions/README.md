# Actions (Server Actions)

Mutations invoked from Client Components / forms. Each file is marked
`"use server"`. Actions are the **write** counterpart to `services/` and are
responsible for:

1. **Authorization** — verify the session/role before doing anything.
2. **Validation** — parse input with the feature's Zod schema.
3. **Mutation** — call a `service/` function (or Prisma directly for simple cases).
4. **Revalidation** — `revalidatePath` / `revalidateTag` as needed.
5. **Result** — return the shared `ActionResult<T>` shape from `@/types`.

This layering keeps input validation, authz, and cache invalidation
consistent across the app and out of the UI.
