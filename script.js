const products = [
  {id:1,name:"Bika Ambon Medan",category:"Kue & Roti",price:65000,tag:"Terlaris",weight:"500 gram",image:"images/bika-ambon.jpg",description:"Kue khas Medan dengan tekstur bersarang yang lembut dan aroma harum. Cocok disajikan bersama teh atau menjadi buah tangan."},
  {id:2,name:"Bolu Gulung",category:"Kue & Roti",price:58000,tag:"Favorit",weight:"1 box",image:"images/bolu-gulung.jpg",description:"Bolu gulung lembut dengan isian manis yang pas. Pilihan sederhana untuk menemani momen bersama keluarga."},
  {id:3,name:"Keripik Pisang",category:"Camilan",price:25000,tag:"Renyah",weight:"250 gram",image:"images/keripik-pisang.jpg",description:"Irisan pisang pilihan yang diolah menjadi camilan renyah. Tersedia untuk teman perjalanan dan waktu santai."},
  {id:4,name:"Sambal Andaliman",category:"Sambal",price:35000,tag:"Khas Batak",weight:"150 gram",image:"images/sambal-andaliman.jpg",description:"Sambal terinspirasi dari andaliman, rempah khas Sumatera Utara dengan sensasi rasa yang unik dan menggugah selera."},
  {id:5,name:"Kacang Sihobuk",category:"Oleh-oleh",price:30000,tag:"Khas Tapanuli",weight:"300 gram",image:"images/kacang-sihobuk.jpg",description:"Kacang pilihan dengan cita rasa gurih untuk camilan sehari-hari atau oleh-oleh khas daerah."},
  {id:6,name:"Dodol Durian",category:"Oleh-oleh",price:40000,tag:"Pilihan lokal",weight:"250 gram",image:"images/dodol-durian.jpg",description:"Olahan manis dengan inspirasi rasa durian yang kaya. Dikemas praktis agar mudah dibawa dan dibagikan."},
  {id:7,name:"Kue Kacang",category:"Kue & Roti",price:28000,tag:"Homemade",weight:"250 gram",image:"images/kue-kacang.jpg",description:"Kue kering bertekstur lembut dan rasa kacang yang khas. Pas untuk suguhan saat berkumpul."},
  {id:8,name:"Keripik Singkong Balado",category:"Camilan",price:22000,tag:"Pedas gurih",weight:"200 gram",image:"images/keripik-balado.jpg",description:"Keripik singkong renyah dengan balutan bumbu balado. Camilan gurih dengan sentuhan pedas."}
];

const WA_NUMBER = "6282178184483"; // Ganti dengan nomor WhatsApp pemilik UMKM, gunakan format 62 tanpa tanda +.
const money = value => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryList = document.getElementById("categoryList");
const resultCount = document.getElementById("resultCount");
const emptyState = document.getElementById("emptyState");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const cartCount = document.getElementById("cartCount");
const toast = document.getElementById("toast");
let activeCategory = "Semua";
let cart = JSON.parse(localStorage.getItem("rasanusaCart") || "[]");
let toastTimer;

function renderProducts(){
  const keyword = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(product => {
    const categoryMatch = activeCategory === "Semua" || product.category === activeCategory;
    const searchMatch = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(keyword);
    return categoryMatch && searchMatch;
  });
  resultCount.textContent = `Menampilkan ${filtered.length} dari ${products.length} produk`;
  productGrid.innerHTML = filtered.map((product,index) => `
    <article class="product-card" style="animation-delay:${index*60}ms" data-id="${product.id}" tabindex="0" aria-label="Lihat detail ${product.name}">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-tag">${product.tag}</span>
        <button class="quick-add" data-add="${product.id}" aria-label="Tambah ${product.name} ke keranjang">+</button>
      </div>
      <div class="product-meta"><span>${product.category}</span><span>${product.weight}</span></div>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-bottom"><span class="product-price">${money(product.price)}</span><span class="detail-link">Lihat detail ↗</span></div>
    </article>`).join("");
  emptyState.classList.toggle("hidden", filtered.length !== 0);
  productGrid.classList.toggle("hidden", filtered.length === 0);
}

