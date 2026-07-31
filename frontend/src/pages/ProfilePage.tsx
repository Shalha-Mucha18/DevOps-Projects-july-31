import { useEffect, useState } from "react";

import { authApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import type { User } from "../types/models";

export function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const result = await authApi.me();
        setUser(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading profile..." />;
  }

  if (!user) {
    return <ErrorBanner message={error || "Profile not found"} />;
  }

  return (
    <section className="card stack narrow">
      <h1>Profile</h1>
      <ErrorBanner message={error} />
      <p>
        <strong>Name:</strong> {user.full_name}
      </p>
      <p>
        <strong>Email:</strong> {user.email}
      </p>
      <p>
        <strong>Account Created:</strong> {new Date(user.created_at).toLocaleString()}
      </p>
      <p>
        <strong>Status:</strong> {user.is_active ? "Active" : "Inactive"}
      </p>
    </section>
  );
}
