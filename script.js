// ===== DATA (array of object) =====
const PRODUK = [
 {id:1,nama:"Croissant Butter",kat:"Roti",emoji:"🥐",desk:"Berlapis renyah, dipanggang dengan butter segar tiap pagi.",varian:[{n:"Original",h:18000},{n:"Cokelat",h:22000},{n:"Almond",h:25000}]},
 {id:2,nama:"Roti Tawar Gandum",kat:"Roti",emoji:"🍞",desk:"Lembut, tinggi serat, cocok untuk sarapan sehat.",varian:[{n:"Setengah loaf",h:16000},{n:"Satu loaf",h:30000}]},
 {id:3,nama:"Donat Kentang",kat:"Roti",emoji:"🍩",desk:"Empuk dan lembut dengan topping pilihan.",varian:[{n:"Gula halus",h:6000},{n:"Cokelat",h:8000},{n:"Matcha",h:9000}]},
 {id:4,nama:"Bagel",kat:"Roti",emoji:"🥯",desk:"Padat dan kenyal, isi cream cheese.",varian:[{n:"Plain",h:15000},{n:"Wijen",h:17000}]},
 {id:5,nama:"Cheesecake",kat:"Kue",emoji:"🍰",desk:"Cream cheese lembut di atas dasar biskuit mentega.",varian:[{n:"Potong",h:28000},{n:"Utuh 18 cm",h:215000}]},
 {id:6,nama:"Red Velvet",kat:"Kue",emoji:"🎂",desk:"Sponge merah lembap dengan frosting keju.",varian:[{n:"Potong",h:30000},{n:"Utuh 18 cm",h:240000}]},
 {id:7,nama:"Brownies Panggang",kat:"Kue",emoji:"🍫",desk:"Fudgy, cokelat pekat, bagian atas retak tipis.",varian:[{n:"Box 6 pcs",h:55000},{n:"Box 12 pcs",h:98000}]},
 {id:8,nama:"Cupcake Vanilla",kat:"Kue",emoji:"🧁",desk:"Buttercream lembut, cocok untuk hadiah.",varian:[{n:"Satuan",h:14000},{n:"Box 6 pcs",h:78000}]},
 {id:9,nama:"Cookies Choco Chip",kat:"Kue",emoji:"🍪",desk:"Renyah di tepi, chewy di tengah.",varian:[{n:"Toples kecil",h:45000},{n:"Toples besar",h:80000}]}
];
const rupiah = n => "Rp " + n.toLocaleString("id-ID");

// ===== LOCALSTORAGE =====
function ambil(k){ try{ return JSON.parse(localStorage.getItem(k)) || []; }catch(e){ return []; } }
function simpan(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }

// ===== KERANJANG =====
function tambahKeKeranjang(id, vi, qty){
  const k = ambil("keranjang");
  let ada = null;
  for (let i=0;i<k.length;i++){ if(k[i].id===id && k[i].vi===vi){ ada=k[i]; break; } }
  if (ada) ada.qty += qty; else k.push({id:id, vi:vi, qty:qty});
  simpan("keranjang", k);
  updateBadge();
}
function updateBadge(){
  let total = 0;
  ambil("keranjang").forEach(i => total += i.qty);
  document.querySelectorAll(".badge").forEach(b => b.textContent = total);
}
function toast(pesan){
  let t = document.getElementById("toast");
  if(!t){ t=document.createElement("div"); t.id="toast"; t.className="toast"; t.setAttribute("role","status"); document.body.appendChild(t); }
  t.textContent = pesan; t.style.display = "block";
  clearTimeout(t._t); t._t = setTimeout(()=>{ t.style.display="none"; }, 1800);
}

