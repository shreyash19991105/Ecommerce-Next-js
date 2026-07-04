"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Newsletter signup. Client-only for now; connect to your ESP in production. */
export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email.");
      return;
    }
    setLoading(true);
    // Simulate an async subscribe; replace with a Server Action + ESP call.
    setTimeout(() => {
      setLoading(false);
      setEmail("");
      toast.success("Thanks for subscribing!");
    }, 600);
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm gap-2">
      <Input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        aria-label="Email address"
        className="bg-background"
      />
      <Button type="submit" disabled={loading}>
        {loading ? "…" : "Subscribe"}
      </Button>
    </form>
  );
}
