<script>
  let file;
  let message = "";

  async function upload() {
    const form = new FormData();
    form.append("file", file);

    const res = await fetch("/donations", {
      method: "POST",
      credentials: "include",
      body: form,
    }).then((r) => r.json());

    message = res.message || "Berhasil";
  }
</script>

<h3>Donasi Buku</h3>

<input
  type="file"
  accept=".xlsx"
  on:change={(e) => (file = e.target.files[0])}
/>
<button on:click={upload}>Upload</button>

<p>{message}</p>
