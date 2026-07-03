# Features (feature-based architecture)

Each domain lives in its own self-contained module. A feature owns its UI,
client state, validation, and types, and depends **downward** only (on
`lib/`, `services/`, `utils/`, `components/ui`) — never on another feature's
internals.

```
features/<feature>/
  components/     # feature-specific React components (server + client)
  hooks/          # feature-specific hooks
  store.ts        # Zustand store (client state), if any
  schemas.ts      # Zod schemas for forms & server-action inputs
  types.ts        # feature types (often derived from Prisma types)
  index.ts        # public surface — import features via this barrel only
```

Planned features: `auth`, `products`, `catalog`, `cart`, `wishlist`,
`checkout`, `orders`, `reviews`, `account`, `admin`.

Data access (DB queries) belongs in `src/services/`, mutations in
`src/actions/` (server actions). Features call those, never the DB directly.
