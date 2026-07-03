import {
  useEffect,
  useState,
  type ReactNode,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
  type SelectHTMLAttributes,
} from "react";
import { Link, usePage } from "@inertiajs/react";
import type { FlashData } from "@/types";

export function Wordmark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "text-h2", md: "text-h1", lg: "text-wordmark" };
  return (
    <span className={`font-display italic text-ink ${sizes[size]}`}>
      Thiase
    </span>
  );
}

export function SectionLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-section font-medium tracking-[0.16em] text-ink ${className}`}
    >
      {children}
    </p>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-line ${className}`} />;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "quiet" | "danger";
  full?: boolean;
  processing?: boolean;
};

export function Button({
  variant = "primary",
  full,
  processing,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-sm px-6 py-3 text-body-sm uppercase tracking-[0.14em] transition-colors duration-200 disabled:cursor-default disabled:opacity-40";
  const variants = {
    primary: "bg-ink text-paper hover:bg-ink/85",
    quiet: "bg-paper text-ink border border-line-strong hover:border-ink",
    danger: "bg-paper text-danger border border-line hover:border-danger",
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
      disabled={disabled || processing}
      {...rest}
    >
      {processing ? "…" : children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  full,
  children,
}: {
  href: string;
  variant?: "primary" | "quiet";
  full?: boolean;
  children: ReactNode;
}) {
  const base =
    "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-sm px-6 py-3 text-body-sm uppercase tracking-[0.14em] transition-colors duration-200";
  const variants = {
    primary: "bg-ink text-paper hover:bg-ink/85",
    quiet: "bg-paper text-ink border border-line-strong hover:border-ink",
  };
  return (
    <Link
      href={href}
      className={`${base} ${variants[variant]} ${full ? "w-full" : ""}`}
    >
      {children}
    </Link>
  );
}

function FieldShell({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string[] | string;
  hint?: string;
  children: ReactNode;
}) {
  const message = Array.isArray(error) ? error[0] : error;
  return (
    <label className="block">
      <span className="text-label uppercase tracking-[0.18em] text-muted">
        {label}
      </span>
      <div className="mt-1">{children}</div>
      {hint && !message && (
        <p className="mt-1 text-micro text-whisper">{hint}</p>
      )}
      {message && <p className="mt-1 text-body-sm text-danger">{message}</p>}
    </label>
  );
}

const inputClasses =
  "block w-full border-0 border-b border-line bg-transparent px-0 py-2.5 font-serif text-body text-ink placeholder:text-whisper focus:border-ink focus:ring-0";

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string[] | string;
  hint?: string;
};

export function InputField({
  label,
  error,
  hint,
  className = "",
  ...rest
}: InputFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint}>
      <input className={`${inputClasses} ${className}`} {...rest} />
    </FieldShell>
  );
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string[] | string;
  hint?: string;
};

export function TextAreaField({
  label,
  error,
  hint,
  className = "",
  ...rest
}: TextAreaFieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint}>
      <textarea
        rows={3}
        className={`${inputClasses} resize-y ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string[] | string;
};

export function SelectField({
  label,
  error,
  className = "",
  children,
  ...rest
}: SelectFieldProps) {
  return (
    <FieldShell label={label} error={error}>
      <select
        className={`${inputClasses} cursor-pointer pr-8 ${className}`}
        {...rest}
      >
        {children}
      </select>
    </FieldShell>
  );
}

export function ChoiceRow({
  label,
  hint,
  selected,
  onToggle,
  tone = "ink",
}: {
  label: string;
  hint?: string;
  selected: boolean;
  onToggle: () => void;
  tone?: "ink" | "gold";
}) {
  const selectedBox =
    tone === "gold" ? "border-gold text-gold" : "border-ink text-ink";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className="flex w-full cursor-pointer items-center justify-between gap-4 border-b border-line py-3 text-left transition-colors hover:border-line-strong"
    >
      <span>
        <span
          className={`block text-body ${selected ? "text-ink" : "text-muted"}`}
        >
          {label}
        </span>
        {hint && <span className="block text-micro text-whisper">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-none border text-[9px] ${
          selected ? selectedBox : "border-line-strong text-transparent"
        }`}
      >
        ✕
      </span>
    </button>
  );
}

