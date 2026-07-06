"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AddressForm } from "@/features/account/components/address-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import type { AddressDTO } from "@/services/address.service";

interface AddressSelectorProps {
  addresses: AddressDTO[];
  value: string | null;
  onChange: (id: string) => void;
}

export function AddressSelector({ addresses, value, onChange }: AddressSelectorProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-3">
      {addresses.length > 0 && (
        <RadioGroup value={value ?? undefined} onValueChange={onChange} className="gap-3">
          {addresses.map((a) => (
            <Label
              key={a.id}
              htmlFor={`addr-${a.id}`}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal transition",
                value === a.id && "border-primary ring-1 ring-primary",
              )}
            >
              <RadioGroupItem id={`addr-${a.id}`} value={a.id} className="mt-1" />
              <div className="text-sm">
                <div className="flex items-center gap-2 font-medium">
                  {a.fullName}
                  {a.isDefault && (
                    <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground">
                  {a.line1}
                  {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postalCode}, {a.country}
                </p>
                <p className="text-muted-foreground">{a.phone}</p>
              </div>
            </Label>
          ))}
        </RadioGroup>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Plus className="mr-2 size-4" /> Add a new address
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add address</DialogTitle>
          </DialogHeader>
          <AddressForm
            onSaved={(id) => {
              setOpen(false);
              onChange(id);
              router.refresh(); // re-fetch the address list on the server
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
