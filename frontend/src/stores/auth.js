import { writable } from "svelte/store";
import API from "../api";

export const user = writable(null);
export const loading = writable(true);

export async function loadUser() {
  loading.set(true);
  try {
    const res = await API("/auth/me");
    user.set(res.user);
  } catch {
    user.set(null);
  }
  loading.set(false);
}

export async function login(member_id, password) {
  await API("/auth/slims-login", {
    method: "POST",
    body: JSON.stringify({ member_id, password }),
  });
  await loadUser();
}

export async function logout() {
  await API("/auth/logout", { method: "POST" });
  user.set(null);
}
