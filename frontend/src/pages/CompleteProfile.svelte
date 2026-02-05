<script>
  import API from "../api";
  import { loadUser } from "../stores/auth";

  let tempat_lahir = "";
  let alamat = "";

  async function submit() {
    await API("/auth/update-profile", {
      method: "POST",
      body: JSON.stringify({ tempat_lahir, alamat }),
    });

    await API("/auth/refresh-token", { method: "POST" });
    await loadUser();
  }
</script>

<h2>Lengkapi Profil</h2>

<input placeholder="Tempat Lahir" bind:value={tempat_lahir} />
<textarea placeholder="Alamat" bind:value={alamat}></textarea>

<button on:click={submit}>Simpan</button>
