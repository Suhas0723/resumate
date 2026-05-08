const BASE = "http://localhost:5000/api";

export async function listResumes() {
  const res = await fetch(`${BASE}/resumes`, { credentials: "include" });
  return res.json();
}

export async function deleteResume(id) {
  const res = await fetch(`${BASE}/resumes/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return res.json();
}

export async function createResume(title, data) {
  const res = await fetch(`${BASE}/resumes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ title, data }),
  });
  return res.json();
}

export async function updateResume(id, title, data) {
  const res = await fetch(`${BASE}/resumes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ title, data }),
  });
  return res.json();
}

export async function fetchResume(id) {
  const res = await fetch(`${BASE}/resumes/${id}`, { credentials: "include" });
  return res.json();
}