import { cn } from "@/lib/utils";

/** Consistent max-width + horizontal padding wrapper for page sections. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}
