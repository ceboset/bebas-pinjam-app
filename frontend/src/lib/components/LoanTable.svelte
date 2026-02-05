<script>
  import { slide } from "svelte/transition";

  // Menerima data array buku dari parent component
  export let data = [];
</script>

{#if data.length > 0}
  <div class="mt-6 mb-6 space-y-3" transition:slide>
    <div
      class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm"
    >
      <table class="w-full text-left text-sm">
        <thead
          class="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold"
        >
          <tr>
            <th class="px-4 py-3">Judul Buku</th>
            <th class="px-4 py-3 text-right">Terlambat</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          {#each data as buku}
            <tr>
              <td class="px-4 py-3">
                <p class="font-medium text-slate-800 line-clamp-1">
                  {buku["Judul"]}
                </p>
                <p
                  class="text-[10px] text-slate-500 uppercase tracking-tighter"
                >
                  {buku["Kode Eksemplar"]}
                </p>
              </td>
              <td class="px-4 py-3 text-right">
                <span
                  class="text-red-600 font-bold bg-red-50 px-2 py-1 rounded-lg text-xs"
                >
                  {buku["Hari Terlambat"]} Hari
                </span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
{/if}
