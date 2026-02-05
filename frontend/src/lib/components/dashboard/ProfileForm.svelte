<script>
  import { onMount } from "svelte";
  export let user;
  export let onSave;
  export let isSaving;

  let tempat_lahir = "";
  let alamat = "";

  // Solusi: Isi data awal HANYA saat komponen pertama kali muncul
  onMount(() => {
    if (user) {
      tempat_lahir = user.tempat_lahir || "";
      alamat = user.alamat || "";
    }
  });

  function handleSubmit() {
    onSave({ tempat_lahir, alamat });
  }
</script>

<section
  class="bg-white border border-slate-200 rounded-3xl p-8 mb-6 shadow-sm text-left"
>
  <div class="mb-6">
    <h3 class="text-lg font-black text-slate-800">Lengkapi Profil</h3>
    <p class="text-xs text-slate-400">
      Data ini diperlukan untuk validasi berkas bebas pustaka.
    </p>
  </div>

  <form on:submit|preventDefault={handleSubmit} class="space-y-4">
    <div>
      <label
        class="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1"
        >Tempat Lahir</label
      >
      <input
        bind:value={tempat_lahir}
        class="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
        placeholder="Contoh: Jakarta"
        required
      />
    </div>

    <div>
      <label
        class="block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1"
        >Alamat Lengkap</label
      >
      <textarea
        bind:value={alamat}
        class="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
        rows="3"
        placeholder="Alamat domisili saat ini"
        required
      ></textarea>
    </div>

    <button
      type="submit"
      disabled={isSaving}
      class="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-sm hover:bg-blue-600 transition-all disabled:opacity-50"
    >
      {isSaving ? "Menyimpan..." : "Simpan & Lanjutkan"}
    </button>
  </form>
</section>