export function AutocompleteMultiSelect({
  label,
  options,
  labels,
  selected,
  onChange,
  error,
  placeholder = "Type to search…",
}: {
  label: string;
  options: string[];
  labels: Record<string, string>;
  selected: string[];
  onChange: (next: string[]) => void;
  error?: string[] | string;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const available = options.filter(
    (key) =>
      !selected.includes(key) &&
      (labels[key] ?? key).toLowerCase().includes(query.toLowerCase()),
  );

  function add(key: string) {
    onChange([...selected, key]);
    setQuery("");
  }

  function remove(key: string) {
    onChange(selected.filter((k) => k !== key));
  }

  return (
    <FieldShell label={label} error={error}>
      <div className="relative">
        {selected.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {selected.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => remove(key)}
                className="inline-flex items-center gap-1.5 border border-line-strong px-2.5 py-1 text-micro uppercase tracking-[0.1em] text-ink transition-colors hover:border-danger hover:text-danger"
              >
                {labels[key] ?? key}
                <span aria-hidden>✕</span>
              </button>
            ))}
          </div>
        )}
        <input
          className={inputClasses}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        />
        {open && available.length > 0 && (
          <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto border border-line-strong bg-paper shadow-[0_18px_60px_rgba(12,11,9,0.10)]">
            {available.map((key) => (
              <li key={key}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    add(key);
                  }}
                  className="block w-full cursor-pointer px-3 py-2 text-left text-body-sm text-ink hover:bg-mist"
                >
                  {labels[key] ?? key}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </FieldShell>
  );
}

const STATUS_TONES: Record<string, string> = {
  invited: "border-gold text-gold bg-gold/10 hover:bg-gold hover:text-paper",
  active:
    "border-success text-success bg-success/10 hover:bg-success hover:text-paper",
  pending: "border-gold text-gold bg-gold/10 hover:bg-gold hover:text-paper",
  archived:
    "border-muted text-muted bg-muted/10 hover:bg-muted hover:text-paper",
  approved:
    "border-success text-success bg-success/10 hover:bg-success hover:text-paper",
  rejected:
    "border-danger text-danger bg-danger/10 hover:bg-danger hover:text-paper",
  claimed: "border-ink text-ink bg-ink/10 hover:bg-ink hover:text-paper",
  expired:
    "border-muted text-muted bg-muted/10 hover:bg-muted hover:text-paper",
  revoked:
    "border-muted text-muted bg-muted/10 hover:bg-muted hover:text-paper",
};

export function StatusChip({
  status,
  label,
}: {
  status: string;
  label: string;
}) {
  const tone =
    STATUS_TONES[status] ??
    "border-muted text-muted bg-muted/10 hover:bg-muted hover:text-paper";
  return (
    <span
      className={`inline-block rounded-lg border px-2.5 py-1 text-micro uppercase tracking-[0.1em] transition-colors duration-200 ${tone}`}
    >
      {label}
    </span>
  );
}

export function FlashBanner() {
  const { flash } = usePage().props as { flash?: FlashData };
  const [visible, setVisible] = useState(
    Boolean(flash?.notice || flash?.alert),
  );
  const message = flash?.alert || flash?.notice;
  const tone = flash?.alert
    ? "border-danger text-danger"
    : "border-success text-success";

  useEffect(() => {
    setVisible(Boolean(message));
    if (!message) return;

    const timeout = window.setTimeout(() => setVisible(false), 5200);
    return () => window.clearTimeout(timeout);
  }, [message]);

  if (!message || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:justify-end sm:px-0">
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto max-w-[360px] border bg-paper/95 px-4 py-3 text-center text-body-sm italic shadow-[0_18px_60px_rgba(12,11,9,0.10)] backdrop-blur ${tone}`}
      >
        {message}
      </div>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="border-y border-line py-8 text-center">
      <p className="text-body-sm italic text-muted">{children}</p>
    </div>
  );
}
