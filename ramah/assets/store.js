(() => {
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const groupKey={"عدة الحصان":"tack","ملابس وأمان الفارس":"rider","العناية والإسطبل":"care","التغذية والمكملات":"feed"};
const images={"عدة الحصان":"https://contents.mediadecathlon.com/m27397696/k%24de5cd0b9cde4fcf91f0edb2a91149661/picture.jpg","ملابس وأمان الفارس":"https://horsewellbaltic.lt/image/cache/random1544662472_69ca63c00f323-1000x1000.jpg","العناية والإسطبل":"https://smartgrooming.com/cdn/shop/articles/b47c7f9bff4cde4b1c081541c4f2fe19.png?v=1716885962","التغذية والمكملات":"https://www.calranch.com/globalassets/catalogs/product_00378_10003062_120_altimagetext_altimage_5_5.jpg?bgcolor=fff&height=516&rmode=BoxPad&width=516"};
let phone=(window.RAMAH_PHONE||"201558401661");
const grid=$("#storeGrid"),empty=$("#storeEmpty"),search=$("#storeSearch");
let products=[];
const money=n=>new Intl.NumberFormat("en-US",{maximumFractionDigits:0}).format(n)+" ج.م";
const waText=name=>"مرحبًا، أريد الاستفسار عن منتج: "+name+" من متجر أكاديمية رماح.";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function counts(){
 const meta=$$(".store-hero-meta span");
 if(meta[0]) meta[0].textContent=products.length+" منتجًا";
 const groups=new Set(products.map(p=>p.group));
 if(meta[1]) meta[1].textContent=groups.size+" أقسام";
 $$("#storeFilter .sf-chip").forEach(chip=>{
   const f=chip.dataset.filter;
   const n=f==="all"?products.length:products.filter(p=>p.group===f).length;
   const badge=chip.querySelector(".sf-n");
   if(badge) badge.textContent=n;
 });
}

function render(){
 const filter=$(".sf-chip.is-active")?.dataset.filter||"all",q=(search?.value||"").trim().toLowerCase();
 const list=products.filter(p=>(filter==="all"||groupKey[p.group]===filter)&&(!q||((p.ar+" "+(p.desc||"")+" "+p.group).toLowerCase().includes(q))));
 grid.innerHTML=list.map(p=>{
 const img=p.image||images[p.group]||images["عدة الحصان"];
 const href=p.url||("https://wa.me/"+phone+"?text="+encodeURIComponent(waText(p.ar)));
 return '<article class="store-card"><img class="store-product-image" src="'+esc(img)+'" alt="'+esc(p.ar)+'" loading="lazy">'+
   '<div class="store-card-body"><p class="store-card-category">'+esc(p.group)+'</p><h3>'+esc(p.ar)+'</h3>'+
   (p.desc?'<p class="store-card-desc">'+esc(p.desc)+'</p>':'')+
   '<p class="store-card-price">'+money(p.price)+' <small>سعر استرشادي</small></p>'+
   '<div class="store-card-actions"><a class="store-order" href="https://wa.me/'+phone+'?text='+encodeURIComponent(waText(p.ar))+'" target="_blank" rel="noopener">استفسر عبر واتساب</a>'+
   '<a class="store-source" href="'+esc(href)+'" target="_blank" rel="noopener nofollow">عرض لدى المورد ↗</a></div></div></article>';
 }).join("");
 empty.hidden=list.length>0;
 counts();
}

function useLive(list){
 products=list.filter(p=>p&&p.available!==false).map(p=>({ar:p.name||"",store:p.name||"",group:p.group||"عدة الحصان",price:Number(p.price)||0,url:p.url||"",image:p.image||"",desc:p.desc||""}));
 if(products.length){render();return true}
 return false;
}

if(window.RAMAH_PRODUCTS&&useLive(window.RAMAH_PRODUCTS)){}else{
 fetch("assets/store.json").then(r=>{if(!r.ok)throw Error("store data");return r.json()}).then(data=>{products=data;render()}).catch(()=>{empty.hidden=false;empty.textContent="تعذر تحميل المنتجات الآن. حاول تحديث الصفحة."});
}
window.addEventListener("ramah:products",e=>{ if(e.detail&&e.detail.length) useLive(e.detail); });

$$(".sf-chip").forEach(chip=>chip.addEventListener("click",()=>{$$(".sf-chip").forEach(c=>{c.classList.toggle("is-active",c===chip);c.setAttribute("aria-pressed",String(c===chip))});render()}));
search?.addEventListener("input",render);
const nav=$("#nav"),burger=$("#burger");burger?.addEventListener("click",()=>{const on=nav.classList.toggle("is-open");burger.setAttribute("aria-expanded",String(on))});
const head=$("#siteHead");const scroll=()=>head?.classList.toggle("is-scrolled",scrollY>24);scroll();addEventListener("scroll",scroll,{passive:true});
const year=$("#year");if(year)year.textContent=new Date().getFullYear();
})();
