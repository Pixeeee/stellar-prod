import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
};

const variants = {
  primary: "bg-ink text-white hover:bg-black disabled:bg-graphite",
  secondary: "bg-white text-ink ring-1 ring-gray-200 hover:bg-mist",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "bg-transparent text-graphite hover:bg-white",
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

type LinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: ButtonProps["variant"];
};

export function LinkButton({
  className = "",
  variant = "primary",
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-ink">
      <span>{label}</span>
      <input
        className="h-12 rounded-md border border-gray-200 bg-white px-3 text-base outline-none transition focus:border-stellar focus:ring-4 focus:ring-stellar/10"
        {...props}
      />
      {hint ? <span className="text-xs font-normal text-graphite">{hint}</span> : null}
    </label>
  );
}

export function TextArea({
  label,
  hint,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-ink">
      <span>{label}</span>
      <textarea
        className="min-h-28 rounded-md border border-gray-200 bg-white px-3 py-3 text-base outline-none transition focus:border-stellar focus:ring-4 focus:ring-stellar/10"
        {...props}
      />
      {hint ? <span className="text-xs font-normal text-graphite">{hint}</span> : null}
    </label>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-gray-200 bg-white p-5 shadow-soft ${className}`}>
      {children}
    </section>
  );
}

export function StatusMessage({
  type = "info",
  children,
}: {
  type?: "info" | "error" | "success";
  children: React.ReactNode;
}) {
  const tone = {
    info: "border-stellar/20 bg-stellar/5 text-stellar",
    error: "border-red-200 bg-red-50 text-red-700",
    success: "border-aqua/20 bg-aqua/10 text-aqua",
  };
  return <div className={`rounded-md border px-3 py-2 text-sm ${tone[type]}`}>{children}</div>;
}
