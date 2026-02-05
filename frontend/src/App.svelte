<script>
  import Login from "./pages/Login.svelte";
  import Dashboard from "./pages/Dashboard.svelte";
  import { user, loading, loadUser } from "./stores/auth";
  import { onMount } from "svelte";

  onMount(loadUser);
</script>

{#if $loading}
  <p>Loading...</p>
{:else if $user}
  <Dashboard />
{:else}
  <Login />
{/if}
