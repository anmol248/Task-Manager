const BASE = "/api/tasks";

async function request(url, options) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export const getTasks = (priority, search) => {
  const p = new URLSearchParams();
  if (priority && priority !== "All") p.set("priority", priority);
  if (search) p.set("search", search);
  return request(`${BASE}?${p.toString()}`);
};
export const getStats = () => request(`${BASE}/stats`);
export const createTask = (body) => request(BASE, { method: "POST", body: JSON.stringify(body) });
export const updateTask = (id, body) => request(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(body) });
export const deleteTask = (id) => request(`${BASE}/${id}`, { method: "DELETE" });