function saveCart(){
  localStorage.setItem("rasanusaCart",JSON.stringify(cart));
  renderCart();
}
function addToCart(id){
  const item = cart.find(entry => entry.id === id);
  if(item) item.quantity++;
  else cart.push({id,quantity:1});
  saveCart();
  showToast("Produk berhasil ditambahkan ke keranjang");const cb=document.getElementById("openCart");cb.classList.remove("bump");void cb.offsetWidth;cb.classList.add("bump");
}
function changeQuantity(id,amount){
  const item = cart.find(entry => entry.id === id);
  if(!item) return;
  item.quantity += amount;
  if(item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  saveCart();
}
function renderCart(){
  const totalItems = cart.reduce((sum,item)=>sum+item.quantity,0);
  const subtotal = cart.reduce((sum,item)=> {
    const product = products.find(p=>p.id===item.id);
    return sum + (product ? product.price*item.quantity : 0);
  },0);
  cartCount.textContent = totalItems;
  cartEmpty.classList.toggle("hidden",cart.length>0);
  cartFooter.classList.toggle("hidden",cart.length===0);
  cartItems.innerHTML = cart.map(item=>{
    const product=products.find(p=>p.id===item.id);
    if(!product) return "";
    return `<div class="cart-row">
      <img src="${product.image}" alt="${product.name}">
      <div><h4>${product.name}</h4><p>${money(product.price)}</p>
        <div class="quantity-controls"><button data-quantity="-1" data-id="${product.id}" aria-label="Kurangi">−</button><span>${item.quantity}</span><button data-quantity="1" data-id="${product.id}" aria-label="Tambah">+</button></div>
      </div>
      <button class="remove-item" data-remove="${product.id}" aria-label="Hapus ${product.name}">×</button>
    </div>`;
  }).join("");
  document.getElementById("cartSubtotal").textContent=money(subtotal);
}
function showCart(){
  cartDrawer.classList.add("open");overlay.classList.add("show");
  cartDrawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function hideCart(){
  cartDrawer.classList.remove("open");overlay.classList.remove("show");
  cartDrawer.setAttribute("aria-hidden","true");document.body.style.overflow="";
}
function showToast(message){
  toast.textContent=message;toast.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2300);
}
function openProduct(id){
  const product=products.find(p=>p.id===id);if(!product)return;
  document.getElementById("dialogContent").innerHTML=`
    <div class="dialog-layout">
      <img src="${product.image}" alt="${product.name}">
      <div class="dialog-info"><p class="eyebrow">${product.category.toUpperCase()} · ${product.weight.toUpperCase()}</p>
        <h2>${product.name}</h2><p>${product.description}</p>
        <div class="dialog-price">${money(product.price)}</div>
        <button class="button button-dark" data-dialog-add="${product.id}">Tambah ke keranjang <span>＋</span></button>
      </div>
    </div>`;
  document.getElementById("productDialog").showModal();
}
function checkout(){
  if(cart.length===0)return;
  const lines=cart.map(item=>{
    const p=products.find(product=>product.id===item.id);
    return `• ${p.name} (${item.quantity} x ${money(p.price)})`;
  });
  const total=cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.quantity,0);
  const message=`Halo RasaNusa, saya ingin memesan:%0A%0A${encodeURIComponent(lines.join("\n"))}%0A%0ATotal sementara: ${encodeURIComponent(money(total))}%0A%0AMohon informasi ketersediaan dan ongkirnya. Terima kasih.`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${message}`,"_blank","noopener");
}

productGrid.addEventListener("click",event=>{
  const addButton=event.target.closest("[data-add]");
  if(addButton){event.stopPropagation();addToCart(Number(addButton.dataset.add));return;}
  const card=event.target.closest(".product-card");if(card)openProduct(Number(card.dataset.id));
});
productGrid.addEventListener("keydown",event=>{
  if((event.key==="Enter"||event.key===" ")&&event.target.classList.contains("product-card")){event.preventDefault();openProduct(Number(event.target.dataset.id));}
});
categoryList.addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");if(!button)return;
  activeCategory=button.dataset.category;
  categoryList.querySelectorAll(".category-chip").forEach(chip=>chip.classList.toggle("selected",chip===button));
  renderProducts();
});
searchInput.addEventListener("input",renderProducts);
document.getElementById("openCart").addEventListener("click",showCart);
document.getElementById("closeCart").addEventListener("click",hideCart);
overlay.addEventListener("click",hideCart);
cartItems.addEventListener("click",event=>{
  const quantityButton=event.target.closest("[data-quantity]");
  const removeButton=event.target.closest("[data-remove]");
  if(quantityButton)changeQuantity(Number(quantityButton.dataset.id),Number(quantityButton.dataset.quantity));
  if(removeButton){cart=cart.filter(item=>item.id!==Number(removeButton.dataset.remove));saveCart();showToast("Produk dihapus dari keranjang");}
});
document.getElementById("checkoutButton").addEventListener("click",checkout);
document.getElementById("closeDialog").addEventListener("click",()=>document.getElementById("productDialog").close());
document.getElementById("productDialog").addEventListener("click",event=>{
  if(event.target===event.currentTarget)event.currentTarget.close();
});
document.getElementById("dialogContent").addEventListener("click",event=>{
  const button=event.target.closest("[data-dialog-add]");if(!button)return;
  addToCart(Number(button.dataset.dialogAdd));document.getElementById("productDialog").close();
});
document.getElementById("menuToggle").addEventListener("click",()=>{
  const nav=document.getElementById("mainNav");const isOpen=nav.classList.toggle("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded",String(isOpen));
});
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{
  document.getElementById("mainNav").classList.remove("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded","false");
}));
document.getElementById("contactWhatsApp").href=`https://wa.me/${WA_NUMBER}`;
document.getElementById("year").textContent=new Date().getFullYear();
document.addEventListener("keydown",event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="k"){event.preventDefault();searchInput.focus();}
  if(event.key==="Escape")hideCart();
});

