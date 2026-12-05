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
  const LOGO_URL = "https://www.ayazguvenlik.com/logo.png";
  let logoSrc = "";          // gösterilecek logo (data URL ya da adres)
  let uploaded = "";         // kullanıcının yüklediği logo (data URL)
  let logoNote = "Logo aranıyor…";

  function toDataURL(blob) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  }
  function setLogo(src, note) { logoSrc = src; logoNote = note; $("logoStatus").textContent = note; render(); }

  async function findLogo() {
    if (uploaded) return setLogo(uploaded, "Yüklediğin logo kullanılıyor.");
    // 1) aynı klasördeki logo.png
    try {
      const r = await fetch("logo.png", { cache: "no-cache" });
      if (r.ok && (r.headers.get("content-type") || "").startsWith("image")) return setLogo(await toDataURL(await r.blob()), "logo.png dosyası kullanılıyor.");
    } catch (e) {}
    // 2) ayazguvenlik.com'dan (CORS izin veriyorsa PDF'e de girer)
    try {
      const r = await fetch(LOGO_URL, { mode: "cors" });
      if (r.ok) return setLogo(await toDataURL(await r.blob()), "Logo ayazguvenlik.com'dan alındı.");
    } catch (e) {}
    // 3) sadece ekranda göstermek için doğrudan adres
    const img = new Image();
    img.onload = () => setLogo(LOGO_URL, "Logo siteden alındı ama PDF'e girmeyebilir. Garanti olsun diye logoyu indirip yukarıdan yükle ya da klasöre logo.png olarak koy.");
    img.onerror = () => setLogo("", "Logo bulunamadı. Logoyu yukarıdan yükle ya da klasöre logo.png olarak koy.");
    img.src = LOGO_URL;
  }
  $("logoFile").addEventListener("change", (e) => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 500 / im.width), c = document.createElement("canvas");
        c.width = im.width * k; c.height = im.height * k;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        uploaded = f.type === "image/svg+xml" ? rd.result : c.toDataURL("image/png");
        save(); findLogo();
      };
      im.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
  $("logoClear").addEventListener("click", () => { uploaded = ""; $("logoFile").value = ""; save(); findLogo(); });

  // ---- kaydet / yükle ----
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify({ f: Object.fromEntries(fields.map(k => [k, $(k).value])), items, uploaded })); } catch (e) {}
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE) || "null");
      if (d) { fields.forEach(k => { if (d.f[k] !== undefined) $(k).value = d.f[k]; }); if (d.items?.length) items = d.items; uploaded = d.uploaded || ""; }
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

    const mark = logoSrc
      ? `<img src="${logoSrc}" alt="${AYAZ.ad}">`
      : `<svg width="36" height="40" viewBox="0 0 38 42"><path d="M19 1 36 7v13c0 11-7 18-17 21C9 38 2 31 2 20V7z" fill="#c8102e"/><path d="M19 11l8 18h-4l-1.3-3.2h-7.4L13 29H9zm0 7.2-2.2 5.3h4.4z" fill="#fff"/></svg>
         <div><b>${AYAZ.ad}</b><span>${AYAZ.alt}</span></div>`;

    const dl = (pairs) => `<dl>${pairs.filter(p => p[1]).map(p => `<dt>${p[0]}</dt><dd>${esc(p[1])}</dd>`).join("")}</dl>`;

    $("sheet").innerHTML = `
      <div class="hero">
        <div class="plate">${mark}</div>
        <div class="ttl">
          <h1>Fiyat Teklifi</h1>
          <p class="sub">${esc(v.konu || "Güvenlik ve geçiş kontrol çözümleri")}</p>
          <span class="tno">${esc(v.no)}</span>
        </div>
        <svg class="waves" viewBox="0 0 794 46" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <polygon points="0,46 794,4 794,46" fill="#8f0b21" opacity=".55"/>
          <polygon points="0,46 794,16 794,46" fill="#ffffff"/>
        </svg>
      </div>

      <div class="body">
        <div class="cards">
          <div class="card"><h4>Teklif bilgileri</h4>${dl([["Tarih", fmtDate(v.tarih)], ["Geçerlilik", v.gecerlilik ? v.gecerlilik + " gün" : ""], ["Teslimat", v.teslimat]])}</div>
          <div class="card"><h4>Müşteri</h4>${dl([["Firma", v.firma], ["Yetkili", v.yetkili], ["İletişim", [v.tel, v.eposta].filter(Boolean).join("  ·  ")], ["Adres", v.adres]])}</div>
          <div class="card"><h4>Şartlar</h4>${dl([["Ödeme", v.odeme], ["Garanti", v.garanti]])}</div>
        </div>

        <p class="lead">Sayın ${esc(v.yetkili || "yetkili")}, talebiniz doğrultusunda hazırladığımız teklif aşağıdadır. Bize gösterdiğiniz ilgi için teşekkür ederiz.</p>

        <table class="t">
          <thead><tr><th class="n" style="color:#fff">#</th><th>Açıklama</th><th class="c">Miktar</th><th class="r">Birim fiyat</th><th class="r">Tutar</th></tr></thead>
          <tbody>${rows.map((it, i) => `<tr>
            <td class="n">${i+1}</td><td class="name">${esc(it.desc)}</td>
            <td class="c">${it.qty} ${esc(it.unit)}</td>
            <td class="r">${money.format(it.price)}</td><td class="r"><b>${money.format(it.qty*it.price)}</b></td></tr>`).join("")
            || `<tr><td colspan="5" style="color:#6a6a73">Henüz ürün eklenmedi.</td></tr>`}</tbody>
        </table>

        <div class="totals">
          <div><span>Ara toplam</span><span>${money.format(net)}</span></div>
          <div><span>KDV %${rate}</span><span>${money.format(kdv)}</span></div>
          <div class="grand"><span>Genel toplam</span><span>${money.format(total)}</span></div>
        </div>

        ${v.not.trim() ? `<div class="blk"><h3>Not</h3><p>${esc(v.not)}</p></div>` : ""}
        ${terms.length ? `<div class="blk"><h3>Genel koşullar</h3><ul>${terms.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}

        <div class="sign"><div>Müşteri onayı<br>(kaşe / imza)</div><div>${AYAZ.ad} onayı<br>(kaşe / imza)</div></div>

        <div class="fill"></div>
        <div class="promise">${AYAZ.hizmetler.map(h => `<span>${h}</span>`).join("")}</div>
      </div>

      <div class="footer">
        <div class="l1">${AYAZ.alanlar}.</div>
        <div><b>${AYAZ.ad}</b> ${AYAZ.alt}</div>
        <div>${AYAZ.tel}  ·  ${AYAZ.eposta}  ·  ${AYAZ.web}  ·  ${AYAZ.instagram}  ·  ${AYAZ.adres}</div>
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

  load(); renderItems(); render(); findLogo();
})();
