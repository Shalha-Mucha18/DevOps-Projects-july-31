import { useNavigate } from "react-router-dom";

import { projectApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { ProjectForm } from "../components/ProjectForm";
import { useAsync } from "../hooks/useAsync";

export function CreateProjectPage() {
  const navigate = useNavigate();
  const { loading, error, setError, execute } = useAsync<void>();

  const handleCreate = async (values: { name: string; description: string; status: string }) => {
    await execute(async () => {
      await projectApi.create(values);
      navigate("/projects");
    });
  };

  return (
    <section className="stack">
      <h1>Create Project</h1>
      <ErrorBanner message={error} />
      <ProjectForm
        submitting={loading}
        onSubmit={async (values) => {
          setError(null);
          await handleCreate(values);
        }}
      />
    </section>
  );
}
