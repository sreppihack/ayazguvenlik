// ===== DÜZENLENEBİLİR LİSTELER: firma adlarını ve açıklamaları buradan değiştirin =====
const REFS=[
 {img:"1.jpeg", name:"Referans 1", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"2.jpeg", name:"Referans 2", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"3.jpeg", name:"Referans 3", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"4.jpeg", name:"Referans 4", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"5.jpeg", name:"Referans 5", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"6.jpeg", name:"Referans 6", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"7.jpeg", name:"Referans 7", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"8.jpeg", name:"Referans 8", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"9.jpeg", name:"Referans 9", desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"10.jpeg",name:"Referans 10",desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"11.jpeg",name:"Referans 11",desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"12.jpeg",name:"Referans 12",desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"13.jpeg",name:"Referans 13",desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"},
 {img:"14.jpeg",name:"Referans 14",desc:"Verilen hizmet: Kamera ve geçiş kontrol sistemi"}
];
const BRANDS=[1,2,3,4,5,6,7].map(i=>({img:"a"+i+".jpeg",name:"Marka "+i}));
// ======================================================================================
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
$("#yr").textContent=new Date().getFullYear();

// Mobil menü
const dopen=o=>{document.body.classList.toggle("dopen",o);$("#menuBtn").setAttribute("aria-expanded",o)};
$("#menuBtn").onclick=()=>dopen(!document.body.classList.contains("dopen"));
$("#dBg").onclick=$("#dClose").onclick=()=>dopen(false);
$$("#drawer a").forEach(a=>a.addEventListener("click",()=>dopen(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")dopen(false)});

// Logo ızgaraları + referans penceresi
const modal=$("#modal");
$$(".logo-grid").forEach(g=>{
  const isRef=g.dataset.kind==="ref", list=(isRef?REFS:BRANDS).slice(0,+g.dataset.limit||99);
  g.innerHTML=list.map((x,i)=>`<${isRef?'button type="button"':'div'} class="tile rv-z ${isRef?'':'static'}" ${isRef?`data-i="${i}" aria-label="${x.name} ayrıntıları"`:''}><img src="${x.img}" alt="${x.name}" loading="lazy" onerror="this.closest('.tile').remove()"></${isRef?'button':'div'}>`).join("");
  if(isRef) g.addEventListener("click",e=>{const t=e.target.closest(".tile");if(!t)return;const r=REFS[+t.dataset.i];
    $("#mImg").src=r.img;$("#mImg").alt=r.name;$("#mName").textContent=r.name;$("#mDesc").textContent=r.desc;
    modal.classList.add("show");document.body.style.overflow="hidden";$("#mClose").focus()});
});
const closeM=()=>{modal.classList.remove("show");document.body.style.overflow=""};
$("#mClose").onclick=closeM;modal.addEventListener("click",e=>{if(e.target===modal)closeM()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeM()});

// Açılır-kapanır bölümler
$$(".acc-h").forEach(b=>b.onclick=()=>{const a=b.closest(".acc"),o=a.classList.toggle("open");b.setAttribute("aria-expanded",o)});
function openHash(){const a=location.hash&&$(location.hash);if(a&&a.classList.contains("acc")){a.classList.add("open");$(".acc-h",a).setAttribute("aria-expanded","true")}}
openHash();addEventListener("hashchange",openHash);

// Görünür olunca belirme + sayaç
const RV=".rv,.rv-l,.rv-r,.rv-z";
$$(RV).forEach(el=>{const sib=[...el.parentElement.children].filter(c=>c.matches(RV));el.style.transitionDelay=Math.min(sib.indexOf(el)*100,500)+"ms"});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);el.classList.add("in");
  setTimeout(()=>{el.classList.add("done");el.style.transitionDelay=""},1100+(parseFloat(el.style.transitionDelay)||0))}),{threshold:.1,rootMargin:"0px 0px -6% 0px"});
$$(RV).forEach(el=>io.observe(el));
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);
  const n=+e.target.dataset.count,t0=performance.now();(function f(t){const p=Math.min((t-t0)/1200,1);e.target.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});
$$("[data-count]").forEach(el=>co.observe(el));

// Üst menü: kaydırınca küçülür
const hd=$("#hdr"),sc=()=>hd.classList.toggle("fx",scrollY>44);sc();addEventListener("scroll",sc,{passive:true});

// Formlar → formsubmit.co → info@ayazguvenlik.com
const say=(el,c,m)=>{el.className="fs-st "+c;el.textContent=m};
$$(".fs-form").forEach(f=>f.addEventListener("submit",async e=>{
  e.preventDefault();
  const b=$("button",f),st=$(".fs-st",f),old=b.textContent;
  if($("[name=_honey]",f).value)return;
  b.disabled=true;b.textContent="Gönderiliyor...";
  const d={};$$("[name]",f).forEach(x=>d[x.name]=x.value);
  try{
    const r=await fetch("https://formsubmit.co/ajax/info@ayazguvenlik.com",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(d)});
    const j=await r.json();
    if(!r.ok||j.success===false||j.success==="false")throw 0;
    f.reset();say(st,"ok","Talebiniz alındı. En kısa sürede sizinle iletişime geçeceğiz.");
  }catch(_){say(st,"err","Gönderilemedi. Lütfen 0545 323 76 88 numarasını arayın veya WhatsApp'tan yazın.")}
  b.disabled=false;b.textContent=old;
}));
