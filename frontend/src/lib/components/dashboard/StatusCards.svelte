<script>
  export let statusPinjam;
</script>

<section
  class="bg-white border border-slate-200 rounded-3xl p-6 mb-6 shadow-sm"
>
  <h3
    class="text-[10px] font-black text-slate-400 mb-5 uppercase tracking-[0.2em]"
  >
    Verifikasi Persyaratan
  </h3>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
    <div
      class="p-4 rounded-2xl border {statusPinjam.terlambat
        ? 'bg-red-50 border-red-100'
        : 'bg-green-50 border-green-100'}"
    >
      <div class="flex justify-between items-start mb-1">
        <span class="text-xs font-bold text-slate-500 uppercase">Pinjaman</span>
        <span>{statusPinjam.terlambat ? "❌" : "✅"}</span>
      </div>
      <p class="font-black text-slate-800">
        {statusPinjam.terlambat ? "Masih Ada" : "Clear"}
      </p>
    </div>

    <div
      class="p-4 rounded-2xl border {statusPinjam.skripsiOk
        ? 'bg-green-50 border-green-100'
        : 'bg-amber-50 border-amber-100'}"
    >
      <div class="flex justify-between items-start mb-1">
        <span class="text-xs font-bold text-slate-500 uppercase">Skripsi</span>
        <span>{statusPinjam.skripsiOk ? "✅" : "⚠️"}</span>
      </div>
      <p class="font-black text-slate-800 uppercase text-sm">
        {statusPinjam.skripsiStatus}
      </p>
    </div>
  </div>
</section>
