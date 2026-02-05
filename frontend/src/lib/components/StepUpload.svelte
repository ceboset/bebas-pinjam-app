<script>
  import { slide } from "svelte/transition";
  export let selectedBook1 = null;
  export let selectedBook2 = null;
  export let isSubmitting = false;
  export let onSubmit;
  export let onBack;

  let fileInput;
  let previewUrl = null;

  // GABUNGKAN SEMUA LOGIKA FILE DI SINI
  function handleFile(e) {
    const file = e.target.files[0];

    // 1. Validasi: Harus ada file
    if (!file) return;

    // 2. Validasi: Harus Gambar
    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar (JPG, PNG, atau JPEG)!");
      e.target.value = ""; // Reset input
      previewUrl = null;
      return;
    }

    // 3. Validasi: Ukuran Maksimal (misal 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar terlalu besar! Maksimal 2MB.");
      e.target.value = "";
      previewUrl = null;
      return;
    }

    // 4. Jika lolos semua, buat Preview
    previewUrl = URL.createObjectURL(file);
  }

  $: harga1 = Number(selectedBook1?.harga) || 0;
  $: harga2 = Number(selectedBook2?.harga) || 0;
  $: judul1 = selectedBook1?.judul || "Buku tidak ditemukan";
  $: judul2 = selectedBook2?.judul || "Buku tidak ditemukan";

  function handleInternalSubmit() {
    if (!fileInput.files[0]) {
      alert("Silakan pilih file dulu");
      return;
    }
    // Kirim file asli ke parent melalui props onSubmit
    onSubmit(fileInput.files[0]);
  }
</script>

<div in:slide class="space-y-6">
  <div class="bg-green-50 border border-green-200 p-6 rounded-2xl text-left">
    <h3
      class="text-green-800 font-bold flex items-center gap-2 mb-2 text-sm uppercase"
    >
      <span>✅</span> Data Donasi Disimpan
    </h3>
    <ul class="text-sm text-green-700 space-y-2">
      <li class="flex justify-between">
        <span>1. {judul1}</span>
        <span>Rp {Number(harga1).toLocaleString("id-ID")}</span>
      </li>
      <li class="flex justify-between">
        <span>2. {judul2}</span>
        <span>Rp {Number(harga2).toLocaleString("id-ID")}</span>
      </li>
      <li class="border-t pt-2 font-bold flex justify-between">
        <span>Total</span>
        <span
          >Rp {(Number(harga1) + Number(harga2)).toLocaleString("id-ID")}</span
        >
      </li>
    </ul>
  </div>

  <div
    class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 text-left"
  >
    <h3 class="font-bold text-lg mb-1">Bukti Transfer</h3>
    <p class="text-xs text-slate-500 mb-6 uppercase font-bold tracking-wider">
      Administrasi Perpustakaan
    </p>

    <input
      type="file"
      accept="image/*"
      class="hidden"
      bind:this={fileInput}
      on:change={handleFile}
    />

    <button
      on:click={() => fileInput.click()}
      class="w-full border-2 border-dashed {previewUrl
        ? 'border-blue-400 bg-blue-50/30'
        : 'border-slate-200 bg-slate-50'} rounded-2xl p-10 text-center transition-all hover:bg-blue-50"
    >
      {#if previewUrl}
        <div class="relative inline-block">
          <img
            src={previewUrl}
            alt="Preview"
            class="max-h-52 mx-auto rounded-xl shadow-md border-4 border-white mb-2"
          />
          <div
            class="absolute -top-2 -right-2 bg-blue-600 text-white rounded-full p-1 shadow-lg"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              class="w-4 h-4"
            >
              <path
                d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z"
              />
            </svg>
          </div>
        </div>
        <p class="text-xs text-blue-600 font-bold mt-2">
          Ketuk untuk mengganti file
        </p>
      {:else}
        <div
          class="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-100 text-3xl"
        >
          📸
        </div>
        <span class="text-sm font-bold text-slate-600 block"
          >Ambil Foto / Upload Bukti</span
        >
        <span class="text-xs text-slate-400 block mt-1"
          >Format JPG, PNG (Maks 2MB)</span
        >
      {/if}
    </button>

    <button
      on:click={handleInternalSubmit}
      disabled={!previewUrl || isSubmitting}
      class="w-full mt-8 bg-slate-900 hover:bg-black text-white py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 disabled:bg-slate-300 disabled:shadow-none transition-all active:scale-95"
    >
      {isSubmitting ? "Sedang Mengirim..." : "Kirim Pengajuan Sekarang"}
    </button>

    <button
      on:click={onBack}
      class="w-full mt-4 text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors uppercase tracking-widest"
    >
      Lihat Kembali Detail Buku Donasi
    </button>
  </div>
</div>
