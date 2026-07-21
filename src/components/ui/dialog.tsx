// src/components/ui/dialog.tsx
"use client";
import React from "react";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}
export function Dialog({ open, onOpenChange, children }: DialogProps) {
  return (
    <div className={open ? "fixed inset-0 flex items-center justify-center bg-black/30" : "hidden"}>
      {React.cloneElement(children as any, { onOpenChange, open })}
    </div>
  );
}

interface DialogTriggerProps {
  asChild?: boolean;
  children: React.ReactElement;
}
export function DialogTrigger({ asChild = false, children }: DialogTriggerProps) {
  if (asChild) return React.cloneElement(children, { onClick: () => {} });
  return <button onClick={() => {}}>{children}</button>;
}

interface DialogContentProps {
  className?: string;
  children: React.ReactNode;
}
export function DialogContent({ className = "", children }: DialogContentProps) {
  return <div className={`bg-white p-6 rounded-md shadow-md ${className}`}>{children}</div>;
}

export function DialogHeader({ children }: { children: React.ReactNode }) {
  return <div className="mb-4">{children}</div>;
}

export function DialogTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl font-semibold">{children}</h2>;
}
