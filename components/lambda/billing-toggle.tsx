"use client";

import * as React from "react";
import { SegmentedControl } from "@/components/lambda/segmented-control";

export type BillingPeriod = "monthly" | "yearly";

export interface BillingToggleProps {
  value?: BillingPeriod;
  defaultValue?: BillingPeriod;
  onValueChange?: (period: BillingPeriod) => void;
  /** What people win with the yearly plan, for example "Save 20%". */
  saving?: string;
  className?: string;
}

export function BillingToggle({ value, defaultValue = "monthly", onValueChange, saving, className }: BillingToggleProps) {
  return (
    <SegmentedControl
      aria-label="Billing period"
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as BillingPeriod)}
      className={className}
      options={[
        { value: "monthly", label: "Monthly" },
        { value: "yearly", label: <>Yearly{saving && <span className="ml-1.5 text-xs font-normal text-emerald-700 dark:text-emerald-400">{saving}</span>}</> },
      ]}
    />
  );
}
