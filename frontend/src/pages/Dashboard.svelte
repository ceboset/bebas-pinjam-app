<!-- <script>
  import { user, logout } from "../stores/auth";
  import API from "../api";
  import { onMount } from "svelte";
  import { fade, slide } from "svelte/transition";

  import StepDonasi from "../lib/components/StepDonasi.svelte";
  import StepUpload from "../lib/components/StepUpload.svelte";
  import LoanTable from "../lib/components/LoanTable.svelte";

  // State Management
  let isSaving = false;
  let isSubmitting = false;
  let isLoadingLoan = true;
  let loaded = false;

  // Navigation State
  let currentAction = null;

  // Data State
  let alamat = "";
  let selectedBook1 = null;
  let selectedBook2 = null;
  let dataDonasiTerpilih = null;
  let statusPinjam = {
    terlambat: false,
    jumlah: 0,
    skripsiOk: false,
    skripsiStatus: "Memuat...",
    data: [],
    payment: null,
  };

  onMount(fetchLoanStatus);

  $: if ($user && !loaded) {
    alamat = $user.alamat || "";
    loaded = true;
  }

  $: canSubmit =
    !statusPinjam.terlambat &&
    statusPinjam.skripsiOk &&
    !$user.profileIncomplete;

  async function fetchLoanStatus() {
    isLoadingLoan = true;
    try {
      const res = await API("/auth/loan-status");
      if (res.success) {
        statusPinjam = res;
        if (res.dataDonasi?.length >= 2) {
          [selectedBook1, selectedBook2] = res.dataDonasi;
          dataDonasiTerpilih = res.dataDonasi;
        }
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      isLoadingLoan = false;
    }
  }

  function handleStartSubmission() {
    if (canSubmit) currentAction = dataDonasiTerpilih ? "upload" : "donasi";
  }

  async function handleNextStep() {
    if (dataDonasiTerpilih) return (currentAction = "upload");

    isSaving = true;
    try {
      const res = await API("/donations/submit", {
        method: "POST",
        body: JSON.stringify({
          nim: $user.nim,
          book_id_1: selectedBook1.id,
          book_id_2: selectedBook2.id,
        }),
      });
      if (res.success) {
        dataDonasiTerpilih = [selectedBook1, selectedBook2];
        currentAction = "upload";
      }
    } finally {
      isSaving = false;
    }
  }

  async function handleFinalSubmit(file) {
    isSubmitting = true;
    const formData = new FormData();
    formData.append("proof", file);
    formData.append(
      "amount",
      (selectedBook1?.harga || 0) + (selectedBook2?.harga || 0)
    );

    try {
      const token = localStorage.getItem("token");
      const res = await API("/payments", {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.success) {
        alert("Pengajuan berhasil dikirim!");
        currentAction = null;
        fetchLoanStatus();
      }
    } finally {
      isSubmitting = false;
    }
  }
</script>

<div class="min-h-screen bg-slate-50 py-8 px-4 font-sans text-slate-900">
  <div class="max-w-2xl mx-auto">
    <header
      class="bg-slate-900 text-white p-6 rounded-3xl mb-6 flex items-center justify-between shadow-xl"
      in:fade
    >
      <div class="flex items-center gap-4">
        <div
          class="w-14 h-14 bg-gradient-to-tr from-blue-600 to-blue-400 rounded-2xl flex items-center justify-center text-xl font-black shadow-lg"
        >
          {$user?.nama?.charAt(0)}
        </div>
        <div>
          <h2 class="font-bold text-lg leading-tight">{$user?.nama}</h2>
          <p class="text-xs text-slate-400 font-medium tracking-wide">
            {$user?.nim} • {$user?.jurusan || "Mahasiswa"}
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

    <main>
      {#if isLoadingLoan}
        <div
          class="h-64 bg-white rounded-3xl border border-slate-200 flex flex-col items-center justify-center gap-3 shadow-sm"
        >
          <div
            class="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
          ></div>
          <p class="text-slate-400 text-sm font-medium">
            Menyinkronkan data...
          </p>
        </div>
      {:else if currentAction === null}
        <div in:fade>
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
                class="p-4 rounded-2xl border transition-colors {statusPinjam.terlambat
                  ? 'bg-red-50 border-red-100'
                  : 'bg-green-50 border-green-100'}"
              >
                <div class="flex justify-between items-start mb-1">
                  <span class="text-xs font-bold text-slate-500 uppercase"
                    >Pinjaman</span
                  >
                  <span>{statusPinjam.terlambat ? "❌" : "✅"}</span>
                </div>
                <p class="font-black text-slate-800">
                  {statusPinjam.terlambat ? "Masih Ada" : "Clear"}
                </p>
              </div>

              <div
                class="p-4 rounded-2xl border transition-colors {statusPinjam.skripsiOk
                  ? 'bg-green-50 border-green-100'
                  : 'bg-amber-50 border-amber-100'}"
              >
                <div class="flex justify-between items-start mb-1">
                  <span class="text-xs font-bold text-slate-500 uppercase"
                    >Skripsi</span
                  >
                  <span>{statusPinjam.skripsiOk ? "✅" : "⚠️"}</span>
                </div>
                <p class="font-black text-slate-800 uppercase text-sm">
                  {statusPinjam.skripsiStatus}
                </p>
              </div>
            </div>
          </section>

          {#if statusPinjam.terlambat}
            <div class="mb-6" in:slide>
              <LoanTable data={statusPinjam.data} />
            </div>
          {/if}

          {#if statusPinjam.payment}
            <div
              in:slide
              class="bg-white border-2 border-slate-200 rounded-3xl overflow-hidden shadow-xl ring-8 ring-slate-50"
            >
              <div
                class="bg-slate-900 p-4 text-white flex justify-between items-center"
              >
                <div class="flex items-center gap-2">
                  <div
                    class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"
                  ></div>
                  <span class="text-[10px] font-black uppercase tracking-widest"
                    >Digital Receipt</span
                  >
                </div>
                <span
                  class="text-[10px] font-bold px-3 py-1 rounded-full {statusPinjam
                    .payment.status === 'pending'
                    ? 'bg-amber-500'
                    : 'bg-green-500'} uppercase"
                >
                  {statusPinjam.payment.status}
                </span>
              </div>

              <div class="p-6">
                <div
                  class="bg-slate-50 p-5 rounded-2xl mb-5 border border-slate-100"
                >
                  <p
                    class="text-[10px] font-black text-blue-600 uppercase mb-3 tracking-tighter"
                  >
                    Donasi Buku Pilihan
                  </p>
                  <ul class="space-y-2">
                    <li
                      class="text-sm font-bold flex items-start gap-2 text-slate-700"
                    >
                      <span class="text-blue-400">01</span>
                      {selectedBook1?.judul}
                    </li>
                    <li
                      class="text-sm font-bold flex items-start gap-2 text-slate-700"
                    >
                      <span class="text-blue-400">02</span>
                      {selectedBook2?.judul}
                    </li>
                  </ul>
                </div>

                <div
                  class="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-white shadow-sm"
                >
                  <div class="flex items-center gap-4">
                    <div
                      class="group relative w-14 h-14 rounded-xl overflow-hidden border-2 border-slate-100 shadow-inner bg-slate-200"
                    >
                      <img
                        src={`http://localhost:3000/uploads/bukti_transfer/${statusPinjam.payment.proof_path}`}
                        alt="Bukti"
                        class="w-full h-full object-cover transition-transform group-hover:scale-110"
                        on:error={(e) =>
                          (e.target.src =
                            "https://via.placeholder.com/150?text=No+Image")}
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
                            `http://localhost:3000/uploads/bukti_transfer/${statusPinjam.payment.proof_path}`
                          )}
                        class="text-xs font-bold text-blue-600 hover:text-blue-800"
                        >Review Full Image</button
                      >
                    </div>
                  </div>
                  <div class="text-right">
                    <p
                      class="text-[10px] font-black text-slate-400 uppercase leading-none mb-1"
                    >
                      Total
                    </p>
                    <p class="text-sm font-black text-slate-800">
                      Rp{(
                        Number(selectedBook1?.harga || 0) +
                        Number(selectedBook2?.harga || 0)
                      ).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          {:else}
            <button
              on:click={handleStartSubmission}
              disabled={!canSubmit}
              class="group w-full p-8 rounded-[2rem] border-2 flex flex-col items-center gap-4 transition-all duration-300
              {!canSubmit
                ? 'bg-slate-100 border-slate-200 grayscale cursor-not-allowed opacity-60'
                : 'bg-white border-blue-100 hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1 active:scale-[0.98]'}"
            >
              <div
                class="w-20 h-20 rounded-3xl bg-slate-50 flex items-center justify-center text-4xl group-hover:rotate-12 transition-transform"
              >
                {dataDonasiTerpilih ? "📁" : "📄"}
              </div>
              <div class="text-center">
                <span class="block text-xl font-black text-slate-800">
                  {dataDonasiTerpilih
                    ? "Lanjutkan Pengajuan"
                    : "Ajukan Bebas Pinjam"}
                </span>
                {#if !canSubmit}
                  <span
                    class="text-[10px] font-bold text-red-400 uppercase tracking-widest mt-2 block"
                    >Lengkapi syarat di atas</span
                  >
                {/if}
              </div>
            </button>
          {/if}
        </div>
      {:else if currentAction === "donasi"}
        <div in:slide>
          <StepDonasi
            user={$user}
            {alamat}
            {isSaving}
            bind:selectedBook1
            bind:selectedBook2
            isLocked={dataDonasiTerpilih !== null}
            onNext={handleNextStep}
            onBack={() => (currentAction = null)}
          />
        </div>
      {:else if currentAction === "upload"}
        <div in:slide>
          <StepUpload
            {selectedBook1}
            {selectedBook2}
            {isSubmitting}
            onBack={() => (currentAction = "donasi")}
            onSubmit={handleFinalSubmit}
          />
        </div>
      {/if}
    </main>
  </div>
</div> -->

<script>
  import { user, logout, loadUser } from "../stores/auth";
  import API from "../api";
  import { onMount } from "svelte";
  import { fade, slide } from "svelte/transition";

  // Sub-komponen (Pastikan file ini ada di folder terkait)
  import Header from "../lib/components/dashboard/Header.svelte";
  import StatusCards from "../lib/components/dashboard/StatusCards.svelte";
  import DigitalReceipt from "../lib/components/dashboard/DigitalReceipt.svelte";
  import ProfileForm from "../lib/components/dashboard/ProfileForm.svelte";

  // Komponen Umum
  import StepDonasi from "../lib/components/StepDonasi.svelte";
  import StepUpload from "../lib/components/StepUpload.svelte";
  import LoanTable from "../lib/components/LoanTable.svelte";

  // --- STATE MANAGEMENT ---
  let isLoadingLoan = true;
  let isSavingProfile = false;
  let isSavingDonation = false;
  let isSubmittingPayment = false;

  let showSuccessToast = false;
  let toastMessage = "";

  // Navigation: null (dashboard), 'donasi', 'upload'
  let currentAction = null;

  // Data State
  let alamat = "";
  let tempat_lahir = "";
  let isInitialized = false; // Untuk mencegah overwrite input user
  let selectedBook1 = null;
  let selectedBook2 = null;
  let dataDonasiTerpilih = null;

  let statusPinjam = {
    terlambat: false,
    skripsiOk: false,
    skripsiStatus: "Memuat...",
    data: [],
    payment: null,
  };

  $: if (user && !isInitialized) {
    tempat_lahir = user.tempat_lahir || "";
    alamat = user.alamat || "";
    if (user.tempat_lahir || user.alamat) {
      isInitialized = true;
    }
  }

  // Cek apakah syarat terpenuhi (Tidak telat, skripsi ok, profil lengkap)
  $: canSubmit =
    !statusPinjam.terlambat &&
    statusPinjam.skripsiOk &&
    !$user.profileIncomplete;

  // --- FUNCTIONS ---
  onMount(fetchLoanStatus);

  async function fetchLoanStatus() {
    isLoadingLoan = true;
    try {
      const res = await API("/auth/loan-status");
      if (res.success) {
        statusPinjam = res;
        // Jika user sudah pernah pilih buku tapi belum bayar, siapkan datanya
        if (res.dataDonasi?.length >= 2) {
          selectedBook1 = res.dataDonasi[0];
          selectedBook2 = res.dataDonasi[1];
          dataDonasiTerpilih = res.dataDonasi;
        }
      }
    } catch (err) {
      console.error("Fetch status error:", err);
    } finally {
      isLoadingLoan = false;
    }
  }

  async function handleSaveProfile(profileData) {
    isSavingProfile = true;
    try {
      const res = await API("/auth/update-profile", {
        method: "POST",
        body: JSON.stringify(profileData),
      });
      if (res.success) {
        await loadUser();
        // GANTI alert() DENGAN INI:
        triggerToast("Profil berhasil diperbarui!");
      }
    } finally {
      isSavingProfile = false;
    }
  }

  function handleStartSubmission() {
    if (!canSubmit) return;
    // Jika sudah ada buku yang dipilih, lompat ke upload. Jika belum, ke pilih buku.
    currentAction = dataDonasiTerpilih ? "upload" : "donasi";
  }

  async function handleNextStep() {
    if (dataDonasiTerpilih) {
      currentAction = "upload";
      return;
    }

    isSavingDonation = true;
    try {
      const res = await API("/donations/submit", {
        method: "POST",
        body: JSON.stringify({
          nim: $user.nim,
          book_id_1: selectedBook1.id,
          book_id_2: selectedBook2.id,
        }),
      });
      if (res.success) {
        dataDonasiTerpilih = [selectedBook1, selectedBook2];
        currentAction = "upload";
      }
    } finally {
      isSavingDonation = false;
    }
  }

  async function handleFinalSubmit(file) {
    isSubmittingPayment = true;
    const formData = new FormData();
    formData.append("proof", file);
    formData.append(
      "amount",
      (selectedBook1?.harga || 0) + (selectedBook2?.harga || 0)
    );

    try {
      const token = localStorage.getItem("token");
      const res = await API("/payments", {
        method: "POST",
        body: formData,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.success) {
        alert("Pengajuan berhasil dikirim!");
        currentAction = null;
        await fetchLoanStatus();
      }
    } finally {
      isSubmittingPayment = false;
    }
  }

  function triggerToast(msg) {
    toastMessage = msg;
    showSuccessToast = true;
    // Hilang otomatis setelah 3 detik
    setTimeout(() => {
      showSuccessToast = false;
    }, 3000);
  }
</script>

<div class="min-h-screen bg-slate-50 py-8 px-4 font-sans text-slate-900">
  <div class="max-w-2xl mx-auto">
    <Header user={$user} {logout} />

    <main>
      {#if isLoadingLoan}
        <div
          class="h-64 bg-white rounded-3xl border border-slate-200 flex flex-col items-center justify-center gap-3 shadow-sm"
        >
          <div
            class="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
          ></div>
          <p class="text-slate-400 text-sm font-medium">
            Menyinkronkan data...
          </p>
        </div>
      {:else if currentAction === null}
        <div in:fade>
          {#if $user.profileIncomplete}
            <ProfileForm
              user={$user}
              isSaving={isSavingProfile}
              onSave={handleSaveProfile}
            />
          {/if}

          <StatusCards {statusPinjam} />

          {#if statusPinjam.terlambat}
            <div class="mb-6" in:slide>
              <LoanTable data={statusPinjam.data} />
            </div>
          {/if}

          {#if statusPinjam.payment}
            <DigitalReceipt
              payment={statusPinjam.payment}
              {selectedBook1}
              {selectedBook2}
            />
          {:else}
            <button
              on:click={handleStartSubmission}
              disabled={!canSubmit}
              class="group w-full p-8 rounded-[2rem] border-2 flex flex-col items-center gap-4 transition-all duration-300
              {!canSubmit
                ? 'bg-slate-100 border-slate-200 grayscale cursor-not-allowed opacity-60'
                : 'bg-white border-blue-100 hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1 active:scale-[0.98]'}"
            >
              <div
                class="w-20 h-20 rounded-3xl bg-slate-50 flex items-center justify-center text-4xl group-hover:rotate-12 transition-transform"
              >
                {dataDonasiTerpilih ? "📁" : "📄"}
              </div>
              <div class="text-center">
                <span class="block text-xl font-black text-slate-800">
                  {dataDonasiTerpilih
                    ? "Lanjutkan Pengajuan"
                    : "Ajukan Bebas Pinjam"}
                </span>
                {#if !canSubmit}
                  <span
                    class="text-[10px] font-bold text-red-400 uppercase tracking-widest mt-2 block"
                  >
                    Lengkapi syarat di atas
                  </span>
                {/if}
              </div>
            </button>
          {/if}
        </div>
      {:else if currentAction === "donasi"}
        <div in:slide>
          <StepDonasi
            user={$user}
            {alamat}
            isSaving={isSavingDonation}
            bind:selectedBook1
            bind:selectedBook2
            isLocked={dataDonasiTerpilih !== null}
            onNext={handleNextStep}
            onBack={() => (currentAction = null)}
          />
        </div>
      {:else if currentAction === "upload"}
        <div in:slide>
          <StepUpload
            {selectedBook1}
            {selectedBook2}
            isSubmitting={isSubmittingPayment}
            onBack={() => (currentAction = "donasi")}
            onSubmit={handleFinalSubmit}
          />
        </div>
      {/if}
    </main>
  </div>
</div>
