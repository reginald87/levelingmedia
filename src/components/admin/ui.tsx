import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="cms-page-head">
      <div>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {action ? <div className="cms-page-action">{action}</div> : null}
    </div>
  );
}

export function SavedBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="cms-banner cms-banner-success">
      Changes saved successfully.
    </div>
  );
}

export function ErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="cms-banner cms-banner-error">{message}</div>;
}

export function Field({
  label,
  hint,
  full,
  children,
}: {
  label: string;
  hint?: ReactNode;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`cms-field${full ? " full" : ""}`}>
      <span className="cms-label">{label}</span>
      {children}
      {hint ? <span className="cms-hint">{hint}</span> : null}
    </label>
  );
}
