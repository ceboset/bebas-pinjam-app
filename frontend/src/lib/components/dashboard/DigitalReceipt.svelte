<script>
  export let payment;
  export let selectedBook1;
  export let selectedBook2;

  $: total = (
    Number(selectedBook1?.harga || 0) + Number(selectedBook2?.harga || 0)
  ).toLocaleString("id-ID");
</script>

<div
  class="bg-white border-2 border-slate-200 rounded-3xl overflow-hidden shadow-xl ring-8 ring-slate-50"
>
  <div class="bg-slate-900 p-4 text-white flex justify-between items-center">
    <div class="flex items-center gap-2">
      <div class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
      <span class="text-[10px] font-black uppercase tracking-widest"
        >Digital Receipt</span
      >
    </div>
    <span
      class="text-[10px] font-bold px-3 py-1 rounded-full {payment.status ===
      'pending'
        ? 'bg-amber-500'
        : 'bg-green-500'} uppercase"
    >
      {payment.status}
    </span>
  </div>

  <div class="p-6">
    <div class="bg-slate-50 p-5 rounded-2xl mb-5 border border-slate-100">
      <p
        class="text-[10px] font-black text-blue-600 uppercase mb-3 tracking-tighter"
      >
        Donasi Buku Pilihan
      </p>
      <ul class="space-y-2">
        <li class="text-sm font-bold flex items-start gap-2 text-slate-700">
          <span class="text-blue-400">1</span>
          {selectedBook1?.judul}
        </li>
        <li class="text-sm font-bold flex items-start gap-2 text-slate-700">
          <span class="text-blue-400">2</span>
          {selectedBook2?.judul}
        </li>
      </ul>
    </div>

    <div
      class="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-white shadow-sm"
    >
      <div class="flex items-center gap-4">
        <div
          class="group relative w-14 h-14 rounded-xl overflow-hidden border-2 border-slate-100 bg-slate-200"
        >
          <img
            src={`http://localhost:3000/uploads/bukti_transfer/${payment.proof_path}`}
            alt="Bukti"
            class="w-full h-full object-cover"
            on:error={(e) =>
              (e.target.src = "https://via.placeholder.com/150?text=No+Image")}
          />
        </div>
        <div>
          <p
            class="text-[10px] font-black text-slate-400 uppercase tracking-tighter"
          >
            Bukti Transfer
          </p>
          <button
            on:click={() =>
              window.open(
                `http://localhost:3000/uploads/bukti_transfer/${payment.proof_path}`
              )}
            class="text-xs font-bold text-blue-600">Review Full Image</button
          >
        </div>
      </div>
      <div class="text-right">
        <p
          class="text-[10px] font-black text-slate-400 uppercase leading-none mb-1"
        >
          Total
        </p>
        <p class="text-sm font-black text-slate-800">Rp{total}</p>
      </div>
    </div>
  </div>
</div>