// ===== KARTU PRODUK =====
function kartu(p){
  let opsi = "";
  p.varian.forEach((v,i) => { opsi += `<option value="${i}">${v.n} - ${rupiah(v.h)}</option>`; });
  return `<article class="card" data-id="${p.id}" data-kat="${p.kat}" data-nama="${p.nama.toLowerCase()}">
    <div class="gbr" aria-hidden="true">${p.emoji}</div>
    <h3>${p.nama}</h3><span class="kat">${p.kat}</span>
    <p class="desk">${p.desk}</p>
    <div class="harga">${rupiah(p.varian[0].h)}</div>
    <div class="baris">
      <div><label for="v${p.id}">Varian</label><select id="v${p.id}" class="pilih-varian">${opsi}</select></div>
      <div style="max-width:80px"><label for="q${p.id}">Jumlah</label><input id="q${p.id}" class="jumlah" type="number" min="1" max="50" value="1"></div>
    </div>
    <button class="btn tambah" type="button">Tambah ke keranjang</button>
  </article>`;
}
function pasangKartu(wadah, daftar){
  wadah.innerHTML = daftar.map(kartu).join("");
  wadah.addEventListener("change", e => {
    if(!e.target.classList.contains("pilih-varian")) return;
    const c = e.target.closest(".card");
    const p = PRODUK.find(x => x.id === Number(c.dataset.id));
    c.querySelector(".harga").textContent = rupiah(p.varian[e.target.value].h);
  });
  wadah.addEventListener("click", e => {
    if(!e.target.classList.contains("tambah")) return;
    const c = e.target.closest(".card");
    const id = Number(c.dataset.id);
    const vi = Number(c.querySelector(".pilih-varian").value);
    const qty = parseInt(c.querySelector(".jumlah").value, 10);
    if(isNaN(qty) || qty < 1 || qty > 50){ toast("Jumlah harus 1 sampai 50"); return; }
    tambahKeKeranjang(id, vi, qty);
    toast("Ditambahkan ke keranjang");
  });
}

// ===== HALAMAN BERANDA =====
function initBeranda(){
  pasangKartu(document.getElementById("unggulan"), PRODUK.slice(0,4));
}

// ===== HALAMAN MENU (jQuery: filter + pencarian) =====
function initMenu(){
  pasangKartu(document.getElementById("katalog"), PRODUK);
  let kategori = "Semua", kata = "";
  function saring(){
    let tampil = 0;
    $("#katalog .card").each(function(){
      const cocokKat = kategori === "Semua" || $(this).data("kat") === kategori;
      const cocokCari = String($(this).data("nama")).indexOf(kata) !== -1;
      const ok = cocokKat && cocokCari;
      $(this).toggle(ok);
      if(ok) tampil++;
    });
    $("#kosong").toggle(tampil === 0);
  }
  $(".chip").on("click", function(){
    $(".chip").removeClass("on").attr("aria-pressed","false");
    $(this).addClass("on").attr("aria-pressed","true");
    kategori = $(this).data("kat"); saring();
  });
  $("#cari").on("input", function(){ kata = $(this).val().toLowerCase().trim(); saring(); });
}

// ===== HALAMAN KERANJANG =====
const REKENING = { bank: "Seabank", nomor: "901074854691", nama: "Roti Manis" }; // ganti dengan rekening toko

