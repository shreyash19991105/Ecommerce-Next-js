# Services (data-access layer)

Server-only modules that own **all** database reads/writes via the Prisma
client. Keeping queries here (not in components or actions) makes them
reusable, cacheable, and unit-testable.

Conventions:

- Every file starts with `import "server-only";`.
- Functions return plain, serializable data (map Prisma `Decimal`/`Date` at
  the boundary where helpful).
- Read functions used by Server Components can wrap results with
  `unstable_cache` / `revalidateTag` for route caching.
- No `"use server"` here — that belongs to `src/actions/`.

Example modules to come: `product.service.ts`, `category.service.ts`,
`cart.service.ts`, `order.service.ts`, `coupon.service.ts`.
