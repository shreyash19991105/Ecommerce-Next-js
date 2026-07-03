/**
 * Admin shell. The sidebar, top bar, and an auth/role guard (admin-only) are
 * added in Step 12 (Admin dashboard). Kept minimal here so the route group
 * exists as part of the architecture.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-muted/30">{children}</div>;
}