function hitungTotal(){
  let total = 0;
  ambil("keranjang").forEach(i => {
    const p = PRODUK.find(x => x.id === i.id);
    total += p.varian[i.vi].h * i.qty;
  });
  return total;
}
function metodeBayar(){
  return document.querySelector('input[name="bayar"]:checked').value;
}
// Tunai: tampilkan kolom uang dan kembalian. Transfer: tampilkan rekening.
function tampilBayar(){
  const transfer = metodeBayar() === "Transfer";
  document.getElementById("kotak-transfer").hidden = !transfer;
  document.getElementById("kotak-tunai").hidden = transfer;
  hitungKembalian();
}
function hitungKembalian(){
  const info = document.getElementById("info-kembalian");
  const uang = Number(document.getElementById("uang").value);
  const total = hitungTotal();
  if(!uang || total === 0){ info.textContent = ""; return; }
  if(uang >= total) info.textContent = "Kembalian Anda: " + rupiah(uang - total);
  else info.textContent = "Uang kurang " + rupiah(total - uang);
}
function tampilKeranjang(){
  const k = ambil("keranjang");
  let html = "";
  if(k.length === 0) html = '<p class="kosong">Keranjang masih kosong. <a href="menu.html">Lihat menu</a></p>';
  k.forEach((i, idx) => {
    const p = PRODUK.find(x => x.id === i.id), v = p.varian[i.vi];
    html += `<div class="item"><div class="e" aria-hidden="true">${p.emoji}</div>
      <div><strong>${p.nama}</strong><br><small>${v.n} - ${rupiah(v.h)}</small><br>
      <span class="qty"><button type="button" data-aksi="kurang" data-i="${idx}" aria-label="Kurangi">-</button><b>${i.qty}</b><button type="button" data-aksi="tambah" data-i="${idx}" aria-label="Tambah">+</button></span>
      <button type="button" class="hapus" data-aksi="hapus" data-i="${idx}">Hapus</button></div>
      <div class="sb"><strong>${rupiah(v.h * i.qty)}</strong></div></div>`;
  });
  document.getElementById("daftar").innerHTML = html;
  document.getElementById("r-total").textContent = rupiah(hitungTotal());
  hitungKembalian();
  updateBadge();
}
function tampilError(id, teks){
  document.getElementById("e-" + id).textContent = teks;
  document.getElementById(id).classList.toggle("salah", teks !== "");
}
function cekForm(){
  const nama = document.getElementById("nama").value.trim();
  const hp = document.getElementById("hp").value.trim();
  const alamat = document.getElementById("alamat").value.trim();
  let ok = true;
  if(nama.length < 3){ tampilError("nama", "Nama minimal 3 karakter."); ok = false; } else tampilError("nama", "");
  if(!/^08[0-9]{8,11}$/.test(hp)){ tampilError("hp", "Nomor HP harus diawali 08 dan 10-13 digit."); ok = false; } else tampilError("hp", "");
  if(alamat.length < 10){ tampilError("alamat", "Alamat minimal 10 karakter."); ok = false; } else tampilError("alamat", "");
  // uang wajib diisi dan cukup, hanya jika bayar tunai
  if(metodeBayar() === "Tunai" && Number(document.getElementById("uang").value) < hitungTotal()){
    tampilError("uang", "Uang yang dibayarkan kurang dari total."); ok = false;
  } else tampilError("uang", "");
  return ok;
}
function initKeranjang(){
  document.getElementById("rekening").textContent =
    REKENING.bank + " " + REKENING.nomor + " a.n. " + REKENING.nama;
  tampilKeranjang();
  tampilBayar();

  document.getElementById("daftar").addEventListener("click", e => {
    const aksi = e.target.dataset.aksi;
    if(!aksi) return;
    const k = ambil("keranjang"), i = Number(e.target.dataset.i);
    if(aksi === "tambah") k[i].qty++;
    if(aksi === "kurang") k[i].qty--;
    if(aksi === "hapus") k[i].qty = 0;
    simpan("keranjang", k.filter(x => x.qty > 0));
    tampilKeranjang();
  });
  document.querySelectorAll('input[name="bayar"]').forEach(r => r.addEventListener("change", tampilBayar));
  document.getElementById("uang").addEventListener("input", hitungKembalian);

  document.getElementById("form-pesan").addEventListener("submit", e => {
    e.preventDefault();
    if(ambil("keranjang").length === 0){ toast("Keranjang masih kosong"); return; }
    if(!cekForm()) return;

    const total = hitungTotal();
    const nama = document.getElementById("nama").value.trim();
    let pesan = "Pesanan berhasil! Terima kasih, " + nama + ". Total pembayaran " + rupiah(total) + ". ";
    if(metodeBayar() === "Tunai"){
      const kembali = Number(document.getElementById("uang").value) - total;
      pesan += kembali > 0 ? "Kembalian Anda " + rupiah(kembali) + "." : "Uang pas, tidak ada kembalian.";
    } else {
      pesan += "Silakan transfer " + rupiah(total) + " ke " + REKENING.bank + " " + REKENING.nomor + " a.n. " + REKENING.nama + ".";
    }

    simpan("keranjang", []);
    e.target.reset();
    tampilBayar();
    const s = document.getElementById("sukses");
    s.hidden = false;
    s.textContent = pesan;
    tampilKeranjang();
    window.scrollTo({top: 0, behavior: "smooth"});
  });
}

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  updateBadge();
  const h = document.body.dataset.page;
  if(h === "beranda") initBeranda();
  if(h === "menu") initMenu();
  if(h === "keranjang") initKeranjang();
});