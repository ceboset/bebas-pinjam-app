<script>
  export let user;
  export let logout;
</script>

<header
  class="bg-slate-900 text-white p-6 rounded-3xl mb-6 flex items-center justify-between shadow-xl"
>
  <div class="flex items-center gap-4">
    <div
      class="w-14 h-14 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg"
    >
      {user?.nama?.charAt(0)}
    </div>
    <div>
      <h2 class="font-bold text-lg leading-tight">{user?.nama}</h2>
      <p class="text-xs text-slate-400 font-medium tracking-wide">
        {user?.nim} • {user?.jurusan || "Mahasiswa"}
      </p>
    </div>
  </div>
  <button
    on:click={logout}
    class="group flex items-center gap-2 text-xs bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 px-4 py-2 rounded-xl border border-white/10 transition-all"
  >
    <span>LOGOUT</span>
  </button>
</header>
