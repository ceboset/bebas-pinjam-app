<script>
  import { login } from "../stores/auth";
  import { fade } from "svelte/transition";

  let nim = "";
  let password = "";
  let error = "";
  let isLoading = false;
  let showPassword = false;

  async function submit() {
    if (!nim || !password) {
      error = "NIM dan Password wajib diisi";
      return;
    }
    isLoading = true;
    error = "";
    try {
      await login(nim, password);
    } catch (e) {
      error = "NIM atau Password salah. Silakan coba lagi.";
    } finally {
      isLoading = false;
    }
  }

  const toggleShowPassword = () => {
    showPassword = !showPassword;
  };
</script>

<div
  class="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8"
>
  <div
    class="mx-auto w-full max-w-[100%] sm:max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-10"
    in:fade={{ duration: 300 }}
  >
    <div class="text-center mb-8">
      <div class="text-5xl mb-3">📚</div>
      <h1 class="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">
        SIMPADU
      </h1>
      <p class="text-slate-500 text-sm mt-2">
        Sistem Informasi Terpadu Mahasiswa
      </p>
    </div>

    {#if error}
      <div
        class="bg-red-50 text-red-600 border border-red-100 p-3 rounded-xl text-sm mb-6 flex items-center gap-2"
        transition:fade
      >
        <span>⚠️</span>
        {error}
      </div>
    {/if}

    <form on:submit|preventDefault={submit} class="space-y-6">
      <div class="form-group">
        <label
          for="nim"
          class="block text-sm font-semibold text-slate-700 mb-2"
        >
          Nomor Induk Mahasiswa (NIM)
        </label>
        <div class="relative group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
            >👤</span
          >
          <input
            id="nim"
            type="text"
            placeholder="Masukkan NIM Anda"
            bind:value={nim}
            class="block w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-base"
          />
        </div>
      </div>

      <div class="form-group">
        <label
          for="password"
          class="block text-sm font-semibold text-slate-700 mb-2"
        >
          Password SLiMS
        </label>
        <div class="relative group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
            >🔒</span
          >
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            value={password}
            on:input={(e) => (password = e.target.value)}
            class="block w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-base"
          />
          <button
            type="button"
            on:click={toggleShowPassword}
            class="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-xl opacity-60 hover:opacity-100"
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        class="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-3 disabled:bg-slate-300"
      >
        {#if isLoading}
          <div
            class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
          ></div>
          <span>Memverifikasi...</span>
        {:else}
          <span>Masuk ke Dashboard</span>
        {/if}
      </button>
    </form>

    <div class="mt-8 text-center">
      <p class="text-xs text-slate-400">
        Gunakan akun keanggotaan perpustakaan (SLiMS) untuk login.
      </p>
    </div>
  </div>
</div>

<style>
  /* Global body tetap diperlukan jika belum ada di file CSS utama */
  :global(body) {
    margin: 0;
    font-family: "Inter", sans-serif;
  }
</style>
