import { FormEvent, useState } from "react";

type Props = {
  onSubmit: (payload: {
    title: string;
    description: string;
    status: string;
    priority: string;
    due_date: string | null;
    notes: string;
  }) => Promise<void>;
  submitting: boolean;
};

export function TaskForm({ onSubmit, submitting }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSubmit({
      title,
      description,
      status,
      priority,
      due_date: dueDate ? new Date(dueDate).toISOString() : null,
      notes
    });

    setTitle("");
    setDescription("");
    setStatus("todo");
    setPriority("medium");
    setDueDate("");
    setNotes("");
  };

  return (
    <form onSubmit={handleSubmit} className="card stack">
      <h3>Create Task</h3>
      <label>
        Title
        <input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={2} maxLength={255} />
      </label>
      <label>
        Description
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} />
      </label>
      <div className="row">
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label>
          Priority
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </label>
      </div>
      <label>
        Due Date
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
      </label>
      <label>
        Notes
        <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} />
      </label>
      <button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Add Task"}
      </button>
    </form>
  );
}
