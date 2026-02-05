const BASE_URL = import.meta.env.VITE_API_URL;

export default async function API(url, options = {}) {
  const res = await fetch(BASE_URL + url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    credentials: "include",
    ...options,
  });
  if (!res.ok) {
    throw await res.json();
  }

  return res.json();
}
