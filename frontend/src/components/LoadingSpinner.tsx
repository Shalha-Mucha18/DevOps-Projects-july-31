export function LoadingSpinner({ label = "Loading..." }: { label?: string }) {
  return <p className="muted">{label}</p>;
}
