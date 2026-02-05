<script>
  import { onMount } from "svelte";
  import { fade, slide } from "svelte/transition";
  import API from "../../api";

  // export let user;
  export let onNext;
  export let onBack;
  export let isSaving;
  export let isLocked = false; // Prop untuk mengunci input

  export let selectedBook1 = null;
  export let selectedBook2 = null;

  let allBooks = [];
  let searchQuery1 = "";
  let searchQuery2 = "";
  let showResults1 = false;
  let showResults2 = false;
  let isLoading = true;

  // Jika data sudah ada (isLocked), sinkronkan teks pencarian dengan judul buku
  $: if (isLocked && selectedBook1) searchQuery1 = selectedBook1.judul;
  $: if (isLocked && selectedBook2) searchQuery2 = selectedBook2.judul;

  onMount(async () => {
    isLoading = true;
    try {
      const res = await API("/api/book/available");
      if (res.success) {
        allBooks = res.data;
      }
    } catch (err) {
      console.error("Error memuat buku:", err);
    } finally {
      isLoading = false;
    }
  });

  $: filtered1 =
    searchQuery1.length > 0 && !isLocked
      ? allBooks
          .filter(
            (b) =>
              b.judul.toLowerCase().includes(searchQuery1.toLowerCase()) &&
              b.id !== selectedBook2?.id,
          )
          .slice(0, 5)
      : [];

  $: filtered2 =
    searchQuery2.length > 0 && !isLocked
      ? allBooks
          .filter(
            (b) =>
              b.judul.toLowerCase().includes(searchQuery2.toLowerCase()) &&
              b.id !== selectedBook1?.id,
          )
          .slice(0, 5)
      : [];

  function selectBook(book, num) {
    if (num === 1) {
      selectedBook1 = book;
      searchQuery1 = book.judul;
      showResults1 = false;
    } else {
      selectedBook2 = book;
      searchQuery2 = book.judul;
      showResults2 = false;
    }
  }

  const formatIDR = (val) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(val);
</script>

<div in:fade class="space-y-6">
  <div
    class="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 ring-4 ring-blue-500/5"
  >
    <h3
      class="font-bold text-lg mb-4 text-blue-800 text-left flex items-center gap-2"
    >
      <span>📚</span>
      {isLocked ? "Detail Buku Donasi" : "Pilih 2 Judul Buku Donasi"}
    </h3>

    {#if isLoading && !isLocked}
      <div class="py-10 text-center text-slate-400 animate-pulse">
        Memuat database buku...
      </div>
    {:else}
      <div class="space-y-6 text-left">
        <div class="relative">
          <label
            class="block text-xs font-bold uppercase text-slate-500 mb-1 ml-1"
          >
            Buku Pertama {#if isLocked}🔒{/if}
          </label>
          <input
            type="text"
            bind:value={searchQuery1}
            disabled={isLocked}
            on:input={() => {
              showResults1 = true;
              selectedBook1 = null;
            }}
            on:focus={() => (showResults1 = true)}
            placeholder="Cari judul buku pertama..."
            class="w-full px-4 py-3 border rounded-xl outline-none transition-all {isLocked
              ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
              : selectedBook1
                ? 'border-green-500 bg-green-50'
                : 'border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500'}"
          />

          {#if selectedBook1}
            <div
              class="mt-2 ml-1 flex justify-between items-center text-sm"
              in:slide
            >
              <span class="text-slate-500 italic">Harga:</span>
              <span class="font-bold text-emerald-600"
                >{formatIDR(selectedBook1.harga)}</span
              >
            </div>
          {/if}

          {#if !isLocked && showResults1 && filtered1.length > 0}
            <div
              class="absolute z-50 w-full bg-white border rounded-xl shadow-xl mt-1 overflow-hidden"
              in:slide
            >
              {#each filtered1 as book}
                <button
                  type="button"
                  class="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-slate-50 text-sm flex justify-between items-center"
                  on:mousedown|preventDefault={() => selectBook(book, 1)}
                >
                  <div>
                    <p class="font-bold text-slate-800">{book.judul}</p>
                    <p class="text-[10px] text-slate-500">
                      {book.pengarang} ({book.tahun})
                    </p>
                  </div>
                  <span
                    class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg"
                    >{formatIDR(book.harga)}</span
                  >
                </button>
              {/each}
            </div>
          {/if}
        </div>

        <div class="relative">
          <label
            class="block text-xs font-bold uppercase text-slate-500 mb-1 ml-1"
          >
            Buku Kedua {#if isLocked}🔒{/if}
          </label>
          <input
            type="text"
            bind:value={searchQuery2}
            disabled={isLocked}
            on:input={() => {
              showResults2 = true;
              selectedBook2 = null;
            }}
            on:focus={() => (showResults2 = true)}
            placeholder="Cari judul buku kedua..."
            class="w-full px-4 py-3 border rounded-xl outline-none transition-all {isLocked
              ? 'bg-slate-100 border-slate-200 text-slate-600 cursor-not-allowed'
              : selectedBook2
                ? 'border-green-500 bg-green-50'
                : 'border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500'}"
          />

          {#if selectedBook2}
            <div
              class="mt-2 ml-1 flex justify-between items-center text-sm"
              in:slide
            >
              <span class="text-slate-500 italic">Harga:</span>
              <span class="font-bold text-emerald-600"
                >{formatIDR(selectedBook2.harga)}</span
              >
            </div>
          {/if}

          {#if !isLocked && showResults2 && filtered2.length > 0}
            <div
              class="absolute z-50 w-full bg-white border rounded-xl shadow-xl mt-1 overflow-hidden"
              in:slide
            >
              {#each filtered2 as book}
                <button
                  type="button"
                  class="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-slate-50 text-sm flex justify-between items-center"
                  on:mousedown|preventDefault={() => selectBook(book, 2)}
                >
                  <div>
                    <p class="font-bold text-slate-800">{book.judul}</p>
                    <p class="text-[10px] text-slate-500">
                      {book.pengarang} ({book.tahun})
                    </p>
                  </div>
                  <span
                    class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg"
                    >{formatIDR(book.harga)}</span
                  >
                </button>
              {/each}
            </div>
          {/if}
        </div>

        {#if selectedBook1 || selectedBook2}
          <div
            class="bg-blue-50 p-4 rounded-xl border border-blue-100 mt-4"
            in:fade
          >
            <div
              class="flex justify-between items-center text-sm font-bold text-blue-800"
            >
              <span>TOTAL NILAI DONASI:</span>
              <span class="text-lg"
                >{formatIDR(
                  (selectedBook1?.harga || 0) + (selectedBook2?.harga || 0),
                )}</span
              >
            </div>
            {#if !isLocked}
              <p class="text-[10px] text-blue-400 mt-1 italic">
                *Data akan disimpan dan stok buku dikunci setelah klik lanjut.
              </p>
            {/if}
          </div>
        {/if}

        <div class="flex gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            on:click={onBack}
            class="flex-1 py-3 font-bold text-slate-400 hover:text-slate-600"
          >
            {isLocked ? "Kembali" : "Batal"}
          </button>

          <button
            on:click={onNext}
            disabled={!selectedBook1 || !selectedBook2 || isSaving}
            class="flex-[2] bg-blue-600 text-white py-3 rounded-xl font-bold disabled:bg-slate-300 transition-all shadow-lg active:scale-95"
          >
            {#if isSaving}
              Menyimpan Data...
            {:else if isLocked}
              Lanjut ke Upload
            {:else}
              Konfirmasi & Lanjut Upload
            {/if}
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>
