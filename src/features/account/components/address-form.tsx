"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";

import { saveAddressAction } from "@/actions/address";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { addressSchema, type AddressInput } from "@/features/account/schemas";
import type { AddressDTO } from "@/services/address.service";

interface AddressFormProps {
  address?: AddressDTO;
  onSaved?: (id: string) => void;
}

export function AddressForm({ address, onSaved }: AddressFormProps) {
  const [pending, startTransition] = useTransition();

  const form = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      id: address?.id,
      fullName: address?.fullName ?? "",
      phone: address?.phone ?? "",
      line1: address?.line1 ?? "",
      line2: address?.line2 ?? "",
      city: address?.city ?? "",
      state: address?.state ?? "",
      postalCode: address?.postalCode ?? "",
      country: address?.country ?? "India",
      isDefault: address?.isDefault ?? false,
    },
  });

  function onSubmit(values: AddressInput) {
    startTransition(async () => {
      const result = await saveAddressAction(values);
      if (result.success) {
        toast.success(address ? "Address updated" : "Address added");
        onSaved?.(result.data.id);
      } else {
        toast.error(result.error);
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            form.setError(field as keyof AddressInput, { message: messages?.[0] });
          }
        }
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field form={form} name="fullName" label="Full name" />
          <Field form={form} name="phone" label="Phone" />
        </div>
        <Field form={form} name="line1" label="Address line 1" />
        <Field form={form} name="line2" label="Address line 2 (optional)" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field form={form} name="city" label="City" />
          <Field form={form} name="state" label="State" />
          <Field form={form} name="postalCode" label="Postal code" />
        </div>
        <Field form={form} name="country" label="Country" />

        <FormField
          control={form.control}
          name="isDefault"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center gap-2 space-y-0">
              <FormControl>
                <Checkbox checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
              <FormLabel className="font-normal">Set as default address</FormLabel>
            </FormItem>
          )}
        />

        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Saving…" : "Save address"}
        </Button>
      </form>
    </Form>
  );
}

/** Small typed field helper to keep the form declarative. */
function Field({
  form,
  name,
  label,
}: {
  form: UseFormReturn<AddressInput>;
  name: keyof AddressInput;
  label: string;
}) {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...field} value={(field.value as string) ?? ""} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
