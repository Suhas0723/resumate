import { useState, useEffect } from "react";

export function useUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  function refresh() {
    return fetch("http://localhost:5000/api/user/me", { credentials: "include" })
      .then(r => r.json())
      .then(data => { if (data.ok) setUser(data.data); })
      .catch(() => {});
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  return { user, loading, mutateUser: setUser, refreshUser: refresh };
}
