import { FormEvent, useState } from "react";

type Props = {
  initialValues?: {
    name: string;
    description: string;
    status: "active" | "completed" | "archived";
  };
  onSubmit: (values: { name: string; description: string; status: string }) => Promise<void>;
  submitting: boolean;
};

export function ProjectForm({ initialValues, onSubmit, submitting }: Props) {
  const [name, setName] = useState(initialValues?.name ?? "");
  const [description, setDescription] = useState(initialValues?.description ?? "");
  const [status, setStatus] = useState(initialValues?.status ?? "active");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit({ name, description, status });
  };

  return (
    <form onSubmit={handleSubmit} className="card stack">
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={255} />
      </label>
      <label>
        Description
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
      </label>
      <label>
        Status
        <select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      <button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save Project"}
      </button>
    </form>
  );
}