renderProducts();
renderCart();

/* ===== Transisi halaman, scroll-spy & reveal ===== */
const curtain=document.getElementById("curtain"),curtainText=document.getElementById("curtainText"),header=document.querySelector(".site-header");
const labels={"#home":"Beranda","#catalog":"Katalog","#story":"Tentang Kami","#contact":"Kontak"};
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
let transitioning=false;
function goTo(hash){
  const target=document.querySelector(hash);if(!target||transitioning)return;
  if(reduceMotion){target.scrollIntoView();return;}
  transitioning=true;curtainText.textContent=labels[hash]||"";
  curtain.className="curtain in";
  setTimeout(()=>{
    document.documentElement.style.scrollBehavior="auto";
    target.scrollIntoView();history.replaceState(null,"",hash);
    curtain.className="curtain out";
    setTimeout(()=>{curtain.className="curtain";document.documentElement.style.scrollBehavior="";transitioning=false;},700);
  },950);
}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener("click",e=>{
  const h=a.getAttribute("href");if(h.length>1&&document.querySelector(h)){e.preventDefault();goTo(h);}
}));
addEventListener("scroll",()=>header.classList.toggle("scrolled",scrollY>20),{passive:true});
const navLinks=[...document.querySelectorAll(".nav-link")];
const spy=new IntersectionObserver(entries=>entries.forEach(en=>{
  if(en.isIntersecting)navLinks.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+en.target.id));
}),{rootMargin:"-45% 0px -50% 0px"});
["home","catalog","story","contact"].forEach(id=>spy.observe(document.getElementById(id)));
const revealer=new IntersectionObserver(entries=>entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add("visible");revealer.unobserve(en.target);}}),{threshold:.15});
document.querySelectorAll(".reveal").forEach(el=>revealer.observe(el));
