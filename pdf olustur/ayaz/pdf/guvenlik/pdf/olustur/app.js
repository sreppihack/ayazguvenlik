(function () {
  // ---- Ayaz Güvenlik bilgileri (ayazguvenlik.com) ----
  const AYAZ = {
    ad: "Ayaz Güvenlik",
    alt: "Ve Geçiş Kontrol Sistemleri",
    tel: "0545 323 76 88",
    eposta: "info@ayazguvenlik.com",
    web: "www.ayazguvenlik.com",
    instagram: "@ayaz_guvenlik",
    adres: "Ankara / TÜRKİYE",
    hizmetler: ["Ücretsiz keşif", "Garantili ürün ve işçilik", "Kurulum sonrası destek"],
    alanlar: "Geçiş kontrol, kamera ve akıllı kamera, turnike ve bariyer, kart ve biyometrik okuyucu, kayar kapı motoru, bakım ve teknik destek"
  };
  const DEFAULT_TERMS = [
    "Fiyatlar yalnızca teklifte yazan ürün ve işleri kapsar; ek talepler ayrıca fiyatlandırılır.",
    "Enerji temini ve gerekli altyapı (kablolama yolu, elektrik) müşteriye aittir.",
    "Uzaktan izleme için internet bağlantısı ve gerekirse sabit IP müşteri tarafından sağlanır.",
    "Yanlış kullanımdan doğan arızalar ve sonradan istenen eğitim ya da yeni kurulumlar garanti dışıdır.",
    "Teklif, geçerlilik süresi içinde onaylandığında bağlayıcıdır. Döviz ve ürün fiyatları değişebilir."
  ].join("\n");
  const STORE = "ayaz-teklif-v1";
  const $ = (id) => document.getElementById(id);
  const fields = ["firma","yetkili","tel","eposta","adres","konu","tarih","no","gecerlilik","teslimat","odeme","garanti","kdv","not","kosullar"];
  const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 2 });
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const fmtDate = (v) => { if (!v) return ""; const [y,m,d] = v.split("-"); return `${d}.${m}.${y}`; };
  const todayISO = () => new Date().toISOString().slice(0,10);
  const newNo = () => { const d = todayISO().replace(/-/g,""); return `AYZ-${d}-${String(Math.floor(Math.random()*900)+100)}`; };

  let items = [{ desc: "", qty: 1, unit: "Adet", price: 0 }];
  let logoOk = false;
  const probe = new Image(); probe.onload = () => { logoOk = true; render(); }; probe.src = "logo.png";

  // ---- kaydet / yükle ----
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify({ f: Object.fromEntries(fields.map(k => [k, $(k).value])), items })); } catch (e) {}
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE) || "null");
      if (d) { fields.forEach(k => { if (d.f[k] !== undefined) $(k).value = d.f[k]; }); if (d.items?.length) items = d.items; }
    } catch (e) {}
    if (!$("tarih").value) $("tarih").value = todayISO();
    if (!$("no").value) $("no").value = newNo();
    if (!$("kosullar").value) $("kosullar").value = DEFAULT_TERMS;
  }

  // ---- ürün satırları ----
  const UNITS = ["Adet","Metre","Set","Paket","Saat","Gün","Hizmet"];
  function renderItems() {
    $("items").innerHTML = items.map((it, i) => `
      <div class="item" data-i="${i}">
        <label class="d">Açıklama<input data-k="desc" value="${esc(it.desc)}" placeholder="Ürün / hizmet adı"></label>
        <label>Adet<input data-k="qty" type="number" min="0" step="any" value="${it.qty}"></label>
        <label>Birim<select data-k="unit">${UNITS.map(u => `<option ${u===it.unit?"selected":""}>${u}</option>`).join("")}</select></label>
        <label>Birim fiyat (₺)<input data-k="price" type="number" min="0" step="any" value="${it.price}"></label>
        <button type="button" class="del" data-del="${i}" title="Satırı sil" aria-label="Satırı sil">×</button>
      </div>`).join("");
  }
  $("items").addEventListener("input", (e) => {
    const row = e.target.closest(".item"); if (!row) return;
    const k = e.target.dataset.k, i = +row.dataset.i;
    items[i][k] = (k === "qty" || k === "price") ? (parseFloat(e.target.value) || 0) : e.target.value;
    render();
  });
  $("items").addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    items.splice(+b.dataset.del, 1);
    if (!items.length) items.push({ desc: "", qty: 1, unit: "Adet", price: 0 });
    renderItems(); render();
  });
  $("addItem").addEventListener("click", () => { items.push({ desc: "", qty: 1, unit: "Adet", price: 0 }); renderItems(); render(); });

  // ---- belge ----
  function render() {
    const v = Object.fromEntries(fields.map(k => [k, $(k).value]));
    const rows = items.filter(it => it.desc.trim() || it.price);
    const net = rows.reduce((s, it) => s + it.qty * it.price, 0);
    const rate = parseFloat(v.kdv) || 0;
    const kdv = net * rate / 100, total = net + kdv;
    const terms = v.kosullar.split("\n").map(s => s.trim()).filter(Boolean);

    const mark = logoOk
      ? `<div class="brand"><img src="logo.png" alt="${AYAZ.ad}"></div>`
      : `<div class="brand">
           <svg width="38" height="42" viewBox="0 0 38 42"><path d="M19 1 36 7v13c0 11-7 18-17 21C9 38 2 31 2 20V7z" fill="#0e8f8a"/><path d="M19 11l8 18h-4l-1.3-3.2h-7.4L13 29H9zm0 7.2-2.2 5.3h4.4z" fill="#fff"/></svg>
           <div><b>${AYAZ.ad}</b><span>${AYAZ.alt}</span></div>
         </div>`;

    const dl = (pairs) => `<dl>${pairs.filter(p => p[1]).map(p => `<dt>${p[0]}</dt><dd>${esc(p[1])}</dd>`).join("")}</dl>`;

    $("sheet").innerHTML = `
      <aside class="side">
        ${mark}
        <section><h4>Teklif</h4>${dl([
          ["Teklif no", v.no], ["Tarih", fmtDate(v.tarih)],
          ["Geçerlilik", v.gecerlilik ? v.gecerlilik + " gün" : ""]])}</section>
        <section><h4>Hazırlanan firma</h4>${dl([
          ["Firma", v.firma], ["Yetkili", v.yetkili], ["Telefon", v.tel], ["E-posta", v.eposta], ["Adres", v.adres]])}</section>
        <section><h4>Şartlar</h4>${dl([
          ["Teslimat", v.teslimat], ["Ödeme", v.odeme], ["Garanti", v.garanti]])}</section>
        <section class="push contact"><h4>İletişim</h4>
          <div>${AYAZ.tel}</div><div>${AYAZ.eposta}</div><div>${AYAZ.web}</div><div>${AYAZ.instagram}</div><div>${AYAZ.adres}</div>
        </section>
      </aside>

      <div class="main">
        <h1>Fiyat Teklifi</h1>
        <p class="sub">${esc(v.konu || "Güvenlik ve geçiş kontrol çözümleri")}</p>
        <div class="rule"></div>
        <p class="lead">Sayın ${esc(v.yetkili || "yetkili")}, talebiniz doğrultusunda hazırladığımız teklif aşağıdadır. Bize gösterdiğiniz ilgi için teşekkür ederiz.</p>

        <table class="t">
          <thead><tr><th class="n">#</th><th>Açıklama</th><th class="c">Miktar</th><th class="r">Birim fiyat</th><th class="r">Tutar</th></tr></thead>
          <tbody>${rows.map((it, i) => `<tr>
            <td class="n">${i+1}</td><td class="name">${esc(it.desc)}</td>
            <td class="c">${it.qty} ${esc(it.unit)}</td>
            <td class="r">${money.format(it.price)}</td><td class="r">${money.format(it.qty*it.price)}</td></tr>`).join("")
            || `<tr><td colspan="5" style="color:#59636f">Henüz ürün eklenmedi.</td></tr>`}</tbody>
        </table>

        <div class="totals">
          <div><span>Ara toplam</span><span>${money.format(net)}</span></div>
          <div><span>KDV %${rate}</span><span>${money.format(kdv)}</span></div>
          <div class="grand"><span>Genel toplam</span><span>${money.format(total)}</span></div>
        </div>

        ${v.not.trim() ? `<div class="blk"><h3>Not</h3><p>${esc(v.not)}</p></div>` : ""}
        ${terms.length ? `<div class="blk"><h3>Genel koşullar</h3><ul>${terms.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}

        <div class="sign"><div>Müşteri onayı<br>(kaşe / imza)</div><div>${AYAZ.ad} onayı<br>(kaşe / imza)</div></div>

        <div class="badges">${AYAZ.hizmetler.map(h => `<span>${h}</span>`).join("")}</div>
        <div class="foot">${AYAZ.ad} ${AYAZ.alt} · ${AYAZ.alanlar}.</div>
      </div>`;
    save();
  }

  // ---- olaylar ----
  fields.forEach(k => $(k).addEventListener("input", render));

  $("pdf").addEventListener("click", async () => {
    const btn = $("pdf"); btn.disabled = true; const old = btn.textContent; btn.textContent = "Hazırlanıyor…";
    const name = ($("firma").value.trim() || "Teklif").replace(/[^\wığüşöçİĞÜŞÖÇ -]+/g, "").replace(/\s+/g, "_");
    try {
      await html2pdf().set({
        margin: 0,
        filename: `Ayaz_Guvenlik_Teklif_${name}_${$("no").value}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, scrollY: 0, scrollX: 0 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"], avoid: ["tr", ".blk", ".sign", ".totals"] }
      }).from($("sheet")).save();
    } catch (e) { alert("PDF oluşturulamadı. 'Yazdır' düğmesinden 'PDF olarak kaydet' seçeneğini deneyin."); }
    btn.disabled = false; btn.textContent = old;
  });
  $("print").addEventListener("click", () => window.print());
  $("reset").addEventListener("click", () => {
    if (!confirm("Tüm form bilgileri silinsin mi?")) return;
    try { localStorage.removeItem(STORE); } catch (e) {}
    location.reload();
  });

  load(); renderItems(); render();
})();
