/* SliceWorks — pizza chain ordering. Static front-end; all state in localStorage. */
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const money=n=>"$"+Number(n).toFixed(2);
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={
  get(k,d){try{const v=localStorage.getItem("sw_"+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("sw_"+k,JSON.stringify(v))}catch(e){}}
};
const uid=p=>p+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const stars=r=>"★★★★★".slice(0,Math.round(r))+"☆☆☆☆☆".slice(0,5-Math.round(r));
const params=new URLSearchParams(location.search);

/* ---------------- catalogue ---------------- */
const CATS=["Pizzas","Sides","Drinks","Desserts"];
const SIZES=[{id:"S",label:'Small 10"',mult:.78},{id:"M",label:'Medium 12"',mult:1},{id:"L",label:'Large 14"',mult:1.32},{id:"XL",label:'Extra Large 16"',mult:1.65}];
const CRUSTS=[{id:"classic",label:"Classic Hand-Tossed",add:0},{id:"thin",label:"Thin & Crispy",add:0},{id:"stuffed",label:"Cheese-Stuffed Crust",add:2.99},{id:"deep",label:"Deep Pan",add:1.99},{id:"gf",label:"Gluten-Free Base",add:2.49}];
const TOPPINGS=[
 {id:"pepperoni",label:"Extra Pepperoni",price:2.49,color:"#a52a1c",shape:"circle"},
 {id:"mozzarella",label:"Extra Mozzarella",price:1.99,color:"#fff3cf",shape:"blob"},
 {id:"mushroom",label:"Mushrooms",price:1.49,color:"#b99b7d",shape:"half"},
 {id:"jalapeno",label:"Jalapeños",price:1.29,color:"#2e7d4f",shape:"ring"},
 {id:"red-onion",label:"Red Onion",price:0.99,color:"#c77bb5",shape:"ring"},
 {id:"bell-pepper",label:"Bell Peppers",price:1.29,color:"#3f9e4d",shape:"strip"},
 {id:"olives",label:"Black Olives",price:1.49,color:"#2b2320",shape:"ring"},
 {id:"chicken",label:"Grilled Chicken",price:2.99,color:"#e0aa6e",shape:"chunk"},
 {id:"beef",label:"Seasoned Beef",price:2.99,color:"#7a4326",shape:"chunk"},
 {id:"sweetcorn",label:"Sweetcorn",price:0.99,color:"#f6c945",shape:"dot"},
 {id:"basil",label:"Fresh Basil",price:0.99,color:"#2f8f57",shape:"leaf"},
 {id:"chilli",label:"Red Chillies",price:1.29,color:"#d63a22",shape:"strip"}
];
const img=id=>"images/"+id+".jpg";
const MENU=[
 {id:"margherita-classic",name:"Margherita Classic",cat:"Pizzas",price:12.99,img:img(6605214),veg:1,spicy:0,rating:4.8,reviews:2314,kcal:840,tag:"Bestseller",desc:"San Marzano tomato sauce, fresh mozzarella and hand-torn basil on our 48-hour dough, finished with cold-pressed olive oil.",ing:"Tomato sauce, mozzarella, basil, olive oil"},
 {id:"pepperoni-blast",name:"Pepperoni Blast",cat:"Pizzas",price:15.49,img:img(3915857),veg:0,spicy:1,rating:4.9,reviews:4102,kcal:1120,tag:"Most ordered",desc:"Double pepperoni that crisps at the edges, mozzarella and a whisper of chilli honey over rich tomato sauce.",ing:"Double pepperoni, mozzarella, tomato sauce, chilli honey"},
 {id:"meat-feast",name:"Meat Feast Supreme",cat:"Pizzas",price:18.99,img:img(825661),veg:0,spicy:1,rating:4.7,reviews:1876,kcal:1380,tag:"",desc:"Pepperoni, seasoned beef, smoked chicken and turkey rashers piled over mozzarella with a smoky barbecue drizzle.",ing:"Pepperoni, beef, smoked chicken, turkey rashers, mozzarella, BBQ drizzle"},
 {id:"garden-veggie",name:"Garden Veggie",cat:"Pizzas",price:14.49,img:img(315755),veg:1,spicy:0,rating:4.6,reviews:1204,kcal:790,tag:"",desc:"Charred courgette, black olives, cherry tomatoes, red onion and herbs over tomato sauce and mozzarella.",ing:"Courgette, olives, cherry tomato, red onion, mozzarella, herbs"},
 {id:"prosciutto-arugula",name:"Prosciutto & Arugula",cat:"Pizzas",price:17.99,img:img(1146760),veg:0,spicy:0,rating:4.8,reviews:932,kcal:960,tag:"Chef's pick",desc:"Silky prosciutto, wild arugula and shaved parmesan added after the bake so every bite stays fresh and peppery.",ing:"Prosciutto, arugula, parmesan, mozzarella, tomato sauce"},
 {id:"veggie-supreme",name:"Veggie Supreme Heat",cat:"Pizzas",price:15.99,img:img(2619970),veg:1,spicy:1,rating:4.5,reviews:864,kcal:880,tag:"Spicy",desc:"Mushrooms, bell peppers, jalapeños, sweetcorn and red onion with a fiery tomato base and extra mozzarella.",ing:"Mushroom, peppers, jalapeño, sweetcorn, red onion, mozzarella"},
 {id:"white-garlic",name:"White Garlic & Herb",cat:"Pizzas",price:14.99,img:img(2762942),veg:1,spicy:0,rating:4.7,reviews:1108,kcal:1010,tag:"",desc:"No tomato — a roasted garlic cream base, mozzarella, parmesan and herb oil, baked until golden and bubbling.",ing:"Garlic cream, mozzarella, parmesan, herb oil"},
 {id:"burrata-basil",name:"Burrata & Basil",cat:"Pizzas",price:16.99,img:img(2471171),veg:1,spicy:0,rating:4.9,reviews:743,kcal:920,tag:"New",desc:"Blistered wood-fired crust, bright tomato sauce and a whole creamy burrata torn over the top with basil.",ing:"Burrata, tomato sauce, basil, olive oil"},
 {id:"sunrise-breakfast",name:"Sunrise Breakfast",cat:"Pizzas",price:15.49,img:img(845811),veg:0,spicy:0,rating:4.4,reviews:512,kcal:1080,tag:"",desc:"Baked egg, turkey rashers, olives and mozzarella — the all-day breakfast pizza our regulars swear by.",ing:"Egg, turkey rashers, olives, mozzarella, tomato sauce"},
 {id:"ham-cheese-melt",name:"Ham & Cheese Melt",cat:"Pizzas",price:14.99,img:img(1653877),veg:0,spicy:0,rating:4.6,reviews:1390,kcal:1040,tag:"",desc:"Smoked turkey ham folded through double mozzarella with sweetcorn and a golden, stretchy cheese pull.",ing:"Smoked turkey ham, double mozzarella, sweetcorn"},
 {id:"cheese-lovers",name:"Four Cheese Lovers",cat:"Pizzas",price:13.99,img:img(1049626),veg:1,spicy:0,rating:4.7,reviews:1688,kcal:1160,tag:"",desc:"Mozzarella, cheddar, parmesan and creamy goat cheese over tomato sauce, baked deep-pan style until molten.",ing:"Mozzarella, cheddar, parmesan, goat cheese"},
 {id:"fiery-diavola",name:"Fiery Diavola Slice",cat:"Pizzas",price:16.49,img:img(708587),veg:0,spicy:1,rating:4.8,reviews:977,kcal:1090,tag:"Extra hot",desc:"Spicy pepperoni, red chillies, jalapeños and chilli oil for people who like their pizza with a proper kick.",ing:"Spicy pepperoni, red chilli, jalapeño, chilli oil, mozzarella"},
 {id:"crispy-fries",name:"Crispy Skin-On Fries",cat:"Sides",price:5.49,img:img(1583884),veg:1,spicy:0,rating:4.6,reviews:2210,kcal:420,tag:"",desc:"Skin-on fries tossed in smoked paprika salt, served with our house garlic dip.",ing:"Potato, paprika salt, garlic dip"},
 {id:"penne-alfredo",name:"Penne Alfredo Bake",cat:"Sides",price:11.99,img:img(1438672),veg:1,spicy:0,rating:4.5,reviews:689,kcal:720,tag:"",desc:"Penne folded through parmesan cream with mushrooms, baked under a golden mozzarella top.",ing:"Penne, parmesan cream, mushroom, mozzarella"},
 {id:"greek-salad",name:"Village Greek Salad",cat:"Sides",price:8.99,img:img(1059905),veg:1,spicy:0,rating:4.7,reviews:845,kcal:310,tag:"",desc:"Tomatoes, cucumber, olives, red onion and creamy feta with oregano and lemon-olive dressing.",ing:"Tomato, cucumber, feta, olives, red onion, oregano"},
 {id:"caesar-salad",name:"Grilled Caesar Salad",cat:"Sides",price:9.49,img:img(2097090),veg:0,spicy:0,rating:4.6,reviews:733,kcal:460,tag:"",desc:"Charred romaine, shaved parmesan, sourdough croutons and our anchovy-free Caesar dressing.",ing:"Romaine, parmesan, croutons, Caesar dressing"},
 {id:"tomato-soup",name:"Roasted Tomato Soup",cat:"Sides",price:6.99,img:img(539451),veg:1,spicy:0,rating:4.5,reviews:402,kcal:280,tag:"",desc:"Slow-roasted tomatoes blended with basil and a swirl of cream, served with warm crusty bread.",ing:"Tomato, basil, cream, crusty bread"},
 {id:"chicken-skewers",name:"Chargrilled Chicken Skewers",cat:"Sides",price:10.99,img:img(106343),veg:0,spicy:1,rating:4.8,reviews:958,kcal:540,tag:"Popular",desc:"Overnight-marinated chicken skewers chargrilled to order with herb salad and chilli-lime dip.",ing:"Chicken, herb salad, chilli-lime dip"},
 {id:"chicken-wrap",name:"Smoky Chicken Wrap",cat:"Sides",price:9.99,img:img(461198),veg:0,spicy:1,rating:4.4,reviews:521,kcal:610,tag:"",desc:"Smoky grilled chicken, crunchy slaw and chipotle mayo rolled in a toasted flour wrap.",ing:"Chicken, slaw, chipotle mayo, flour wrap"},
 {id:"roast-chicken",name:"Herb Roast Chicken Plate",cat:"Sides",price:13.99,img:img(2673353),veg:0,spicy:0,rating:4.7,reviews:664,kcal:780,tag:"",desc:"Half herb-roasted chicken with pan juices and seasonal vegetables — a proper plate, pizza-night style.",ing:"Chicken, herbs, seasonal vegetables"},
 {id:"orange-juice",name:"Fresh Orange Juice",cat:"Drinks",price:4.49,img:img(96974),veg:1,spicy:0,rating:4.6,reviews:388,kcal:150,tag:"",desc:"Cold-pressed every morning from Valencia oranges. No added sugar, ever.",ing:"Valencia oranges"},
 {id:"mint-lemonade",name:"Mint Lemonade",cat:"Drinks",price:4.99,img:img(2109099),veg:1,spicy:0,rating:4.7,reviews:612,kcal:140,tag:"Refreshing",desc:"Hand-pressed lemons, fresh mint and lightly sparkling water over crushed ice.",ing:"Lemon, mint, sparkling water"},
 {id:"strawberry-shake",name:"Strawberry Milkshake",cat:"Drinks",price:6.49,img:img(3625372),veg:1,spicy:0,rating:4.8,reviews:905,kcal:480,tag:"",desc:"Real strawberries blended with vanilla gelato and topped with fresh berries.",ing:"Strawberries, vanilla gelato, milk"},
 {id:"cafe-latte",name:"Café Latte",cat:"Drinks",price:4.29,img:img(302899),veg:1,spicy:0,rating:4.5,reviews:341,kcal:190,tag:"",desc:"Double-shot espresso under velvety steamed milk, poured with latte art in store.",ing:"Espresso, steamed milk"},
 {id:"peach-iced-tea",name:"Peach Iced Tea",cat:"Drinks",price:4.79,img:img(1194030),veg:1,spicy:0,rating:4.6,reviews:429,kcal:160,tag:"",desc:"Cold-brewed black tea with peach and a slice of orange, served over ice.",ing:"Black tea, peach, orange"},
 {id:"citrus-spritz",name:"Citrus Garden Spritz",cat:"Drinks",price:5.99,img:img(338713),veg:1,spicy:0,rating:4.7,reviews:298,kcal:170,tag:"Zero proof",desc:"Blood orange, rosemary and tonic — our signature zero-proof spritz.",ing:"Blood orange, rosemary, tonic"},
 {id:"mocktail-trio",name:"Rainbow Mocktail Trio",cat:"Drinks",price:7.99,img:img(605408),veg:1,spicy:0,rating:4.6,reviews:267,kcal:390,tag:"For sharing",desc:"Three mini mocktails — berry, citrus and tropical — made for the table to share.",ing:"Berry, citrus and tropical fruit blends"},
 {id:"fudge-brownie",name:"Raspberry Fudge Brownie",cat:"Desserts",price:5.99,img:img(3026804),veg:1,spicy:0,rating:4.9,reviews:1345,kcal:450,tag:"Bestseller",desc:"Warm, dense chocolate brownie studded with raspberries and dark chocolate chips.",ing:"Dark chocolate, raspberry, butter, cocoa"},
 {id:"gelato-cups",name:"Gelato Cups (Pair)",cat:"Desserts",price:5.49,img:img(1362534),veg:1,spicy:0,rating:4.7,reviews:788,kcal:380,tag:"",desc:"Two cups of artisan gelato — strawberry and stracciatella — with sprinkles on top.",ing:"Strawberry gelato, stracciatella gelato"},
 {id:"black-forest",name:"Black Forest Slice",cat:"Desserts",price:6.99,img:img(2144200),veg:1,spicy:0,rating:4.8,reviews:654,kcal:520,tag:"",desc:"Chocolate sponge, cherries and whipped cream under dark chocolate curls.",ing:"Chocolate sponge, cherry, cream"},
 {id:"choc-strawberry-cake",name:"Chocolate Strawberry Cake",cat:"Desserts",price:6.49,img:img(1120970),veg:1,spicy:0,rating:4.7,reviews:543,kcal:540,tag:"",desc:"Layers of chocolate sponge and hazelnut cream crowned with a fresh strawberry.",ing:"Chocolate sponge, hazelnut cream, strawberry"}
];
const byId=id=>MENU.find(m=>m.id===id);
const DEALS=[
 {id:"duo-night",name:"Duo Night In",img:img(2147491),price:24.99,was:33.98,desc:"Any two medium pizzas from the classics range, made for a proper night in for two.",items:["margherita-classic","pepperoni-blast"],code:"DUO24"},
 {id:"family-feast",name:"Family Feast",img:img(4109077),price:39.99,was:54.45,desc:"Two large pizzas, crispy fries, a Greek salad and a rainbow mocktail trio for the whole table.",items:["pepperoni-blast","garden-veggie","crispy-fries","greek-salad","mocktail-trio"],code:"FAMILY40"},
 {id:"slice-and-side",name:"Slice, Side & Sip",img:img(708587),price:13.99,was:18.27,desc:"A fiery diavola, crispy fries and a mint lemonade — the solo lunch upgrade.",items:["fiery-diavola","crispy-fries","mint-lemonade"],code:"LUNCH14"},
 {id:"wood-fired-weekend",name:"Wood-Fired Weekend",img:img(905847),price:29.99,was:41.47,desc:"Burrata & basil plus prosciutto & arugula, both blistered in the wood-fired oven, with a citrus spritz.",items:["burrata-basil","prosciutto-arugula","citrus-spritz"],code:"WEEKEND30"},
 {id:"sweet-finish",name:"Sweet Finish Bundle",img:img(3026804),price:15.99,was:21.47,desc:"Raspberry fudge brownie, black forest slice and a strawberry milkshake to end the night right.",items:["fudge-brownie","black-forest","strawberry-shake"],code:"SWEET16"},
 {id:"builders-table",name:"Builder's Table",img:img(2233348),price:27.99,was:36.97,desc:"Two build-your-own medium pizzas with up to four toppings each, plus chargrilled chicken skewers.",items:["chicken-skewers"],code:"BUILD28",builder:1}
];
const LOCATIONS=[
 {id:"downtown",name:"SliceWorks Downtown",area:"Downtown",address:"214 Mercer Street, Downtown",phone:"+1 (555) 214-8801",hours:"10:00 – 23:00",open:10,close:23,rating:4.8,reviews:3120,zones:["100","101","102"]},
 {id:"riverside",name:"SliceWorks Riverside",area:"Riverside",address:"8 Quay Walk, Riverside",phone:"+1 (555) 214-8802",hours:"10:00 – 22:30",open:10,close:22.5,rating:4.7,reviews:1984,zones:["103","104"]},
 {id:"university",name:"SliceWorks University Quarter",area:"University Quarter",address:"47 College Green, University Quarter",phone:"+1 (555) 214-8803",hours:"10:00 – 00:00",open:10,close:24,rating:4.6,reviews:2651,zones:["105","106"]},
 {id:"northgate",name:"SliceWorks Northgate",area:"Northgate",address:"Unit 12, Northgate Retail Park",phone:"+1 (555) 214-8804",hours:"10:00 – 22:00",open:10,close:22,rating:4.5,reviews:1210,zones:["107","108"]},
 {id:"old-town",name:"SliceWorks Old Town",area:"Old Town",address:"3 Cobble Lane, Old Town",phone:"+1 (555) 214-8805",hours:"11:00 – 23:00",open:11,close:23,rating:4.9,reviews:1733,zones:["109","110"]},
 {id:"harbor",name:"SliceWorks Harbor Point",area:"Harbor Point",address:"Pier 4, Harbor Point",phone:"+1 (555) 214-8806",hours:"10:00 – 23:00",open:10,close:23,rating:4.7,reviews:1490,zones:["111","112"]},
 {id:"garden",name:"SliceWorks Garden District",area:"Garden District",address:"88 Willow Avenue, Garden District",phone:"+1 (555) 214-8807",hours:"10:00 – 22:30",open:10,close:22.5,rating:4.8,reviews:1105,zones:["113","114"]},
 {id:"airport-road",name:"SliceWorks Airport Road",area:"Airport Road",address:"1200 Airport Road",phone:"+1 (555) 214-8808",hours:"09:00 – 23:30",open:9,close:23.5,rating:4.4,reviews:986,zones:["115","116"]}
];
const PROMOS={
 "SLICE20":{type:"percent",value:20,min:25,label:"20% off orders over $25"},
 "FIRSTPIZZA":{type:"percent",value:30,min:15,firstOnly:1,label:"30% off your first order over $15"},
 "FREEDEL":{type:"freedel",value:0,min:30,label:"Free delivery on orders over $30"},
 "DUO24":{type:"percent",value:10,min:20,label:"Extra 10% off with Duo Night In"},
 "FAMILY40":{type:"percent",value:12,min:35,label:"Extra 12% off with Family Feast"}
};
const REVIEW_POOL=[
 {name:"Maya R.",stars:5,text:"Crust was blistered and chewy, cheese pull for days. Arrived hot in 24 minutes — this is our Friday ritual now."},
 {name:"Daniel K.",stars:5,text:"You can taste that the dough is proofed properly. Toppings generous right to the edge, no soggy middle."},
 {name:"Priya S.",stars:4,text:"Really fresh flavours and the basil actually tastes like basil. Would love a spicier option, otherwise flawless."},
 {name:"Tom H.",stars:5,text:"Ordered for the office and everyone asked where it was from. The stuffed crust is dangerously good."},
 {name:"Lena M.",stars:5,text:"Best pizza outside Naples I have had in years. The tomato sauce is bright, not sweet — exactly right."},
 {name:"Omar F.",stars:4,text:"Consistent every single time. Tracking was accurate to the minute and the driver was lovely."},
 {name:"Grace W.",stars:5,text:"Built my own with the builder and saved it — reordering my exact pizza takes ten seconds now."},
 {name:"Sam T.",stars:5,text:"SlicePoints already paid for a free side. Great pizza and the loyalty scheme actually feels generous."}
];
const TIERS=[{name:"Bronze",min:0,perk:"1 point per $1 spent"},{name:"Silver",min:300,perk:"Free side on your birthday"},{name:"Gold",min:800,perk:"Free delivery every Friday"},{name:"Platinum",min:2000,perk:"Early access to limited pizzas + free dessert monthly"}];

/* ---------------- state ---------------- */
const getCart=()=>store.get("cart",[]);
const setCart=c=>{store.set("cart",c);paintBadges()};
const cartCount=()=>getCart().reduce((a,i)=>a+i.qty,0);
const cartSubtotal=()=>getCart().reduce((a,i)=>a+i.unit*i.qty,0);
const getFavs=()=>store.get("favs",[]);
const isFav=id=>getFavs().includes(id);
function toggleFav(id){
  let f=getFavs();
  if(f.includes(id)){f=f.filter(x=>x!==id);toast("Removed from favourites")}
  else{f.push(id);toast("Saved to favourites","ok")}
  store.set("favs",f);paintBadges();
  $$("[data-fav='"+id+"']").forEach(b=>{b.classList.toggle("on",f.includes(id));b.textContent=f.includes(id)?"♥":"♡"});
}
const users=()=>store.get("users",[]);
const saveUsers=u=>store.set("users",u);
const session=()=>store.get("session",null);
const currentUser=()=>{const e=session();return e?users().find(u=>u.email===e)||null:null};
async function hashPw(salt,pw){
  const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+":"+pw));
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
const orders=()=>store.get("orders",[]);
const myOrders=()=>{const u=currentUser();return orders().filter(o=>u?o.email===u.email:o.guest).sort((a,b)=>b.placedAt-a.placedAt)};
const pointsOf=email=>store.get("points",{})[email]||0;
function addPoints(email,n){const p=store.get("points",{});p[email]=Math.max(0,(p[email]||0)+n);store.set("points",p)}
const tierOf=pts=>[...TIERS].reverse().find(t=>pts>=t.min)||TIERS[0];

function addToCart(line){
  const cart=getCart();
  const found=cart.find(i=>i.key===line.key);
  if(found)found.qty+=line.qty; else cart.push(line);
  setCart(cart);
  toast(line.name+" added to your order","ok");
}
function quickAdd(id){
  const m=byId(id);if(!m)return;
  if(m.cat==="Pizzas"){location.href="product.html?id="+id;return}
  addToCart({key:id,name:m.name,img:m.img,unit:m.price,qty:1,meta:m.cat});
}
function toast(msg,kind){
  let box=$("#toasts");if(!box){box=document.createElement("div");box.id="toasts";document.body.appendChild(box)}
  const t=document.createElement("div");t.className="toast "+(kind||"");t.textContent=msg;box.appendChild(t);
  setTimeout(()=>{t.style.opacity="0";setTimeout(()=>t.remove(),300)},3400);
}
function paintBadges(){
  const c=$("#cart-count");if(c){c.textContent=cartCount();c.style.display=cartCount()?"grid":"none"}
  const f=$("#fav-count");if(f){f.textContent=getFavs().length;f.style.display=getFavs().length?"grid":"none"}
}
function fieldError(id,msg){
  const f=$("#f-"+id);if(!f)return false;
  f.classList.add("bad");const e=f.querySelector(".err");if(e)e.textContent=msg;return false;
}
function clearErrors(){$$(".field.bad").forEach(f=>f.classList.remove("bad"))}
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const fmtDate=ts=>new Date(ts).toLocaleString(undefined,{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});

/* ---------------- chrome ---------------- */
function header(active){
  const u=currentUser();
  const links=[["menu.html","Menu"],["builder.html","Pizza Builder"],["deals.html","Deals"],["locations.html","Locations"],["about.html","Our Story"]];
  return `<div class="topbar">Free delivery on orders over $30 with code <a href="deals.html">FREEDEL</a> · 20% off over $25 with SLICE20</div>
  <header class="site"><div class="nav">
    <a class="logo" href="index.html"><span class="mark">🍕</span>Slice<em>Works</em></a>
    <nav id="main-nav">${links.map(l=>`<a href="${l[0]}" class="${active===l[0]?"on":""}">${l[1]}</a>`).join("")}</nav>
    <span class="spacer"></span>
    <button class="icon-btn" id="theme-btn" title="Toggle dark / light theme" aria-label="Toggle theme">${document.documentElement.dataset.theme==="dark"?"☀️":"🌙"}</button>
    <a class="icon-btn" href="dashboard.html?tab=favourites" title="Favourites" aria-label="Favourites">♡<span class="count" id="fav-count"></span></a>
    <a class="icon-btn" href="cart.html" title="Your order" aria-label="Cart">🛒<span class="count" id="cart-count"></span></a>
    ${u?`<a class="btn gold sm" href="dashboard.html">Hi, ${esc(u.name.split(" ")[0])}</a>`:`<a class="btn gold sm" href="login.html">Sign in</a>`}
    <button class="icon-btn burger" id="burger" aria-label="Menu">☰</button>
  </div></header>`;
}
function footer(){
  return `<footer class="site"><div class="foot">
    <div><a class="logo" href="index.html" style="color:#fff3e2"><span class="mark">🍕</span>Slice<em>Works</em></a>
      <p style="margin-top:14px;opacity:.85">Wood-fired flavour, 48-hour dough and toppings piled to the edge — across 8 neighbourhood kitchens since 2016.</p>
      <p style="margin-top:12px"><b style="color:var(--gold)">Hotline</b><br><a href="tel:+15552148800">+1 (555) 214-8800</a></p></div>
    <div><h4>Order</h4><a href="menu.html">Full menu</a><a href="builder.html">Pizza builder</a><a href="deals.html">Deals & codes</a><a href="locations.html">Locations</a><a href="tracking.html">Track my order</a></div>
    <div><h4>SliceWorks</h4><a href="about.html">Our story</a><a href="contact.html">Contact us</a><a href="faq.html">FAQ</a><a href="dashboard.html">My account</a><a href="dashboard.html?tab=points">SlicePoints</a></div>
    <div><h4>The Friday Slice</h4><p style="opacity:.85;margin-bottom:12px">One email a week: new pizzas, members-only codes and free-slice Fridays.</p>
      <form class="news-form" id="news-form"><input type="email" id="news-email" placeholder="you@example.com" aria-label="Email address"><button class="btn gold sm" type="submit">Join</button></form>
      <p class="small" style="opacity:.7;margin-top:10px">Open daily from 10:00. Delivery until 30 minutes before close.</p></div>
  </div><div class="foot-bottom">© ${new Date().getFullYear()} SliceWorks Pizza Co. · Baked fresh, delivered hot · Prices include local taxes where shown at checkout</div></footer>`;
}
function shell(active,main){
  $("#app").innerHTML=header(active)+"<main>"+main+"</main>"+footer();
  paintBadges();
  $("#burger").onclick=()=>$("#main-nav").classList.toggle("open");
  $("#theme-btn").onclick=()=>{
    const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
    document.documentElement.dataset.theme=next;store.set("theme",next);
    $("#theme-btn").textContent=next==="dark"?"☀️":"🌙";
    toast(next==="dark"?"Dark theme on — easier on the eyes at pizza o'clock":"Light theme on");
  };
  $("#news-form").onsubmit=e=>{
    e.preventDefault();
    const v=$("#news-email").value;
    if(!emailOk(v)){toast("Please enter a valid email address","bad");return}
    const list=store.get("newsletter",[]);
    if(list.includes(v.toLowerCase())){toast("You are already on the Friday Slice list")}
    else{list.push(v.toLowerCase());store.set("newsletter",list);toast("Welcome to The Friday Slice — first code lands this week","ok")}
    e.target.reset();
  };
  $$("[data-fav]").forEach(b=>b.onclick=e=>{e.preventDefault();toggleFav(b.dataset.fav)});
  $$("[data-add]").forEach(b=>b.onclick=()=>quickAdd(b.dataset.add));
}
function badges(m){
  return `<div class="tagrow">${m.tag?`<span class="badge hot">${esc(m.tag)}</span>`:""}${m.veg?`<span class="badge veg">Vegetarian</span>`:""}${m.spicy?`<span class="badge spicy">🌶 Spicy</span>`:""}</div>`;
}
function itemCard(m){
  return `<article class="card item-card">
    <div class="ph"><a href="product.html?id=${m.id}"><img src="${m.img}" alt="${esc(m.name)}" loading="lazy"></a>
    <button class="fav-btn ${isFav(m.id)?"on":""}" data-fav="${m.id}" aria-label="Save ${esc(m.name)} to favourites">${isFav(m.id)?"♥":"♡"}</button></div>
    <div class="item-body">${badges(m)}
      <h3><a href="product.html?id=${m.id}">${esc(m.name)}</a></h3>
      <div><span class="stars">${stars(m.rating)}</span> <span class="small muted">${m.rating} (${m.reviews.toLocaleString()} reviews) · ${m.kcal} kcal</span></div>
      <p class="small muted">${esc(m.desc)}</p>
      <div class="price-row"><span class="price">${m.cat==="Pizzas"?"from ":""}${money(m.cat==="Pizzas"?m.price*SIZES[0].mult:m.price)}</span>
      <button class="btn sm" data-add="${m.id}">${m.cat==="Pizzas"?"Customise":"Add +"}</button></div>
    </div></article>`;
}
function reviewCards(list){
  return list.map(r=>`<div class="card review"><div style="display:flex;gap:12px;align-items:center;margin-bottom:10px">
    <span class="avatar">${esc(r.name[0])}</span><div><b>${esc(r.name)}</b><div class="stars">${stars(r.stars)}</div></div></div>
    <p class="muted">${esc(r.text)}</p></div>`).join("");
}
function dealCard(d){
  const save=Math.round((1-d.price/d.was)*100);
  return `<article class="card deal-card"><img src="${d.img}" alt="${esc(d.name)}" loading="lazy">
    <div class="deal-body"><div class="tagrow"><span class="badge hot">Save ${save}%</span><span class="badge new">Code ${d.code}</span></div>
    <h3>${esc(d.name)}</h3><p class="small muted">${esc(d.desc)}</p>
    <div class="price-row"><span><span class="price">${money(d.price)}</span> <span class="was">${money(d.was)}</span></span>
    <button class="btn sm" data-deal="${d.id}">Add deal</button></div></div></article>`;
}
function addDeal(id){
  const d=DEALS.find(x=>x.id===id);if(!d)return;
  addToCart({key:"deal-"+d.id,name:d.name+" (deal)",img:d.img,unit:d.price,qty:1,meta:d.items.map(i=>byId(i)?.name).filter(Boolean).join(" + ")||"Two build-your-own mediums + skewers"});
  toast("Use code "+d.code+" at checkout for an extra saving","ok");
}
function bindDeals(){$$("[data-deal]").forEach(b=>b.onclick=()=>addDeal(b.dataset.deal))}
function openNow(l){const h=new Date().getHours()+new Date().getMinutes()/60;return h>=l.open&&h<l.close}

/* ---------------- pages: home ---------------- */
function pageIndex(){
  const featured=["pepperoni-blast","burrata-basil","margherita-classic","prosciutto-arugula"].map(byId);
  shell("index.html",`
  <section class="hero"><div class="wrap">
    <div><p class="kicker" style="color:var(--gold)">Wood-fired · 48-hour dough · 8 kitchens</p>
      <h1>Hot pizza,<br><span>zero</span> compromise.</h1>
      <p class="lead">Blistered crusts, sauce made every morning and toppings piled right to the edge. Order in under a minute — most doors reached in 25.</p>
      <form class="postcode-bar" id="hero-postcode"><input id="hero-pc" placeholder="Enter your postcode, e.g. 10124" aria-label="Postcode"><button class="btn gold" type="submit">Find my kitchen</button></form>
      <p id="hero-pc-result" class="small" style="margin-top:12px;min-height:1.2em"></p>
      <div class="hero-stats"><div><b>25 min</b><span>average delivery</span></div><div><b>4.8 ★</b><span>from 38,000+ reviews</span></div><div><b>48 hr</b><span>dough, proofed slow</span></div></div>
    </div>
    <div class="hero-img"><img src="${img(3915857)}" alt="Pepperoni pizza slice with a long cheese pull"></div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="sec-head"><div><p class="kicker">Crowd favourites</p><h2 class="display">The pizzas everyone reorders</h2></div>
    <a class="btn ghost" href="menu.html">See the full menu →</a></div>
    <div class="grid g4">${featured.map(itemCard).join("")}</div>
  </div></section>

  <section class="section" style="background:var(--surface2);padding:56px 0"><div class="wrap">
    <div class="sec-head"><div><p class="kicker">This week only</p><h2 class="display">Deals worth gathering for</h2></div>
    <a class="btn ghost" href="deals.html">All deals & codes →</a></div>
    <div class="grid g3">${DEALS.slice(0,3).map(dealCard).join("")}</div>
    <div class="promo-strip" style="margin-top:26px"><div><h3 style="font-size:1.4rem">New here? Your first pizza is 30% off</h3>
      <p style="opacity:.9">On your first order over $15. Create a free account and SlicePoints start stacking from slice one.</p></div>
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span class="code-box">FIRSTPIZZA</span><a class="btn gold" href="signup.html">Create account</a></div></div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="sec-head"><div><p class="kicker">How it works</p><h2 class="display">From craving to doorstep</h2></div></div>
    <div class="grid g4">
      ${[["🍕","Pick or build","Choose a signature pizza or build your own with the live builder — size, crust, sauce and up to twelve toppings."],
         ["🔥","We fire it","Your pizza hits a 450°C stone oven within minutes. Watch each stage live on the tracking page."],
         ["🛵","Hot at your door","Sealed, insulated and tracked to the minute. Average door-to-door time is 25 minutes."],
         ["⭐","Earn SlicePoints","Every dollar earns a point. 200 points take $5 off — Gold members get free Friday delivery."]]
        .map((s,i)=>`<div class="card step"><div class="num">${s[0]}</div><h3>${i+1}. ${s[1]}</h3><p class="muted small" style="margin-top:8px">${s[2]}</p></div>`).join("")}
    </div>
    <div class="split" style="margin-top:52px;align-items:center">
      <div class="product-img"><img src="${img(905847)}" alt="Pizza baking in a wood-fired oven" style="height:360px"></div>
      <div><p class="kicker">The SliceWorks way</p><h2 class="display" style="font-size:2.1rem;margin:8px 0 14px">Slow dough.<br>Fast fire.</h2>
      <p class="muted">Our dough proofs for 48 hours so the crust blisters, stays chewy and never sits heavy. Sauces are made in-house every morning, mozzarella is torn by hand, and nothing leaves the kitchen until it passes the cheese-pull test.</p>
      <div style="display:flex;gap:12px;margin-top:22px;flex-wrap:wrap"><a class="btn" href="builder.html">Build your pizza</a><a class="btn ghost" href="about.html">Read our story</a></div></div>
    </div>
  </div></section>

  <section class="section" style="background:var(--surface2);padding:56px 0"><div class="wrap">
    <div class="sec-head"><div><p class="kicker">38,000+ happy regulars</p><h2 class="display">What the neighbourhood says</h2></div></div>
    <div class="grid g3">${reviewCards(REVIEW_POOL.slice(0,3))}</div>
    <div class="sec-head" style="margin-top:52px"><div><p class="kicker">Near you</p><h2 class="display">Eight kitchens, one standard</h2></div>
    <a class="btn ghost" href="locations.html">All locations →</a></div>
    <div class="grid g4">${LOCATIONS.slice(0,4).map(l=>`<div class="card loc-card"><h3>${esc(l.area)}</h3>
      <p class="small muted" style="margin:8px 0">${esc(l.address)}<br>${esc(l.phone)}</p>
      <p class="small"><span class="${openNow(l)?"open-dot":"open-dot closed-dot"}"></span>${openNow(l)?"Open now":"Closed"} · ${l.hours}</p>
      <p class="small" style="margin-top:6px"><span class="stars">${stars(l.rating)}</span> ${l.rating} (${l.reviews.toLocaleString()})</p></div>`).join("")}</div>
  </div></section>`);
  bindDeals();
  $("#hero-postcode").onsubmit=e=>{
    e.preventDefault();
    const v=$("#hero-pc").value.trim();
    const r=checkPostcode(v);
    $("#hero-pc-result").innerHTML=r.ok
      ?`✅ <b>${esc(r.loc.name)}</b> delivers to ${esc(v)} — about ${r.eta} min, delivery ${money(r.fee)} (free over $30). <a href="menu.html" style="text-decoration:underline;color:var(--gold)">Start your order →</a>`
      :`⚠️ ${esc(r.msg)} <a href="locations.html" style="text-decoration:underline;color:var(--gold)">See all kitchens</a>`;
  };
}
function checkPostcode(v){
  const clean=String(v||"").replace(/\s+/g,"");
  if(!/^\d{5}$/.test(clean))return{ok:false,msg:"Please enter a 5-digit postcode, for example 10124."};
  const prefix=clean.slice(0,3);
  const loc=LOCATIONS.find(l=>l.zones.includes(prefix));
  if(!loc)return{ok:false,msg:"We do not deliver to "+clean+" yet — pickup is available at all 8 kitchens."};
  const seed=[...clean].reduce((a,c)=>a+Number(c),0);
  return{ok:true,loc,eta:18+(seed%14),fee:2.49+(seed%3)*0.5};
}

/* ---------------- pages: menu ---------------- */
function pageMenu(){
  shell("menu.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Menu</p>
      <p class="kicker">Made to order, all day</p><h1 class="display">The SliceWorks menu</h1>
      <p class="muted" style="max-width:640px;margin-top:10px">Twelve signature pizzas, sides worth sharing, fresh drinks and desserts that survive the trip. Every pizza can be customised — size, crust and extra toppings.</p></div>
    <div class="cat-tabs" id="cat-tabs" style="margin-top:26px">${["All",...CATS].map((c,i)=>`<button class="chip ${i===0?"on":""}" data-cat="${c}">${c}</button>`).join("")}</div>
    <div class="toolbar">
      <input class="search" id="menu-search" type="search" placeholder="Search pizzas, sides, drinks…" aria-label="Search the menu">
      <button class="chip" id="f-veg">🌿 Vegetarian</button>
      <button class="chip" id="f-spicy">🌶 Spicy</button>
      <button class="chip" id="f-fav">♥ Favourites</button>
      <select id="menu-sort" aria-label="Sort menu">
        <option value="pop">Sort: Most popular</option><option value="rating">Sort: Highest rated</option>
        <option value="low">Sort: Price low → high</option><option value="high">Sort: Price high → low</option>
        <option value="name">Sort: Name A–Z</option></select>
    </div>
    <p class="small muted" id="menu-count" style="margin-bottom:16px"></p>
    <div class="grid g4" id="menu-grid" style="padding-bottom:20px"></div>
    <div class="promo-strip" style="margin:26px 0 10px"><div><h3 style="font-size:1.35rem">Can't decide? Build exactly what you want</h3>
      <p style="opacity:.9">Twelve toppings, five crusts, four sauces — watch your pizza come together live.</p></div>
      <a class="btn gold" href="builder.html">Open the pizza builder</a></div>
  </div>`);
  let cat=params.get("cat")||"All",veg=false,spicy=false,favOnly=false;
  if(cat!=="All"&&CATS.includes(cat))$$("#cat-tabs .chip").forEach(c=>c.classList.toggle("on",c.dataset.cat===cat));
  const q0=params.get("q");if(q0)$("#menu-search").value=q0;
  function render(){
    const q=$("#menu-search").value.trim().toLowerCase(),sort=$("#menu-sort").value;
    let list=MENU.filter(m=>(cat==="All"||m.cat===cat)&&(!veg||m.veg)&&(!spicy||m.spicy)&&(!favOnly||isFav(m.id))
      &&(!q||(m.name+" "+m.desc+" "+m.ing+" "+m.cat).toLowerCase().includes(q)));
    const by={pop:(a,b)=>b.reviews-a.reviews,rating:(a,b)=>b.rating-a.rating,low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,name:(a,b)=>a.name.localeCompare(b.name)};
    list.sort(by[sort]);
    $("#menu-count").textContent=list.length+" item"+(list.length===1?"":"s")+(cat!=="All"?" in "+cat:"")+(q?` matching “${q}”`:"");
    $("#menu-grid").innerHTML=list.length?list.map(itemCard).join("")
      :`<div class="card empty" style="grid-column:1/-1"><div class="big">🍕</div><h3>Nothing matches that craving</h3>
        <p class="muted" style="margin:8px 0 18px">Try a different search, or clear the filters to see the full menu.</p>
        <button class="btn" id="clear-filters">Clear all filters</button></div>`;
    $$("#menu-grid [data-fav]").forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav));
    $$("#menu-grid [data-add]").forEach(b=>b.onclick=()=>quickAdd(b.dataset.add));
    const cf=$("#clear-filters");
    if(cf)cf.onclick=()=>{cat="All";veg=spicy=favOnly=false;$("#menu-search").value="";
      $$("#cat-tabs .chip").forEach(c=>c.classList.toggle("on",c.dataset.cat==="All"));
      ["f-veg","f-spicy","f-fav"].forEach(id=>$("#"+id).classList.remove("on"));render()};
  }
  $$("#cat-tabs .chip").forEach(c=>c.onclick=()=>{cat=c.dataset.cat;$$("#cat-tabs .chip").forEach(x=>x.classList.toggle("on",x===c));render()});
  $("#menu-search").oninput=render;$("#menu-sort").onchange=render;
  $("#f-veg").onclick=e=>{veg=!veg;e.currentTarget.classList.toggle("on",veg);render()};
  $("#f-spicy").onclick=e=>{spicy=!spicy;e.currentTarget.classList.toggle("on",spicy);render()};
  $("#f-fav").onclick=e=>{favOnly=!favOnly;e.currentTarget.classList.toggle("on",favOnly);render()};
  render();
}

/* ---------------- pages: product ---------------- */
function productReviews(id){
  const seed=[...id].reduce((a,c)=>a+c.charCodeAt(0),0);
  const base=[0,1,2].map(i=>REVIEW_POOL[(seed+i*3)%REVIEW_POOL.length]);
  const mine=store.get("reviews",[]).filter(r=>r.itemId===id);
  return [...mine,...base];
}
function pageProduct(){
  const m=byId(params.get("id"))||MENU[0];
  const isPizza=m.cat==="Pizzas";
  let size=SIZES[1],crust=CRUSTS[0],extras=new Set(),qty=1;
  const unit=()=>isPizza?m.price*size.mult+crust.add+[...extras].reduce((a,t)=>a+(TOPPINGS.find(x=>x.id===t)?.price||0),0):m.price;
  const related=MENU.filter(x=>x.cat===m.cat&&x.id!==m.id).slice(0,4);
  shell("menu.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / <a href="menu.html">Menu</a> / <a href="menu.html?cat=${m.cat}">${m.cat}</a> / ${esc(m.name)}</p></div>
    <div class="split" style="padding-bottom:10px">
      <div><div class="product-img"><img src="${m.img}" alt="${esc(m.name)}"></div>
        <div class="nutri" style="margin-top:18px">
          <div><b>${m.kcal}</b><span class="small muted">kcal ${isPizza?"(medium)":""}</span></div>
          <div><b>${Math.round(m.kcal*0.045)}g</b><span class="small muted">protein</span></div>
          <div><b>${Math.round(m.kcal*0.11)}g</b><span class="small muted">carbs</span></div>
          <div><b>${Math.round(m.kcal*0.038)}g</b><span class="small muted">fat</span></div>
        </div>
        <p class="small muted" style="margin-top:12px">Ingredients: ${esc(m.ing)}. Allergens: gluten, milk${m.veg?"":" , egg may be present"}. Full allergen guide in store and on the FAQ page.</p>
      </div>
      <div>${badges(m)}
        <h1 class="display" style="font-size:2.4rem;margin:10px 0">${esc(m.name)}</h1>
        <p><span class="stars">${stars(m.rating)}</span> <b>${m.rating}</b> <span class="muted">· ${m.reviews.toLocaleString()} reviews · ${m.kcal} kcal</span></p>
        <p class="muted" style="margin:14px 0">${esc(m.desc)}</p>
        ${isPizza?`
        <div class="opt-group"><h4>Size</h4><div class="opts" id="size-opts">
          ${SIZES.map(s=>`<button class="chip ${s.id==="M"?"on":""}" data-size="${s.id}">${s.label} · ${money(m.price*s.mult)}</button>`).join("")}</div></div>
        <div class="opt-group"><h4>Crust</h4><div class="opts" id="crust-opts">
          ${CRUSTS.map(c=>`<button class="chip ${c.id==="classic"?"on":""}" data-crust="${c.id}">${c.label}${c.add?" +"+money(c.add):""}</button>`).join("")}</div></div>
        <div class="opt-group"><h4>Extra toppings</h4><div class="top-grid" id="extra-opts">
          ${TOPPINGS.map(t=>`<label class="top-opt"><input type="checkbox" value="${t.id}"> ${t.label}<span class="tp">+${money(t.price)}</span></label>`).join("")}</div></div>`:""}
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:24px">
          <span class="qty"><button id="q-minus" aria-label="Decrease quantity">−</button><b id="q-val">1</b><button id="q-plus" aria-label="Increase quantity">+</button></span>
          <button class="btn" id="add-btn" style="flex:1;min-width:220px">Add to order · <span id="add-price">${money(unit())}</span></button>
          <button class="btn ghost" data-fav="${m.id}">${isFav(m.id)?"♥ Saved":"♡ Save"}</button>
        </div>
        <p class="small muted" style="margin-top:14px">🛵 Delivered hot in about 25 minutes · 🏪 Pickup ready in 12–15 minutes · ⭐ Earn ${Math.max(1,Math.floor(m.price))} SlicePoints with this item</p>
      </div>
    </div>
    <section class="section" style="padding:44px 0 10px">
      <div class="sec-head"><div><p class="kicker">Reviews</p><h2 class="display">What people say</h2></div></div>
      <div class="grid g3" id="rev-grid">${reviewCards(productReviews(m.id))}</div>
      <form class="card" id="rev-form" style="padding:24px;margin-top:22px">
        <h3 style="margin-bottom:12px">Review ${esc(m.name)}</h3>
        <div class="form-grid">
          <div class="field" id="f-rev-name"><label for="rev-name">Your name</label><input id="rev-name" value="${esc(currentUser()?.name||"")}" placeholder="Alex M."><p class="err"></p></div>
          <div class="field" id="f-rev-stars"><label for="rev-stars">Rating</label><select id="rev-stars">
            <option value="5">★★★★★ Loved it</option><option value="4">★★★★ Really good</option>
            <option value="3">★★★ It was fine</option><option value="2">★★ Not for me</option><option value="1">★ Disappointed</option></select><p class="err"></p></div>
          <div class="field full" id="f-rev-text"><label for="rev-text">Your review</label><textarea id="rev-text" rows="3" placeholder="How was the crust, the toppings, the delivery?"></textarea><p class="err"></p></div>
        </div>
        <button class="btn" type="submit" style="margin-top:16px">Publish review</button>
      </form>
    </section>
    <section class="section" style="padding:30px 0 10px">
      <div class="sec-head"><div><p class="kicker">Keep going</p><h2 class="display">Pairs well with</h2></div></div>
      <div class="grid g4">${related.map(itemCard).join("")}</div>
    </section>
  </div>`);
  const paint=()=>{$("#add-price").textContent=money(unit()*qty);$("#q-val").textContent=qty};
  if(isPizza){
    $$("#size-opts .chip").forEach(b=>b.onclick=()=>{size=SIZES.find(s=>s.id===b.dataset.size);$$("#size-opts .chip").forEach(x=>x.classList.toggle("on",x===b));paint()});
    $$("#crust-opts .chip").forEach(b=>b.onclick=()=>{crust=CRUSTS.find(c=>c.id===b.dataset.crust);$$("#crust-opts .chip").forEach(x=>x.classList.toggle("on",x===b));paint()});
    $$("#extra-opts input").forEach(cb=>cb.onchange=()=>{cb.checked?extras.add(cb.value):extras.delete(cb.value);cb.closest(".top-opt").classList.toggle("on",cb.checked);paint()});
  }
  $("#q-minus").onclick=()=>{qty=Math.max(1,qty-1);paint()};
  $("#q-plus").onclick=()=>{qty=Math.min(20,qty+1);paint()};
  $("#add-btn").onclick=()=>{
    const extraLabels=[...extras].map(t=>TOPPINGS.find(x=>x.id===t).label);
    const meta=isPizza?`${size.label} · ${crust.label}${extraLabels.length?" · + "+extraLabels.join(", "):""}`:m.cat;
    addToCart({key:m.id+"|"+meta,name:m.name,img:m.img,unit:Math.round(unit()*100)/100,qty,meta});
  };
  $$("[data-fav]").forEach(b=>b.onclick=()=>{toggleFav(b.dataset.fav);if(b.classList.contains("btn"))b.textContent=isFav(m.id)?"♥ Saved":"♡ Save"});
  $$("[data-add]").forEach(b=>b.onclick=()=>quickAdd(b.dataset.add));
  $("#rev-form").onsubmit=e=>{
    e.preventDefault();clearErrors();
    const name=$("#rev-name").value.trim(),text=$("#rev-text").value.trim();
    if(name.length<2)return fieldError("rev-name","Please add your name.");
    if(text.length<8)return fieldError("rev-text","Tell us a little more (at least 8 characters).");
    const all=store.get("reviews",[]);
    all.unshift({itemId:m.id,name,stars:Number($("#rev-stars").value),text});
    store.set("reviews",all);
    $("#rev-grid").innerHTML=reviewCards(productReviews(m.id));
    e.target.reset();toast("Thanks — your review is live","ok");
  };
  paint();
}

/* ---------------- pages: builder ---------------- */
const SAUCES=[{id:"tomato",label:"Classic Tomato",color:"#c93a22",add:0},{id:"bbq",label:"Smoky BBQ",color:"#7a3b1e",add:0.5},{id:"garlic",label:"Garlic Cream",color:"#f3e3bd",add:0.5},{id:"none",label:"No Sauce",color:"#f0c98a",add:0}];
const CHEESES=[{id:"mozzarella",label:"Mozzarella",add:0},{id:"double",label:"Double Mozzarella",add:1.99},{id:"vegan",label:"Vegan Cheese",add:1.49},{id:"none",label:"No Cheese",add:-1}];
function seeded(seed){let s=seed;return()=>{s=(s*9301+49297)%233280;return s/233280}}
function pizzaSVG(cfg){
  const sauce=SAUCES.find(s=>s.id===cfg.sauce),crustCol=cfg.crust==="gf"?"#e8c184":cfg.crust==="deep"?"#d99a4e":"#eab26a";
  let pieces="";
  cfg.toppings.forEach((tid,ti)=>{
    const t=TOPPINGS.find(x=>x.id===tid);if(!t)return;
    const rnd=seeded([...tid].reduce((a,c)=>a+c.charCodeAt(0),7));
    for(let i=0;i<11;i++){
      const ang=rnd()*Math.PI*2,rad=28+rnd()*118;
      const x=200+Math.cos(ang)*rad,y=200+Math.sin(ang)*rad,rot=Math.round(rnd()*180);
      if(t.shape==="circle")pieces+=`<circle cx="${x}" cy="${y}" r="17" fill="${t.color}" stroke="#7c1d10" stroke-width="3"/>`;
      else if(t.shape==="ring")pieces+=`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${t.color}" stroke-width="5"/>`;
      else if(t.shape==="strip")pieces+=`<rect x="${x-16}" y="${y-5}" width="32" height="10" rx="5" fill="${t.color}" transform="rotate(${rot} ${x} ${y})"/>`;
      else if(t.shape==="leaf")pieces+=`<ellipse cx="${x}" cy="${y}" rx="15" ry="8" fill="${t.color}" transform="rotate(${rot} ${x} ${y})"/>`;
      else if(t.shape==="dot")pieces+=`<circle cx="${x}" cy="${y}" r="6" fill="${t.color}" stroke="#d9a51f" stroke-width="1.5"/>`;
      else if(t.shape==="half")pieces+=`<path d="M ${x-14} ${y} A 14 14 0 0 1 ${x+14} ${y} Z" fill="${t.color}" stroke="#8a6f52" stroke-width="2" transform="rotate(${rot} ${x} ${y})"/>`;
      else pieces+=`<circle cx="${x}" cy="${y}" r="${t.shape==="blob"?15:11}" fill="${t.color}" opacity=".92"/>`;
    }
  });
  const cheese=cfg.cheese==="none"?"":`<circle cx="200" cy="200" r="158" fill="${cfg.cheese==="vegan"?"#f7d774":"#f9cf6b"}" opacity="${cfg.cheese==="double"?0.97:0.88}"/>`;
  const bubbles=(()=>{const rnd=seeded(42);let b="";for(let i=0;i<26;i++){const a=rnd()*6.28,r=rnd()*140;b+=`<circle cx="${200+Math.cos(a)*r}" cy="${200+Math.sin(a)*r}" r="${3+rnd()*6}" fill="#e8a93d" opacity=".55"/>`}return b})();
  return `<svg viewBox="0 0 400 400" role="img" aria-label="Your pizza preview">
    <circle cx="200" cy="200" r="192" fill="${crustCol}"/>
    <circle cx="200" cy="200" r="192" fill="none" stroke="#c07f35" stroke-width="4"/>
    ${cfg.crust==="stuffed"?`<circle cx="200" cy="200" r="180" fill="none" stroke="#fff3cf" stroke-width="7" stroke-dasharray="4 10"/>`:""}
    <circle cx="200" cy="200" r="166" fill="${sauce.color}"/>${cheese}${cfg.cheese!=="none"?bubbles:""}${pieces}
    ${[0,60,120].map(a=>`<line x1="200" y1="200" x2="${200+188*Math.cos(a*Math.PI/180)}" y2="${200+188*Math.sin(a*Math.PI/180)}" stroke="rgba(120,70,20,.35)" stroke-width="2.5"/>`).join("")}
  </svg>`;
}
function pageBuilder(){
  const cfg={size:SIZES[1],crust:"classic",sauce:"tomato",cheese:"mozzarella",toppings:new Set(["pepperoni","mushroom"]),qty:1,name:""};
  const base=()=>10.99*cfg.size.mult+(CRUSTS.find(c=>c.id===cfg.crust)?.add||0)+(SAUCES.find(s=>s.id===cfg.sauce)?.add||0)+(CHEESES.find(c=>c.id===cfg.cheese)?.add||0);
  const unit=()=>base()+[...cfg.toppings].reduce((a,t)=>a+TOPPINGS.find(x=>x.id===t).price,0);
  shell("builder.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Pizza Builder</p>
      <p class="kicker">Your pizza, your rules</p><h1 class="display">Build your own pizza</h1>
      <p class="muted" style="max-width:640px;margin-top:10px">Start from our 48-hour dough at $10.99 (medium) and stack it your way. The preview and price update with every choice — then save your creation for one-tap reorders.</p></div>
    <div class="split" style="padding:26px 0 10px">
      <div class="pizza-stage"><div id="pizza-preview"></div>
        <p class="muted small" id="pizza-caption" style="margin-top:10px"></p>
        <div class="card" style="padding:20px;margin-top:18px;text-align:left">
          <h3 style="margin-bottom:10px">Name & save your creation</h3>
          <div style="display:flex;gap:10px"><input id="creation-name" placeholder="e.g. Friday Night Special" aria-label="Creation name">
          <button class="btn green" id="save-creation" style="white-space:nowrap">Save creation</button></div>
          <p class="small muted" style="margin-top:10px">Saved creations live in your account dashboard, ready to reorder.</p>
        </div>
      </div>
      <div>
        <div class="opt-group" style="margin-top:0"><h4>1 · Size</h4><div class="opts" id="b-size">
          ${SIZES.map(s=>`<button class="chip ${s.id==="M"?"on":""}" data-v="${s.id}">${s.label}</button>`).join("")}</div></div>
        <div class="opt-group"><h4>2 · Crust</h4><div class="opts" id="b-crust">
          ${CRUSTS.map(c=>`<button class="chip ${c.id==="classic"?"on":""}" data-v="${c.id}">${c.label}${c.add?" +"+money(c.add):""}</button>`).join("")}</div></div>
        <div class="opt-group"><h4>3 · Sauce</h4><div class="opts" id="b-sauce">
          ${SAUCES.map(s=>`<button class="chip ${s.id==="tomato"?"on":""}" data-v="${s.id}">${s.label}${s.add?" +"+money(s.add):""}</button>`).join("")}</div></div>
        <div class="opt-group"><h4>4 · Cheese</h4><div class="opts" id="b-cheese">
          ${CHEESES.map(c=>`<button class="chip ${c.id==="mozzarella"?"on":""}" data-v="${c.id}">${c.label}${c.add>0?" +"+money(c.add):c.add<0?" −"+money(-c.add):""}</button>`).join("")}</div></div>
        <div class="opt-group"><h4>5 · Toppings <span class="muted" id="top-count"></span></h4><div class="top-grid" id="b-toppings">
          ${TOPPINGS.map(t=>`<label class="top-opt ${cfg.toppings.has(t.id)?"on":""}"><input type="checkbox" value="${t.id}" ${cfg.toppings.has(t.id)?"checked":""}> ${t.label}<span class="tp">+${money(t.price)}</span></label>`).join("")}</div></div>
        <div class="card summary-box" style="position:static">
          <div class="sum-row"><span>Base pizza (${cfg.size.label})</span><span id="sum-base"></span></div>
          <div class="sum-row"><span id="sum-top-label">Toppings</span><span id="sum-top"></span></div>
          <div class="sum-row total"><span>Total</span><span id="sum-total"></span></div>
          <div style="display:flex;gap:14px;align-items:center;margin-top:16px;flex-wrap:wrap">
            <span class="qty"><button id="b-minus" aria-label="Decrease quantity">−</button><b id="b-qty">1</b><button id="b-plus" aria-label="Increase quantity">+</button></span>
            <button class="btn" id="b-add" style="flex:1;min-width:200px">Add my pizza to order</button>
          </div>
          <button class="btn ghost block" id="b-surprise" style="margin-top:12px">🎲 Surprise me — chef's random stack</button>
        </div>
      </div>
    </div>
  </div>`);
  function paint(){
    $("#pizza-preview").innerHTML=pizzaSVG({crust:cfg.crust,sauce:cfg.sauce,cheese:cfg.cheese,toppings:[...cfg.toppings]});
    const tops=[...cfg.toppings].map(t=>TOPPINGS.find(x=>x.id===t).label);
    $("#pizza-caption").textContent=`${cfg.size.label} · ${CRUSTS.find(c=>c.id===cfg.crust).label} · ${SAUCES.find(s=>s.id===cfg.sauce).label} · ${CHEESES.find(c=>c.id===cfg.cheese).label}${tops.length?" · "+tops.join(", "):" · no toppings yet"}`;
    $("#top-count").textContent="("+cfg.toppings.size+" chosen)";
    $("#sum-base").textContent=money(base());
    $("#sum-top-label").textContent="Toppings ("+cfg.toppings.size+")";
    $("#sum-top").textContent=money(unit()-base());
    $("#sum-total").textContent=money(unit()*cfg.qty);
    $("#b-qty").textContent=cfg.qty;
  }
  const chipGroup=(id,fn)=>$$("#"+id+" .chip").forEach(b=>b.onclick=()=>{$$("#"+id+" .chip").forEach(x=>x.classList.toggle("on",x===b));fn(b.dataset.v);paint()});
  chipGroup("b-size",v=>cfg.size=SIZES.find(s=>s.id===v));
  chipGroup("b-crust",v=>cfg.crust=v);
  chipGroup("b-sauce",v=>cfg.sauce=v);
  chipGroup("b-cheese",v=>cfg.cheese=v);
  $$("#b-toppings input").forEach(cb=>cb.onchange=()=>{
    cb.checked?cfg.toppings.add(cb.value):cfg.toppings.delete(cb.value);
    cb.closest(".top-opt").classList.toggle("on",cb.checked);paint();
  });
  $("#b-minus").onclick=()=>{cfg.qty=Math.max(1,cfg.qty-1);paint()};
  $("#b-plus").onclick=()=>{cfg.qty=Math.min(20,cfg.qty+1);paint()};
  const metaOf=()=>`${cfg.size.label} · ${CRUSTS.find(c=>c.id===cfg.crust).label} · ${SAUCES.find(s=>s.id===cfg.sauce).label} · ${CHEESES.find(c=>c.id===cfg.cheese).label}${cfg.toppings.size?" · "+[...cfg.toppings].map(t=>TOPPINGS.find(x=>x.id===t).label).join(", "):""}`;
  $("#b-add").onclick=()=>{
    const name=$("#creation-name").value.trim()||"My Custom Pizza";
    addToCart({key:"custom|"+metaOf()+"|"+name,name,img:img(2233348),unit:Math.round(unit()*100)/100,qty:cfg.qty,meta:metaOf()});
  };
  $("#save-creation").onclick=()=>{
    const name=$("#creation-name").value.trim();
    if(name.length<3){toast("Give your creation a name first (at least 3 characters)","bad");$("#creation-name").focus();return}
    const u=currentUser();
    const all=store.get("creations",[]);
    all.unshift({id:uid("cr"),email:u?u.email:"guest",name,meta:metaOf(),unit:Math.round(unit()*100)/100,
      config:{size:cfg.size.id,crust:cfg.crust,sauce:cfg.sauce,cheese:cfg.cheese,toppings:[...cfg.toppings]},createdAt:Date.now()});
    store.set("creations",all);
    toast(u?`“${name}” saved to your dashboard`:`“${name}” saved — sign in to keep it in your account`,"ok");
  };
  $("#b-surprise").onclick=()=>{
    const shuffled=[...TOPPINGS].sort(()=>Math.random()-.5);
    cfg.toppings=new Set(shuffled.slice(0,3+Math.floor(Math.random()*3)).map(t=>t.id));
    cfg.sauce=SAUCES[Math.floor(Math.random()*3)].id;
    cfg.crust=CRUSTS[Math.floor(Math.random()*CRUSTS.length)].id;
    $$("#b-toppings input").forEach(cb=>{cb.checked=cfg.toppings.has(cb.value);cb.closest(".top-opt").classList.toggle("on",cb.checked)});
    $$("#b-sauce .chip").forEach(x=>x.classList.toggle("on",x.dataset.v===cfg.sauce));
    $$("#b-crust .chip").forEach(x=>x.classList.toggle("on",x.dataset.v===cfg.crust));
    paint();toast("The chef has spoken — how does that stack look?");
  };
  paint();
}

/* ---------------- pages: deals ---------------- */
function pageDeals(){
  shell("deals.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Deals</p>
      <p class="kicker">Bundles & codes</p><h1 class="display">Deals that feed the table</h1>
      <p class="muted" style="max-width:640px;margin-top:10px">Add a bundle in one tap, then apply its code at checkout for an extra saving on top. Codes stack with SlicePoints.</p></div>
    <div class="card" style="padding:26px;margin:26px 0;display:flex;justify-content:space-between;gap:22px;align-items:center;flex-wrap:wrap">
      <div><h3 style="font-size:1.35rem">⏰ Today's deals refresh at midnight</h3>
      <p class="muted small" style="margin-top:6px">Order before the timer runs out to lock in these bundle prices.</p></div>
      <div class="countdown" id="deal-countdown"><div><b id="cd-h">--</b><span>Hours</span></div><div><b id="cd-m">--</b><span>Minutes</span></div><div><b id="cd-s">--</b><span>Seconds</span></div></div>
    </div>
    <div class="grid g3">${DEALS.map(dealCard).join("")}</div>
    <section class="section" style="padding:48px 0 10px">
      <div class="sec-head"><div><p class="kicker">Promo codes</p><h2 class="display">Tap a code to copy it</h2></div></div>
      <div class="grid g3">${Object.entries(PROMOS).map(([code,p])=>`
        <button class="card" data-copy="${code}" style="padding:24px;text-align:left;cursor:pointer">
          <span class="code-box" style="border-color:var(--red);color:var(--red);background:var(--surface2)">${code}</span>
          <p style="margin-top:14px;font-weight:700">${esc(p.label)}</p>
          <p class="small muted">Minimum order ${money(p.min)}${p.firstOnly?" · first order only":""} · tap to copy</p>
        </button>`).join("")}</div>
      <div class="promo-strip" style="margin-top:28px"><div><h3 style="font-size:1.35rem">SlicePoints members save twice</h3>
        <p style="opacity:.9">Earn 1 point per $1 on every deal, and take $5 off with every 200 points at checkout.</p></div>
        <a class="btn gold" href="dashboard.html?tab=points">Check my points</a></div>
    </section>
  </div>`);
  bindDeals();
  $$("[data-copy]").forEach(b=>b.onclick=async()=>{
    try{await navigator.clipboard.writeText(b.dataset.copy);toast("Code "+b.dataset.copy+" copied — paste it at checkout","ok")}
    catch(e){toast("Your code is "+b.dataset.copy+" — type it at checkout")}
  });
  const tick=()=>{
    const now=new Date(),end=new Date(now);end.setHours(24,0,0,0);
    let s=Math.max(0,Math.floor((end-now)/1000));
    const h=Math.floor(s/3600),m=Math.floor(s%3600/60);
    const set=(id,v)=>{const el=$(id);if(el)el.textContent=String(v).padStart(2,"0")};
    set("#cd-h",h);set("#cd-m",m);set("#cd-s",s%60);
  };
  tick();setInterval(tick,1000);
}

/* ---------------- pages: locations ---------------- */
function pageLocations(){
  shell("locations.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Locations</p>
      <p class="kicker">8 neighbourhood kitchens</p><h1 class="display">Find your SliceWorks</h1>
      <p class="muted" style="max-width:640px;margin-top:10px">Check delivery to your postcode, or pick up from the counter — pickup orders are ready in 12–15 minutes.</p></div>
    <div class="card" style="padding:26px;margin:26px 0">
      <h3 style="margin-bottom:6px">🛵 Delivery checker</h3>
      <p class="small muted" style="margin-bottom:16px">Enter a 5-digit postcode to see your kitchen, delivery time and fee. Delivery is free on orders over $30 with code FREEDEL.</p>
      <form id="pc-form" style="display:flex;gap:10px;flex-wrap:wrap">
        <input id="pc-input" placeholder="e.g. 10124" maxlength="6" style="flex:1;min-width:200px" aria-label="Postcode">
        <button class="btn" type="submit">Check delivery</button></form>
      <div id="pc-result" style="margin-top:16px"></div>
    </div>
    <div class="toolbar"><input class="search" id="loc-search" type="search" placeholder="Search by area or street…" aria-label="Search locations">
      <button class="chip" id="loc-open">Open now</button></div>
    <div class="grid g2" id="loc-grid" style="padding-bottom:10px"></div>
    <div class="split" style="margin-top:36px;align-items:center">
      <div class="product-img"><img src="${img(2290753)}" alt="Inside a SliceWorks restaurant" style="height:340px"></div>
      <div><p class="kicker">Dine in</p><h2 class="display" style="font-size:2rem;margin:8px 0 12px">Every kitchen seats the neighbourhood</h2>
      <p class="muted">Counter seating by the oven, family tables and a kids' dough-rolling corner at Downtown, Riverside and Garden District. Walk-ins welcome — groups of eight or more, call ahead and we will warm the big table.</p>
      <div style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap"><a class="btn" href="contact.html">Book a table</a><a class="btn ghost" href="menu.html">Browse the menu</a></div></div>
    </div>
  </div>`);
  let openOnly=false;
  function render(){
    const q=$("#loc-search").value.trim().toLowerCase();
    const list=LOCATIONS.filter(l=>(!openOnly||openNow(l))&&(!q||(l.name+" "+l.area+" "+l.address).toLowerCase().includes(q)));
    $("#loc-grid").innerHTML=list.length?list.map(l=>`<div class="card loc-card">
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><h3>${esc(l.name)}</h3>
      <span class="badge ${openNow(l)?"veg":"spicy"}">${openNow(l)?"Open now":"Closed"}</span></div>
      <p class="muted" style="margin:10px 0">📍 ${esc(l.address)}<br>📞 <a href="tel:${l.phone.replace(/[^+\d]/g,"")}">${esc(l.phone)}</a><br>🕐 Daily ${l.hours}</p>
      <p class="small"><span class="stars">${stars(l.rating)}</span> <b>${l.rating}</b> <span class="muted">(${l.reviews.toLocaleString()} reviews) · delivers to postcodes ${l.zones.map(z=>z+"xx").join(", ")}</span></p>
      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
        <a class="btn sm" href="menu.html">Order from here</a>
        <button class="btn ghost sm" data-directions="${esc(l.address)}">Get directions</button></div>
    </div>`).join("")
    :`<div class="card empty" style="grid-column:1/-1"><div class="big">📍</div><h3>No kitchen matches</h3><p class="muted">Try another area, or clear the “open now” filter.</p></div>`;
    $$("[data-directions]").forEach(b=>b.onclick=()=>toast("Directions to "+b.dataset.directions+" — see you at the counter!","ok"));
  }
  $("#loc-search").oninput=render;
  $("#loc-open").onclick=e=>{openOnly=!openOnly;e.currentTarget.classList.toggle("on",openOnly);render()};
  $("#pc-form").onsubmit=e=>{
    e.preventDefault();
    const v=$("#pc-input").value.trim(),r=checkPostcode(v);
    $("#pc-result").innerHTML=r.ok
      ?`<div class="card" style="padding:20px;background:var(--surface2)"><h4>✅ Yes — ${esc(r.loc.name)} delivers to ${esc(v)}</h4>
        <p class="muted" style="margin:8px 0">Estimated delivery <b>${r.eta}–${r.eta+8} minutes</b> · delivery fee <b>${money(r.fee)}</b> (free over $30 with FREEDEL) · kitchen ${openNow(r.loc)?"open now until "+r.loc.hours.split("–")[1].trim():"currently closed, opens "+r.loc.hours.split("–")[0].trim()}.</p>
        <a class="btn sm" href="menu.html">Start an order</a></div>`
      :`<div class="card" style="padding:20px;background:var(--surface2)"><h4>⚠️ ${esc(r.msg)}</h4>
        <p class="muted" style="margin:8px 0">Pickup is ready in 12–15 minutes at every kitchen below.</p></div>`;
  };
  render();
}

/* ---------------- pages: cart ---------------- */
function upsellRow(){
  const inCart=new Set(getCart().map(i=>i.key.split("|")[0]));
  const picks=MENU.filter(m=>["Sides","Drinks","Desserts"].includes(m.cat)&&!inCart.has(m.id)).slice(0,4);
  if(!picks.length)return"";
  return `<section style="margin-top:40px"><div class="sec-head"><div><p class="kicker">Complete the order</p><h2 class="display" style="font-size:1.7rem">Often added alongside</h2></div></div>
  <div class="grid g4">${picks.map(itemCard).join("")}</div></section>`;
}
function pageCart(){
  const render=()=>{
    const cart=getCart(),sub=cartSubtotal();
    shell("cart.html",`<div class="wrap">
      <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Your order</p>
        <p class="kicker">Review & checkout</p><h1 class="display">Your order</h1></div>
      ${cart.length?`<div class="split" style="grid-template-columns:1.5fr 1fr;padding:26px 0 10px">
        <div>
          ${cart.map((i,idx)=>`<div class="card cart-line" style="margin-bottom:14px">
            <img src="${i.img}" alt="${esc(i.name)}">
            <div style="flex:1;min-width:160px"><h3>${esc(i.name)}</h3><p class="small muted">${esc(i.meta||"")}</p>
            <p class="small muted">${money(i.unit)} each</p></div>
            <span class="qty"><button data-dec="${idx}" aria-label="Decrease">−</button><b>${i.qty}</b><button data-inc="${idx}" aria-label="Increase">+</button></span>
            <b style="min-width:74px;text-align:right">${money(i.unit*i.qty)}</b>
            <button class="icon-btn" data-remove="${idx}" style="background:var(--surface2);color:var(--red);border-color:var(--line)" aria-label="Remove ${esc(i.name)}">✕</button>
          </div>`).join("")}
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px">
            <a class="btn ghost" href="menu.html">← Keep browsing</a>
            <button class="btn ghost" id="clear-cart">Clear order</button></div>
          ${sub<30?`<div class="card" style="padding:18px;margin-top:20px;background:var(--surface2)">
            <b>🚀 ${money(30-sub)} away from free delivery</b> with code FREEDEL
            <div class="progress" style="margin-top:10px"><i style="width:${Math.min(100,sub/30*100)}%"></i></div></div>`
            :`<div class="card" style="padding:18px;margin-top:20px;background:var(--surface2)"><b>🎉 You qualify for free delivery</b> — apply code FREEDEL at checkout.</div>`}
        </div>
        <aside class="card summary-box"><h3 style="margin-bottom:12px">Order summary</h3>
          <div class="sum-row"><span>Subtotal (${cartCount()} items)</span><span>${money(sub)}</span></div>
          <div class="sum-row"><span>Delivery</span><span class="muted">Calculated at checkout</span></div>
          <div class="sum-row"><span>SlicePoints you'll earn</span><span><b>${Math.floor(sub)} pts</b></span></div>
          <div class="sum-row total"><span>Subtotal</span><span>${money(sub)}</span></div>
          <a class="btn block" href="checkout.html" style="margin-top:18px">Go to checkout →</a>
          <p class="small muted" style="margin-top:12px;text-align:center">Promo codes and points are applied at checkout.</p>
        </aside></div>`
      :`<div class="card empty" style="margin:30px 0"><div class="big">🍕</div><h2>Your order is empty</h2>
        <p class="muted" style="margin:10px 0 20px">No pizza yet — let's fix that. Start with a bestseller or build your own.</p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn" href="menu.html">Browse the menu</a>
        <a class="btn ghost" href="builder.html">Build a pizza</a></div></div>`}
      ${upsellRow()}
    </div>`);
    $$("[data-inc]").forEach(b=>b.onclick=()=>{const c=getCart();c[+b.dataset.inc].qty=Math.min(20,c[+b.dataset.inc].qty+1);setCart(c);render()});
    $$("[data-dec]").forEach(b=>b.onclick=()=>{const c=getCart();const i=+b.dataset.dec;c[i].qty--;if(c[i].qty<1)c.splice(i,1);setCart(c);render()});
    $$("[data-remove]").forEach(b=>b.onclick=()=>{const c=getCart();const gone=c.splice(+b.dataset.remove,1)[0];setCart(c);toast(gone.name+" removed");render()});
    const cc=$("#clear-cart");if(cc)cc.onclick=()=>{setCart([]);toast("Order cleared");render()};
    $$("[data-add]").forEach(b=>b.onclick=()=>{quickAdd(b.dataset.add);render()});
    $$("[data-fav]").forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav));
  };
  render();
}

/* ---------------- pages: checkout ---------------- */
function pageCheckout(){
  const cart=getCart();
  if(!cart.length){
    shell("checkout.html",`<div class="wrap"><div class="card empty" style="margin:44px 0"><div class="big">🛒</div>
      <h2>Nothing to check out yet</h2><p class="muted" style="margin:10px 0 20px">Add a pizza or two first, then come back here.</p>
      <a class="btn" href="menu.html">Browse the menu</a></div></div>`);
    return;
  }
  const u=currentUser();
  const state={method:"delivery",pay:"card",promo:null,usePoints:false};
  const sub=cartSubtotal();
  const savedAddr=u?(store.get("addresses",{})[u.email]||[])[0]:null;
  shell("checkout.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / <a href="cart.html">Your order</a> / Checkout</p>
      <p class="kicker">Almost pizza time</p><h1 class="display">Checkout</h1>
      ${u?"":`<p class="muted" style="margin-top:8px">Checking out as a guest — or <a href="login.html?next=checkout.html" style="color:var(--red);font-weight:700">sign in</a> to earn SlicePoints and reorder in one tap.</p>`}</div>
    <div class="split" style="grid-template-columns:1.5fr 1fr;padding:26px 0 10px">
    <form id="checkout-form" novalidate>
      <div class="card" style="padding:26px;margin-bottom:20px"><h3 style="margin-bottom:16px">1 · How would you like it?</h3>
        <div class="radio-cards">
          <div class="radio-card on" data-method="delivery"><b>🛵 Delivery</b><span class="small muted">Hot at your door in about 25 minutes</span></div>
          <div class="radio-card" data-method="pickup"><b>🏪 Pickup</b><span class="small muted">Ready at the counter in 12–15 minutes</span></div>
        </div>
        <div id="delivery-fields" style="margin-top:20px">
          <div class="form-grid">
            <div class="field" id="f-name"><label for="co-name">Full name</label><input id="co-name" value="${esc(u?.name||"")}" placeholder="Alex Morgan"><p class="err"></p></div>
            <div class="field" id="f-phone"><label for="co-phone">Phone</label><input id="co-phone" value="${esc(u?.phone||"")}" placeholder="+1 555 000 1234"><p class="err"></p></div>
            <div class="field full" id="f-street"><label for="co-street">Street address</label><input id="co-street" value="${esc(savedAddr?.street||"")}" placeholder="221 Baker Street, Apt 4"><p class="err"></p></div>
            <div class="field" id="f-city"><label for="co-city">City / area</label><input id="co-city" value="${esc(savedAddr?.city||"")}" placeholder="Downtown"><p class="err"></p></div>
            <div class="field" id="f-postcode"><label for="co-postcode">Postcode</label><input id="co-postcode" value="${esc(savedAddr?.postcode||"")}" placeholder="10124" maxlength="6"><p class="err"></p></div>
            <div class="field full"><label for="co-notes">Delivery notes (optional)</label><input id="co-notes" placeholder="Ring twice, leave at the gate…"></div>
          </div>
          <p class="small muted" id="co-eta" style="margin-top:12px"></p>
        </div>
        <div id="pickup-fields" style="margin-top:20px;display:none">
          <div class="form-grid">
            <div class="field" id="f-pname"><label for="co-pname">Name for pickup</label><input id="co-pname" value="${esc(u?.name||"")}" placeholder="Alex Morgan"><p class="err"></p></div>
            <div class="field" id="f-pphone"><label for="co-pphone">Phone</label><input id="co-pphone" value="${esc(u?.phone||"")}" placeholder="+1 555 000 1234"><p class="err"></p></div>
            <div class="field full"><label for="co-store">Pickup kitchen</label>
              <select id="co-store">${LOCATIONS.map(l=>`<option value="${l.id}">${esc(l.name)} — ${esc(l.address)} (${openNow(l)?"open now":"closed, opens "+l.hours.split("–")[0].trim()})</option>`).join("")}</select></div>
          </div>
        </div>
      </div>
      <div class="card" style="padding:26px;margin-bottom:20px"><h3 style="margin-bottom:16px">2 · Payment</h3>
        <div class="radio-cards" style="grid-template-columns:repeat(3,1fr)">
          <div class="radio-card on" data-pay="card"><b>💳 Card</b><span class="small muted">Pay now</span></div>
          <div class="radio-card" data-pay="cash"><b>💵 Cash</b><span class="small muted">Pay on arrival</span></div>
          <div class="radio-card" data-pay="wallet"><b>📱 Wallet</b><span class="small muted">Tap to confirm</span></div>
        </div>
        <div id="card-fields" style="margin-top:20px"><div class="form-grid">
          <div class="field full" id="f-cardnum"><label for="co-cardnum">Card number</label><input id="co-cardnum" inputmode="numeric" placeholder="4242 4242 4242 4242" maxlength="19"><p class="err"></p></div>
          <div class="field" id="f-cardexp"><label for="co-cardexp">Expiry (MM/YY)</label><input id="co-cardexp" placeholder="08/28" maxlength="5"><p class="err"></p></div>
          <div class="field" id="f-cardcvc"><label for="co-cardcvc">CVC</label><input id="co-cardcvc" inputmode="numeric" placeholder="123" maxlength="4"><p class="err"></p></div>
        </div><p class="small muted" style="margin-top:10px">🔒 Card details are checked for format in your browser and never stored.</p></div>
      </div>
      <div class="card" style="padding:26px"><h3 style="margin-bottom:16px">3 · Promo code & points</h3>
        <div style="display:flex;gap:10px"><input id="co-promo" placeholder="Try SLICE20, FIRSTPIZZA or FREEDEL" style="flex:1;text-transform:uppercase">
        <button class="btn ghost" type="button" id="apply-promo">Apply</button></div>
        <p class="small" id="promo-msg" style="margin-top:10px"></p>
        ${u?`<label class="top-opt" style="margin-top:16px" id="points-opt"><input type="checkbox" id="use-points">
          Use 200 SlicePoints for $5 off <span class="tp">Balance: ${pointsOf(u.email)} pts</span></label>`
          :`<p class="small muted" style="margin-top:14px">⭐ <a href="signup.html" style="color:var(--red);font-weight:700">Create a free account</a> to earn SlicePoints on this order.</p>`}
      </div>
    </form>
    <aside class="card summary-box"><h3 style="margin-bottom:14px">Your order</h3>
      ${cart.map(i=>`<div class="sum-row"><span>${i.qty} × ${esc(i.name)}<br><span class="small muted">${esc(i.meta||"")}</span></span><span>${money(i.unit*i.qty)}</span></div>`).join("")}
      <div style="border-top:1px solid var(--line);margin-top:10px;padding-top:10px">
        <div class="sum-row"><span>Subtotal</span><span>${money(sub)}</span></div>
        <div class="sum-row" id="row-discount" style="display:none"><span id="discount-label">Promo discount</span><span class="neg" id="discount-val"></span></div>
        <div class="sum-row" id="row-points" style="display:none"><span>SlicePoints (200 pts)</span><span class="neg">−$5.00</span></div>
        <div class="sum-row"><span id="fee-label">Delivery fee</span><span id="fee-val"></span></div>
        <div class="sum-row total"><span>Total</span><span id="total-val"></span></div>
      </div>
      <button class="btn block" id="place-order" style="margin-top:18px">Place order · <span id="place-total"></span></button>
      <p class="small muted" style="margin-top:12px;text-align:center">By ordering you agree to our terms. Hot food, honest prices.</p>
    </aside></div>
  </div>`);
  function totals(){
    let fee=state.method==="pickup"?0:3.49;
    const pc=$("#co-postcode")?.value.trim();
    if(state.method==="delivery"&&pc){const r=checkPostcode(pc);if(r.ok)fee=r.fee}
    let discount=0;
    if(state.promo){
      const p=PROMOS[state.promo];
      if(p.type==="percent")discount=sub*p.value/100;
      if(p.type==="freedel")fee=0;
    }
    const pointsOff=state.usePoints?5:0;
    const total=Math.max(0,sub-discount-pointsOff+fee);
    return{fee,discount,pointsOff,total};
  }
  function paint(){
    const t=totals();
    $("#fee-label").textContent=state.method==="pickup"?"Pickup":"Delivery fee";
    $("#fee-val").innerHTML=t.fee===0?'<span class="neg">FREE</span>':money(t.fee);
    $("#row-discount").style.display=t.discount>0?"flex":"none";
    if(t.discount>0){$("#discount-label").textContent="Promo "+state.promo;$("#discount-val").textContent="−"+money(t.discount)}
    $("#row-points").style.display=t.pointsOff?"flex":"none";
    $("#total-val").textContent=money(t.total);
    $("#place-total").textContent=money(t.total);
    const pc=$("#co-postcode").value.trim();
    if(pc.length===5){
      const r=checkPostcode(pc);
      $("#co-eta").innerHTML=r.ok?`🛵 <b>${esc(r.loc.name)}</b> will deliver in about <b>${r.eta}–${r.eta+8} minutes</b>, fee ${money(r.fee)}.`:`⚠️ ${esc(r.msg)}`;
    }else $("#co-eta").textContent="";
  }
  $$("[data-method]").forEach(c=>c.onclick=()=>{
    state.method=c.dataset.method;
    $$("[data-method]").forEach(x=>x.classList.toggle("on",x===c));
    $("#delivery-fields").style.display=state.method==="delivery"?"block":"none";
    $("#pickup-fields").style.display=state.method==="pickup"?"block":"none";
    paint();
  });
  $$("[data-pay]").forEach(c=>c.onclick=()=>{
    state.pay=c.dataset.pay;
    $$("[data-pay]").forEach(x=>x.classList.toggle("on",x===c));
    $("#card-fields").style.display=state.pay==="card"?"block":"none";
  });
  $("#co-postcode").oninput=paint;
  $("#co-cardnum").oninput=e=>{
    const d=e.target.value.replace(/\D/g,"").slice(0,16);
    e.target.value=d.replace(/(\d{4})(?=\d)/g,"$1 ");
  };
  $("#apply-promo").onclick=()=>{
    const code=$("#co-promo").value.trim().toUpperCase(),msg=$("#promo-msg");
    const p=PROMOS[code];
    if(!code){msg.innerHTML="";return}
    if(!p){state.promo=null;msg.innerHTML=`<span style="color:var(--red);font-weight:700">“${esc(code)}” is not a valid code. Try SLICE20 or FREEDEL.</span>`;paint();return}
    if(sub<p.min){state.promo=null;msg.innerHTML=`<span style="color:var(--red);font-weight:700">${code} needs a minimum order of ${money(p.min)} — you are ${money(p.min-sub)} short.</span>`;paint();return}
    if(p.firstOnly&&orders().some(o=>u?o.email===u.email:o.guest)){state.promo=null;msg.innerHTML=`<span style="color:var(--red);font-weight:700">${code} is for first orders only — SLICE20 still gives you 20% off over $25.</span>`;paint();return}
    state.promo=code;
    msg.innerHTML=`<span style="color:var(--basil);font-weight:700">✅ ${code} applied — ${esc(p.label)}.</span>`;
    paint();
  };
  const up=$("#use-points");
  if(up)up.onchange=()=>{
    if(up.checked&&pointsOf(u.email)<200){up.checked=false;toast("You need 200 SlicePoints for $5 off — balance is "+pointsOf(u.email)+" pts","bad");return}
    state.usePoints=up.checked;$("#points-opt").classList.toggle("on",up.checked);paint();
  };
  $("#place-order").onclick=()=>{
    clearErrors();
    const phoneOk=v=>v.replace(/\D/g,"").length>=7;
    let name,phone,address=null,storeLoc=null;
    if(state.method==="delivery"){
      name=$("#co-name").value.trim();phone=$("#co-phone").value.trim();
      const street=$("#co-street").value.trim(),city=$("#co-city").value.trim(),pc=$("#co-postcode").value.trim();
      if(name.length<2)return fieldError("name","Please add the name for delivery.");
      if(!phoneOk(phone))return fieldError("phone","Please add a valid phone number.");
      if(street.length<6)return fieldError("street","Please add your street address.");
      if(city.length<2)return fieldError("city","Please add your city or area.");
      const r=checkPostcode(pc);
      if(!r.ok)return fieldError("postcode",r.msg);
      storeLoc=r.loc;address={street,city,postcode:pc,notes:$("#co-notes").value.trim()};
    }else{
      name=$("#co-pname").value.trim();phone=$("#co-pphone").value.trim();
      if(name.length<2)return fieldError("pname","Please add the name for pickup.");
      if(!phoneOk(phone))return fieldError("pphone","Please add a valid phone number.");
      storeLoc=LOCATIONS.find(l=>l.id===$("#co-store").value);
    }
    if(state.pay==="card"){
      const num=$("#co-cardnum").value.replace(/\D/g,""),exp=$("#co-cardexp").value.trim(),cvc=$("#co-cardcvc").value.trim();
      if(num.length<15)return fieldError("cardnum","Please enter the full card number.");
      if(!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp))return fieldError("cardexp","Use MM/YY format.");
      if(!/^\d{3,4}$/.test(cvc))return fieldError("cardcvc","Enter the 3–4 digit CVC.");
    }
    const t=totals();
    const order={
      id:"SW-"+Math.random().toString(36).slice(2,8).toUpperCase(),
      email:u?u.email:null,guest:!u,name,phone,method:state.method,
      storeId:storeLoc.id,storeName:storeLoc.name,address,
      items:getCart(),subtotal:sub,discount:t.discount,fee:t.fee,pointsOff:t.pointsOff,
      promo:state.promo,pay:state.pay,total:t.total,placedAt:Date.now()
    };
    const all=orders();all.unshift(order);store.set("orders",all);
    if(u){
      addPoints(u.email,Math.floor(t.total)-(state.usePoints?200:0));
      if(address){
        const book=store.get("addresses",{});const list=book[u.email]||[];
        if(!list.some(a=>a.street===address.street&&a.postcode===address.postcode)){list.unshift(address);book[u.email]=list.slice(0,5);store.set("addresses",book)}
      }
    }
    setCart([]);
    location.href="tracking.html?order="+order.id+"&placed=1";
  };
  paint();
}

/* ---------------- pages: tracking ---------------- */
const STAGES=[
 {icon:"🧾",label:"Order received",desc:"We have your order and the kitchen has it on screen."},
 {icon:"👨‍🍳",label:"Preparing",desc:"Dough stretched, sauce spread, toppings piled to the edge."},
 {icon:"🔥",label:"In the oven",desc:"Baking at 450°C until the crust blisters and the cheese bubbles."},
 {icon:"🛵",label:"On its way",desc:"Sealed hot and heading to you. Keep an eye out for our rider."},
 {icon:"🎉",label:"Delivered",desc:"Enjoy every slice. Points have landed in your account."}
];
const STAGE_TIMES=[0,60,180,360,600]; /* seconds after placement */
function orderStage(o){
  const secs=(Date.now()-o.placedAt)/1000;
  let s=0;STAGE_TIMES.forEach((t,i)=>{if(secs>=t)s=i});
  return s;
}
function trackingHTML(o){
  const stage=orderStage(o);
  const etaMin=o.method==="pickup"?14:26;
  const eta=new Date(o.placedAt+etaMin*60000);
  const stages=STAGES.map((s,i)=>{
    const label=o.method==="pickup"&&i===3?"Ready for pickup":o.method==="pickup"&&i===4?"Picked up":s.label;
    const desc=o.method==="pickup"&&i===3?"Your order is boxed and waiting at the counter.":s.desc;
    return `<li class="${i<stage?"done":i===stage?"now":""}"><span class="t-dot">${i<stage?"✓":s.icon}</span>
      <div><b>${label}</b>${i===stage&&stage<4?' <span class="badge hot">In progress</span>':""}
      <p class="small muted">${desc}</p></div></li>`;
  }).join("");
  return `<div class="split" style="grid-template-columns:1.4fr 1fr;padding:26px 0 10px">
    <div class="card" style="padding:28px">
      <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center">
        <div><p class="kicker">Order ${esc(o.id)}</p><h2 class="display" style="font-size:1.8rem">${stage>=4?(o.method==="pickup"?"Picked up — enjoy!":"Delivered — enjoy!"):o.method==="pickup"?"Ready by "+eta.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"Arriving by "+eta.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</h2></div>
        <span class="badge ${stage>=4?"veg":"hot"}" style="font-size:.85rem;padding:8px 14px">${STAGES[stage].label}</span>
      </div>
      <div class="progress" style="margin:22px 0"><i style="width:${(stage+1)/5*100}%"></i></div>
      <ul class="timeline">${stages}</ul>
      <p class="small muted">Placed ${fmtDate(o.placedAt)} · ${esc(o.storeName)} · ${o.method==="pickup"?"Pickup for "+esc(o.name):"Delivering to "+esc(o.address?.street||"")+", "+esc(o.address?.city||"")+" "+esc(o.address?.postcode||"")}</p>
    </div>
    <aside class="card summary-box"><h3 style="margin-bottom:14px">Order details</h3>
      ${o.items.map(i=>`<div class="sum-row"><span>${i.qty} × ${esc(i.name)}<br><span class="small muted">${esc(i.meta||"")}</span></span><span>${money(i.unit*i.qty)}</span></div>`).join("")}
      <div style="border-top:1px solid var(--line);margin-top:10px;padding-top:10px">
        <div class="sum-row"><span>Subtotal</span><span>${money(o.subtotal)}</span></div>
        ${o.discount?`<div class="sum-row"><span>Promo ${esc(o.promo||"")}</span><span class="neg">−${money(o.discount)}</span></div>`:""}
        ${o.pointsOff?`<div class="sum-row"><span>SlicePoints</span><span class="neg">−${money(o.pointsOff)}</span></div>`:""}
        <div class="sum-row"><span>${o.method==="pickup"?"Pickup":"Delivery fee"}</span><span>${o.fee===0?"FREE":money(o.fee)}</span></div>
        <div class="sum-row total"><span>Total ${o.pay==="cash"?"(pay on arrival)":"paid"}</span><span>${money(o.total)}</span></div>
      </div>
      <button class="btn ghost block" id="reorder-btn" style="margin-top:16px">Reorder these items</button>
      <a class="btn block" href="menu.html" style="margin-top:10px">Order something else</a>
      <p class="small muted" style="margin-top:14px;text-align:center">Questions? Call <a href="tel:+15552148800" style="color:var(--red);font-weight:700">+1 (555) 214-8800</a> with your order number.</p>
    </aside></div>`;
}
function pageTracking(){
  const wanted=params.get("order");
  const mine=myOrders();
  const o=(wanted&&orders().find(x=>x.id===wanted))||mine[0];
  if(!o){
    shell("tracking.html",`<div class="wrap"><div class="card empty" style="margin:44px 0"><div class="big">🛵</div>
      <h2>No order to track yet</h2><p class="muted" style="margin:10px 0 20px">Once you place an order, live tracking appears here — stage by stage, minute by minute.</p>
      <a class="btn" href="menu.html">Start an order</a></div></div>`);
    return;
  }
  const placed=params.get("placed")==="1";
  shell("tracking.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Track order</p>
      <p class="kicker">${placed?"Order confirmed 🎉":"Live tracking"}</p>
      <h1 class="display">${placed?"Thanks, "+esc(o.name.split(" ")[0])+" — we're on it!":"Track your pizza"}</h1>
      ${placed?`<p class="muted" style="margin-top:8px">Order <b>${esc(o.id)}</b> is confirmed${o.email?" and a receipt was sent to "+esc(o.email):""}. ${o.pay==="cash"?"Please have "+money(o.total)+" ready on arrival.":""}</p>`:""}
    </div>
    <div id="tracking-body">${trackingHTML(o)}</div>
    ${mine.length>1?`<div class="card" style="padding:22px;margin:10px 0 20px"><h3 style="margin-bottom:12px">Your recent orders</h3>
      ${mine.slice(0,6).map(x=>`<div class="sum-row"><span><a href="tracking.html?order=${x.id}" style="font-weight:700;color:var(--red)">${esc(x.id)}</a> <span class="muted">· ${fmtDate(x.placedAt)} · ${x.items.reduce((a,i)=>a+i.qty,0)} items</span></span>
      <span>${money(x.total)} · <span class="badge ${orderStage(x)>=4?"veg":"hot"}">${STAGES[orderStage(x)].label}</span></span></div>`).join("")}</div>`:""}
  </div>`);
  const bind=()=>{const b=$("#reorder-btn");if(b)b.onclick=()=>{o.items.forEach(i=>addToCart({...i}));location.href="cart.html"}};
  bind();
  setInterval(()=>{
    const body=$("#tracking-body");if(!body)return;
    body.innerHTML=trackingHTML(o);bind();
  },15000);
}

/* ---------------- pages: auth ---------------- */
function authShell(active,title,sub,inner){
  shell(active,`<div class="wrap"><div class="section" style="padding:52px 0 20px">
    <div class="card auth-box">
      <div style="text-align:center;margin-bottom:24px"><span class="mark" style="width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffd98a,#f2a93b 55%,#e4572e);display:inline-grid;place-items:center;font-size:1.6rem;box-shadow:inset 0 0 0 5px #c62f1d">🍕</span>
      <h1 class="display" style="font-size:1.9rem;margin-top:14px">${title}</h1><p class="muted" style="margin-top:6px">${sub}</p></div>
      ${inner}
    </div></div></div>`);
}
function pageLogin(){
  if(currentUser()){location.href="dashboard.html";return}
  const next=params.get("next")||"dashboard.html";
  authShell("login.html","Welcome back","Sign in for faster checkout, SlicePoints and one-tap reorders.",`
    <form id="login-form" novalidate>
      <div class="field" id="f-email"><label for="li-email">Email</label><input id="li-email" type="email" placeholder="you@example.com" autocomplete="email"><p class="err"></p></div>
      <div class="field" id="f-pass" style="margin-top:16px"><label for="li-pass">Password</label><input id="li-pass" type="password" placeholder="Your password" autocomplete="current-password"><p class="err"></p></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:14px 0">
        <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="li-remember" checked style="width:auto;accent-color:var(--red)"> Remember me</label>
        <a href="forgot.html" style="color:var(--red);font-weight:700">Forgot password?</a></div>
      <button class="btn block" type="submit">Sign in</button>
      <p class="small muted" style="text-align:center;margin-top:18px">New to SliceWorks? <a href="signup.html" style="color:var(--red);font-weight:700">Create a free account</a> — first pizza 30% off with FIRSTPIZZA.</p>
    </form>`);
  $("#login-form").onsubmit=async e=>{
    e.preventDefault();clearErrors();
    const email=$("#li-email").value.trim().toLowerCase(),pw=$("#li-pass").value;
    if(!emailOk(email))return fieldError("email","Please enter a valid email address.");
    if(!pw)return fieldError("pass","Please enter your password.");
    const u=users().find(x=>x.email===email);
    if(!u)return fieldError("email","No account uses that email yet — create one below.");
    if(await hashPw(u.salt,pw)!==u.hash)return fieldError("pass","That password does not match. Try again or reset it.");
    store.set("session",email);
    toast("Welcome back, "+u.name.split(" ")[0]+"!","ok");
    location.href=next;
  };
}
function pageSignup(){
  if(currentUser()){location.href="dashboard.html";return}
  authShell("signup.html","Join SliceWorks","Free forever. Earn SlicePoints from your first slice and take 30% off order one.",`
    <form id="signup-form" novalidate>
      <div class="field" id="f-name"><label for="su-name">Full name</label><input id="su-name" placeholder="Alex Morgan" autocomplete="name"><p class="err"></p></div>
      <div class="field" id="f-email" style="margin-top:16px"><label for="su-email">Email</label><input id="su-email" type="email" placeholder="you@example.com" autocomplete="email"><p class="err"></p></div>
      <div class="field" id="f-phone" style="margin-top:16px"><label for="su-phone">Phone (for delivery updates)</label><input id="su-phone" placeholder="+1 555 000 1234" autocomplete="tel"><p class="err"></p></div>
      <div class="field" id="f-pass" style="margin-top:16px"><label for="su-pass">Password</label><input id="su-pass" type="password" placeholder="At least 8 characters" autocomplete="new-password">
        <div class="progress" style="margin-top:8px"><i id="pw-meter" style="width:0%"></i></div><p class="err"></p></div>
      <div class="field" id="f-pass2" style="margin-top:16px"><label for="su-pass2">Confirm password</label><input id="su-pass2" type="password" placeholder="Repeat your password" autocomplete="new-password"><p class="err"></p></div>
      <label style="display:flex;gap:10px;align-items:flex-start;margin:18px 0;font-weight:600">
        <input type="checkbox" id="su-terms" style="width:auto;margin-top:4px;accent-color:var(--red)">
        <span class="small">I agree to the SliceWorks terms and SlicePoints rules, and I am happy to receive order updates by email.</span></label>
      <p class="err" id="terms-err"></p>
      <button class="btn block" type="submit">Create my account</button>
      <p class="small muted" style="text-align:center;margin-top:18px">Already a member? <a href="login.html" style="color:var(--red);font-weight:700">Sign in</a></p>
    </form>`);
  $("#su-pass").oninput=e=>{
    const v=e.target.value;let s=0;
    if(v.length>=8)s+=35;if(/[A-Z]/.test(v)&&/[a-z]/.test(v))s+=25;if(/\d/.test(v))s+=20;if(/[^A-Za-z0-9]/.test(v))s+=20;
    $("#pw-meter").style.width=s+"%";
  };
  $("#signup-form").onsubmit=async e=>{
    e.preventDefault();clearErrors();$("#terms-err").style.display="none";
    const name=$("#su-name").value.trim(),email=$("#su-email").value.trim().toLowerCase(),
      phone=$("#su-phone").value.trim(),pw=$("#su-pass").value,pw2=$("#su-pass2").value;
    if(name.length<2)return fieldError("name","Please add your name.");
    if(!emailOk(email))return fieldError("email","Please enter a valid email address.");
    if(users().some(u=>u.email===email))return fieldError("email","That email already has an account — sign in instead.");
    if(phone.replace(/\D/g,"").length<7)return fieldError("phone","Please add a valid phone number.");
    if(pw.length<8)return fieldError("pass","Password needs at least 8 characters.");
    if(pw!==pw2)return fieldError("pass2","Passwords do not match.");
    if(!$("#su-terms").checked){const t=$("#terms-err");t.textContent="Please accept the terms to continue.";t.style.display="block";return}
    const salt=uid("salt");
    const all=users();all.push({name,email,phone,salt,hash:await hashPw(salt,pw),createdAt:Date.now()});saveUsers(all);
    addPoints(email,50);
    store.set("session",email);
    toast("Account created — 50 welcome SlicePoints added 🎉","ok");
    location.href="dashboard.html";
  };
}
function pageForgot(){
  authShell("forgot.html","Reset your password","We will email you a 6-digit reset code.",`
    <form id="forgot-form" novalidate>
      <div class="field" id="f-email"><label for="fp-email">Account email</label><input id="fp-email" type="email" placeholder="you@example.com"><p class="err"></p></div>
      <button class="btn block" type="submit" style="margin-top:18px">Email me a reset code</button>
      <div id="fp-stage2"></div>
      <p class="small muted" style="text-align:center;margin-top:18px">Remembered it? <a href="login.html" style="color:var(--red);font-weight:700">Back to sign in</a></p>
    </form>`);
  let pending=null;
  $("#forgot-form").onsubmit=async e=>{
    e.preventDefault();clearErrors();
    if(!pending){
      const email=$("#fp-email").value.trim().toLowerCase();
      if(!emailOk(email))return fieldError("email","Please enter a valid email address.");
      const u=users().find(x=>x.email===email);
      if(!u)return fieldError("email","No account uses that email. Check the spelling or create an account.");
      const code=String(Math.floor(100000+Math.random()*900000));
      pending={email,code};
      $("#fp-stage2").innerHTML=`
        <div class="card" style="padding:18px;margin-top:20px;background:var(--surface2)">
          <p class="small muted">📧 Email from SliceWorks to ${esc(email)}</p>
          <p style="margin-top:8px">Your password reset code is <b style="font-size:1.3rem;letter-spacing:.2em">${code}</b></p>
          <p class="small muted">It expires in 15 minutes. Never share this code with anyone.</p></div>
        <div class="field" id="f-code" style="margin-top:18px"><label for="fp-code">6-digit code</label><input id="fp-code" inputmode="numeric" maxlength="6" placeholder="123456"><p class="err"></p></div>
        <div class="field" id="f-newpass" style="margin-top:16px"><label for="fp-newpass">New password</label><input id="fp-newpass" type="password" placeholder="At least 8 characters"><p class="err"></p></div>
        <div class="field" id="f-newpass2" style="margin-top:16px"><label for="fp-newpass2">Confirm new password</label><input id="fp-newpass2" type="password" placeholder="Repeat the new password"><p class="err"></p></div>`;
      e.target.querySelector("button[type=submit]").textContent="Set new password";
      toast("Reset code sent to "+email,"ok");
      return;
    }
    const code=$("#fp-code").value.trim(),pw=$("#fp-newpass").value,pw2=$("#fp-newpass2").value;
    if(code!==pending.code)return fieldError("code","That code does not match — check the email above.");
    if(pw.length<8)return fieldError("newpass","Password needs at least 8 characters.");
    if(pw!==pw2)return fieldError("newpass2","Passwords do not match.");
    const all=users(),u=all.find(x=>x.email===pending.email);
    u.salt=uid("salt");u.hash=await hashPw(u.salt,pw);saveUsers(all);
    toast("Password updated — sign in with your new password","ok");
    location.href="login.html";
  };
}

/* ---------------- pages: dashboard ---------------- */
function pageDashboard(){
  const u=currentUser();
  if(!u){location.href="login.html?next=dashboard.html";return}
  let tab=params.get("tab")||"overview";
  const pts=pointsOf(u.email),tier=tierOf(pts);
  const nextTier=TIERS.find(t=>t.min>pts);
  const mine=myOrders();
  const creations=store.get("creations",[]).filter(c=>c.email===u.email||c.email==="guest");
  const addresses=store.get("addresses",{})[u.email]||[];
  const favItems=getFavs().map(byId).filter(Boolean);
  const tabs=[["overview","🏠 Overview"],["orders","🧾 My orders"],["favourites","♥ Favourites"],["creations","🍕 My creations"],["points","⭐ SlicePoints"],["addresses","📍 Addresses"],["profile","⚙️ Profile"]];
  function body(){
    if(tab==="orders")return mine.length?mine.map(o=>`<div class="card order-row">
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div><b>${esc(o.id)}</b> <span class="muted small">· ${fmtDate(o.placedAt)} · ${esc(o.storeName)} · ${o.method}</span>
        <p class="small muted" style="margin-top:6px">${o.items.map(i=>i.qty+" × "+esc(i.name)).join(", ")}</p></div>
        <div style="text-align:right"><b>${money(o.total)}</b><br><span class="badge ${orderStage(o)>=4?"veg":"hot"}">${STAGES[orderStage(o)].label}</span></div></div>
      <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
        <a class="btn ghost sm" href="tracking.html?order=${o.id}">Track / details</a>
        <button class="btn sm" data-reorder="${o.id}">Reorder</button></div></div>`).join("")
      :`<div class="card empty"><div class="big">🧾</div><h3>No orders yet</h3><p class="muted" style="margin:8px 0 18px">Your order history and one-tap reorders will live here.</p><a class="btn" href="menu.html">Order your first pizza</a></div>`;
    if(tab==="favourites")return favItems.length?`<div class="grid g3">${favItems.map(itemCard).join("")}</div>`
      :`<div class="card empty"><div class="big">♡</div><h3>No favourites saved</h3><p class="muted" style="margin:8px 0 18px">Tap the heart on any menu item and it will wait for you here.</p><a class="btn" href="menu.html">Browse the menu</a></div>`;
    if(tab==="creations")return creations.length?creations.map(c=>`<div class="card order-row">
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div><b>${esc(c.name)}</b> <span class="muted small">· saved ${fmtDate(c.createdAt)}</span>
        <p class="small muted" style="margin-top:6px">${esc(c.meta)}</p></div><b>${money(c.unit)}</b></div>
      <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
        <button class="btn sm" data-creation-add="${c.id}">Add to order</button>
        <button class="btn ghost sm" data-creation-del="${c.id}">Delete</button></div></div>`).join("")
      +`<a class="btn ghost" href="builder.html">Build another pizza</a>`
      :`<div class="card empty"><div class="big">🍕</div><h3>No saved creations</h3><p class="muted" style="margin:8px 0 18px">Build a pizza, name it, and save it here for one-tap reorders.</p><a class="btn" href="builder.html">Open the builder</a></div>`;
    if(tab==="points")return `
      <div class="card" style="padding:28px;background:linear-gradient(120deg,#57200f,#8f2a12);color:#fff3e2">
        <p class="kicker" style="color:var(--gold)">${tier.name} member</p>
        <h2 style="font-size:2.6rem;margin:8px 0">${pts.toLocaleString()} <span style="font-size:1.1rem">SlicePoints</span></h2>
        <p style="opacity:.92">${tier.perk}. 200 points = $5 off at checkout.</p>
        ${nextTier?`<div class="progress" style="margin:18px 0 8px;background:rgba(255,255,255,.2)"><i style="width:${Math.min(100,pts/nextTier.min*100)}%"></i></div>
        <p class="small">${(nextTier.min-pts).toLocaleString()} points to ${nextTier.name} — ${nextTier.perk.toLowerCase()}.</p>`
        :`<p class="small" style="margin-top:14px">You are at our top tier. Every perk is yours.</p>`}
      </div>
      <div class="grid g4" style="margin-top:22px">${TIERS.map(t=>`<div class="card stat" style="${t.name===tier.name?"border:2px solid var(--gold)":""}">
        <b style="font-size:1.25rem">${t.name}</b><span class="small muted">${t.min.toLocaleString()}+ points</span>
        <p class="small" style="margin-top:8px">${t.perk}</p>${t.name===tier.name?'<span class="badge hot" style="margin-top:10px">Your tier</span>':""}</div>`).join("")}</div>
      <div class="card" style="padding:24px;margin-top:22px"><h3 style="margin-bottom:10px">How points work</h3>
        <ul class="muted" style="padding-left:20px;display:grid;gap:6px">
          <li>Earn 1 point for every $1 you spend, plus 50 points when you join.</li>
          <li>Take $5 off any order with 200 points — tick the box at checkout.</li>
          <li>Points land the moment your order is placed and never expire while your account is active.</li></ul>
        <a class="btn" href="menu.html" style="margin-top:16px">Earn points on an order</a></div>`;
    if(tab==="addresses")return `
      ${addresses.length?addresses.map((a,i)=>`<div class="card order-row"><b>📍 ${esc(a.street)}</b>
        <p class="small muted">${esc(a.city)} ${esc(a.postcode)}${a.notes?" · "+esc(a.notes):""}</p>
        <button class="btn ghost sm" data-addr-del="${i}" style="margin-top:12px">Remove</button></div>`).join("")
        :`<div class="card empty" style="margin-bottom:20px"><div class="big">📍</div><h3>No saved addresses</h3><p class="muted">Addresses you order to are saved here automatically.</p></div>`}
      <form class="card" id="addr-form" style="padding:24px"><h3 style="margin-bottom:16px">Add an address</h3>
        <div class="form-grid">
          <div class="field full" id="f-astreet"><label for="a-street">Street address</label><input id="a-street" placeholder="221 Baker Street, Apt 4"><p class="err"></p></div>
          <div class="field" id="f-acity"><label for="a-city">City / area</label><input id="a-city" placeholder="Downtown"><p class="err"></p></div>
          <div class="field" id="f-apostcode"><label for="a-postcode">Postcode</label><input id="a-postcode" placeholder="10124" maxlength="6"><p class="err"></p></div>
        </div><button class="btn" type="submit" style="margin-top:16px">Save address</button></form>`;
    if(tab==="profile")return `
      <form class="card" id="profile-form" style="padding:26px"><h3 style="margin-bottom:16px">Profile details</h3>
        <div class="form-grid">
          <div class="field" id="f-pname"><label for="p-name">Full name</label><input id="p-name" value="${esc(u.name)}"><p class="err"></p></div>
          <div class="field"><label>Email</label><input value="${esc(u.email)}" disabled></div>
          <div class="field" id="f-pphone"><label for="p-phone">Phone</label><input id="p-phone" value="${esc(u.phone||"")}"><p class="err"></p></div>
          <div class="field"><label>Member since</label><input value="${new Date(u.createdAt).toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"})}" disabled></div>
        </div><button class="btn" type="submit" style="margin-top:18px">Save changes</button></form>
      <form class="card" id="pw-form" style="padding:26px;margin-top:20px"><h3 style="margin-bottom:16px">Change password</h3>
        <div class="form-grid">
          <div class="field" id="f-cur"><label for="pw-cur">Current password</label><input id="pw-cur" type="password"><p class="err"></p></div>
          <div class="field" id="f-new"><label for="pw-new">New password</label><input id="pw-new" type="password" placeholder="At least 8 characters"><p class="err"></p></div>
        </div><button class="btn" type="submit" style="margin-top:18px">Update password</button></form>
      <div class="card" style="padding:26px;margin-top:20px"><h3 style="margin-bottom:8px">Sign out</h3>
        <p class="muted small" style="margin-bottom:16px">You will need your password to sign back in. Your points, orders and creations stay saved.</p>
        <button class="btn ghost" id="logout-btn">Sign out</button></div>`;
    return `
      <div class="grid g3">
        <div class="card stat"><span class="muted small">SlicePoints</span><b>${pts.toLocaleString()}</b><span class="small">${tier.name} member${nextTier?" · "+(nextTier.min-pts)+" to "+nextTier.name:""}</span></div>
        <div class="card stat"><span class="muted small">Orders placed</span><b>${mine.length}</b><span class="small">${mine.length?"Last: "+fmtDate(mine[0].placedAt):"Your first pizza awaits"}</span></div>
        <div class="card stat"><span class="muted small">Favourites & creations</span><b>${favItems.length+creations.length}</b><span class="small">${favItems.length} favourites · ${creations.length} creations</span></div>
      </div>
      ${mine.length?`<div class="card" style="padding:24px;margin-top:22px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div><h3>Latest order ${esc(mine[0].id)}</h3><p class="small muted" style="margin-top:6px">${mine[0].items.map(i=>i.qty+" × "+esc(i.name)).join(", ")} · ${money(mine[0].total)}</p></div>
        <span class="badge ${orderStage(mine[0])>=4?"veg":"hot"}">${STAGES[orderStage(mine[0])].label}</span></div>
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap"><a class="btn ghost sm" href="tracking.html?order=${mine[0].id}">Track / details</a>
        <button class="btn sm" data-reorder="${mine[0].id}">Reorder</button></div></div>`:""}
      <div class="promo-strip" style="margin-top:22px"><div><h3 style="font-size:1.3rem">20% off your next order over $25</h3>
        <p style="opacity:.9">Members-only pricing, every day, with this code at checkout.</p></div>
        <span class="code-box">SLICE20</span></div>
      <div class="sec-head" style="margin-top:34px"><div><p class="kicker">For you</p><h2 class="display" style="font-size:1.7rem">You might love these</h2></div></div>
      <div class="grid g3">${["fiery-diavola","chicken-skewers","fudge-brownie"].map(id=>itemCard(byId(id))).join("")}</div>`;
  }
  function render(){
    shell("dashboard.html",`<div class="wrap">
      <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / My account</p>
        <p class="kicker">${tier.name} member · ${pts.toLocaleString()} SlicePoints</p>
        <h1 class="display">Hi, ${esc(u.name.split(" ")[0])}</h1></div>
      <div class="dash" style="padding:26px 0 10px">
        <aside class="card side-nav">${tabs.map(t=>`<button data-tab="${t[0]}" class="${tab===t[0]?"on":""}">${t[1]}</button>`).join("")}
          <button id="side-logout">🚪 Sign out</button></aside>
        <div id="dash-body">${body()}</div>
      </div></div>`);
    $$("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;history.replaceState(null,"","dashboard.html?tab="+tab);render()});
    const logout=()=>{store.set("session",null);toast("Signed out — see you at the next craving");location.href="index.html"};
    $("#side-logout").onclick=logout;
    const lb=$("#logout-btn");if(lb)lb.onclick=logout;
    $$("[data-reorder]").forEach(b=>b.onclick=()=>{
      const o=mine.find(x=>x.id===b.dataset.reorder);
      o.items.forEach(i=>addToCart({...i}));location.href="cart.html";
    });
    $$("[data-creation-add]").forEach(b=>b.onclick=()=>{
      const c=creations.find(x=>x.id===b.dataset.creationAdd);
      addToCart({key:"custom|"+c.meta+"|"+c.name,name:c.name,img:img(2233348),unit:c.unit,qty:1,meta:c.meta});
    });
    $$("[data-creation-del]").forEach(b=>b.onclick=()=>{
      store.set("creations",store.get("creations",[]).filter(c=>c.id!==b.dataset.creationDel));
      toast("Creation deleted");pageDashboard();
    });
    $$("[data-addr-del]").forEach(b=>b.onclick=()=>{
      const book=store.get("addresses",{});book[u.email].splice(+b.dataset.addrDel,1);store.set("addresses",book);
      toast("Address removed");pageDashboard();
    });
    $$("#dash-body [data-fav]").forEach(b=>b.onclick=()=>{toggleFav(b.dataset.fav);if(tab==="favourites")pageDashboard()});
    $$("#dash-body [data-add]").forEach(b=>b.onclick=()=>quickAdd(b.dataset.add));
    const af=$("#addr-form");
    if(af)af.onsubmit=e=>{
      e.preventDefault();clearErrors();
      const street=$("#a-street").value.trim(),city=$("#a-city").value.trim(),pc=$("#a-postcode").value.trim();
      if(street.length<6)return fieldError("astreet","Please add your street address.");
      if(city.length<2)return fieldError("acity","Please add your city or area.");
      const r=checkPostcode(pc);if(!r.ok)return fieldError("apostcode",r.msg);
      const book=store.get("addresses",{});const list=book[u.email]||[];
      list.unshift({street,city,postcode:pc});book[u.email]=list.slice(0,5);store.set("addresses",book);
      toast("Address saved","ok");pageDashboard();
    };
    const pf=$("#profile-form");
    if(pf)pf.onsubmit=e=>{
      e.preventDefault();clearErrors();
      const name=$("#p-name").value.trim(),phone=$("#p-phone").value.trim();
      if(name.length<2)return fieldError("pname","Please add your name.");
      if(phone.replace(/\D/g,"").length<7)return fieldError("pphone","Please add a valid phone number.");
      const all=users(),me=all.find(x=>x.email===u.email);me.name=name;me.phone=phone;saveUsers(all);
      toast("Profile updated","ok");pageDashboard();
    };
    const pwf=$("#pw-form");
    if(pwf)pwf.onsubmit=async e=>{
      e.preventDefault();clearErrors();
      const cur=$("#pw-cur").value,nw=$("#pw-new").value;
      if(await hashPw(u.salt,cur)!==u.hash)return fieldError("cur","Current password does not match.");
      if(nw.length<8)return fieldError("new","New password needs at least 8 characters.");
      const all=users(),me=all.find(x=>x.email===u.email);
      me.salt=uid("salt");me.hash=await hashPw(me.salt,nw);saveUsers(all);
      toast("Password updated","ok");pageDashboard();
    };
  }
  render();
}

/* ---------------- pages: about / contact / faq ---------------- */
function pageAbout(){
  shell("about.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Our story</p>
      <p class="kicker">Since 2016</p><h1 class="display">Slow dough, fast fire,<br>neighbourhood first</h1></div>
    <div class="split" style="padding:30px 0;align-items:center">
      <div class="product-img"><img src="${img(4252146)}" alt="SliceWorks chef preparing dough" style="height:400px"></div>
      <div><p class="muted" style="margin-bottom:14px">SliceWorks started as a single wood-fired oven behind Mercer Street market, run by two friends who believed delivery pizza deserved the same care as the best seat in a Naples pizzeria.</p>
      <p class="muted" style="margin-bottom:14px">Nine years on we run eight neighbourhood kitchens, but the rules have not changed: dough proofed for 48 hours, sauce made every morning, mozzarella torn by hand, and a 450°C stone oven in every kitchen.</p>
      <p class="muted">We hire locally, pay our riders properly, and donate every unclaimed pizza at close to neighbourhood shelters. Good pizza should be good for the street it is baked on.</p>
      <div class="hero-stats" style="color:var(--ink)"><div><b style="color:var(--red)">8</b><span>kitchens</span></div>
      <div><b style="color:var(--red)">1.2M</b><span>pizzas baked</span></div><div><b style="color:var(--red)">4.8 ★</b><span>average rating</span></div></div></div>
    </div>
    <div class="grid g3" style="padding-bottom:10px">
      ${[["🌾","48-hour dough","Slow fermentation builds flavour and a crust that blisters, stays chewy and never sits heavy."],
         ["🍅","Sauce every morning","San Marzano-style tomatoes, basil and sea salt. Nothing from a tin, nothing reheated."],
         ["🧀","Torn, not shredded","Fresh mozzarella torn by hand melts in pools — the way pizza was meant to look."]]
        .map(c=>`<div class="card step"><div class="num">${c[0]}</div><h3>${c[1]}</h3><p class="muted small" style="margin-top:8px">${c[2]}</p></div>`).join("")}
    </div>
    <div class="split" style="padding:36px 0;align-items:center">
      <div><p class="kicker">Around the table</p><h2 class="display" style="font-size:2rem;margin:8px 0 12px">Pizza is a group project</h2>
      <p class="muted">Family feasts, office Fridays, first dates over a burrata — our favourite reviews are the ones that mention who was at the table. That is why the builder saves your creation, why points are generous, and why every kitchen has a big table by the oven.</p>
      <div style="display:flex;gap:12px;margin-top:20px;flex-wrap:wrap"><a class="btn" href="menu.html">See the menu</a><a class="btn ghost" href="locations.html">Find a kitchen</a></div></div>
      <div class="product-img"><img src="${img(5718076)}" alt="Friends sharing food at SliceWorks" style="height:360px"></div>
    </div>
    <section class="section" style="padding:20px 0 10px"><div class="sec-head"><div><p class="kicker">Reviews</p><h2 class="display">The regulars have spoken</h2></div></div>
    <div class="grid g3">${reviewCards(REVIEW_POOL.slice(3,6))}</div></section>
  </div>`);
}
function pageContact(){
  shell("contact.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / Contact</p>
      <p class="kicker">We reply within one working day</p><h1 class="display">Talk to SliceWorks</h1></div>
    <div class="split" style="grid-template-columns:1.4fr 1fr;padding:28px 0 10px">
      <form class="card" id="contact-form" style="padding:28px" novalidate>
        <div class="form-grid">
          <div class="field" id="f-cname"><label for="c-name">Your name</label><input id="c-name" value="${esc(currentUser()?.name||"")}" placeholder="Alex Morgan"><p class="err"></p></div>
          <div class="field" id="f-cemail"><label for="c-email">Email</label><input id="c-email" type="email" value="${esc(currentUser()?.email||"")}" placeholder="you@example.com"><p class="err"></p></div>
          <div class="field" id="f-ctopic"><label for="c-topic">Topic</label><select id="c-topic">
            <option>Order help</option><option>Table booking</option><option>Feedback</option>
            <option>Catering & events</option><option>Jobs</option><option>Something else</option></select><p class="err"></p></div>
          <div class="field"><label for="c-order">Order number (optional)</label><input id="c-order" placeholder="SW-XXXXXX"></div>
          <div class="field full" id="f-cmsg"><label for="c-msg">Message</label><textarea id="c-msg" rows="5" placeholder="Tell us what happened, or what you are planning…"></textarea><p class="err"></p></div>
        </div>
        <button class="btn" type="submit" style="margin-top:18px">Send message</button>
        <p class="small muted" id="contact-done" style="margin-top:14px"></p>
      </form>
      <div>
        <div class="card" style="padding:24px;margin-bottom:18px"><h3 style="margin-bottom:12px">📞 Order hotline</h3>
          <p class="muted">For live orders and anything urgent:</p>
          <p style="margin-top:8px"><a href="tel:+15552148800" style="color:var(--red);font-weight:900;font-size:1.2rem">+1 (555) 214-8800</a></p>
          <p class="small muted" style="margin-top:8px">Daily 10:00 – 23:00</p></div>
        <div class="card" style="padding:24px;margin-bottom:18px"><h3 style="margin-bottom:12px">✉️ Email</h3>
          <p><a href="mailto:hello@sliceworks.example" style="color:var(--red);font-weight:700">hello@sliceworks.example</a></p>
          <p class="small muted" style="margin-top:8px">Catering and events: events@sliceworks.example</p></div>
        <div class="card" style="padding:24px"><h3 style="margin-bottom:12px">🏠 Head kitchen</h3>
          <p class="muted">214 Mercer Street, Downtown<br>Open daily 10:00 – 23:00</p>
          <a class="btn ghost sm" href="locations.html" style="margin-top:14px">All 8 locations</a></div>
      </div>
    </div>
  </div>`);
  $("#contact-form").onsubmit=e=>{
    e.preventDefault();clearErrors();
    const name=$("#c-name").value.trim(),email=$("#c-email").value.trim(),msg=$("#c-msg").value.trim();
    if(name.length<2)return fieldError("cname","Please add your name.");
    if(!emailOk(email))return fieldError("cemail","Please enter a valid email address.");
    if(msg.length<10)return fieldError("cmsg","Please write a little more (at least 10 characters).");
    const all=store.get("messages",[]);
    all.unshift({name,email,topic:$("#c-topic").value,order:$("#c-order").value.trim(),msg,at:Date.now()});
    store.set("messages",all);
    $("#contact-done").innerHTML="✅ Thanks, "+esc(name.split(" ")[0])+" — your message is with our team. We reply to <b>"+esc(email)+"</b> within one working day.";
    e.target.reset();toast("Message sent","ok");
  };
}
function pageFaq(){
  const faqs=[
   ["How long does delivery take?","Most orders arrive in 20–32 minutes depending on your kitchen and the time of day. The tracking page shows your live stage and arrival time from the moment you order."],
   ["What does delivery cost?","Delivery is $2.49–$3.49 depending on distance, calculated exactly at checkout. Orders over $30 deliver free with code FREEDEL, and Gold SlicePoints members get free Friday delivery."],
   ["Can I customise any pizza?","Yes — every pizza offers four sizes, five crusts (including gluten-free and cheese-stuffed) and twelve extra toppings. The pizza builder goes further: four sauces, four cheese options and a saved-creation library."],
   ["How do SlicePoints work?","Earn 1 point per $1 spent, plus 50 points when you join. Every 200 points takes $5 off at checkout. Tiers unlock extra perks: Silver gets a birthday side, Gold free Friday delivery, Platinum early access to limited pizzas."],
   ["Which promo codes can I use?","FIRSTPIZZA takes 30% off your first order over $15, SLICE20 takes 20% off orders over $25, and FREEDEL removes the delivery fee over $30. Deal bundles carry their own extra-saving codes — one code per order, but codes stack with SlicePoints."],
   ["Do you have vegetarian, spicy and gluten-free options?","Plenty. Filter the menu by vegetarian or spicy, choose the gluten-free base on any pizza or in the builder, and pick vegan cheese in the builder. Allergen information is listed on every product page."],
   ["Can I order for pickup?","Absolutely — choose pickup at checkout and pick your kitchen. Orders are boxed and ready at the counter in 12–15 minutes, and tracking tells you the moment yours is ready."],
   ["What if something is wrong with my order?","Call the hotline on +1 (555) 214-8800 with your order number, or message us through the contact page. If we got it wrong, we remake it or refund it — your choice."],
   ["How do I reorder my usual?","Sign in and open My orders in your dashboard — every past order has a one-tap reorder button. Saved builder creations reorder just as fast."],
   ["Do you cater events?","Yes — weddings, office parties and everything between. Choose Catering & events on the contact page and our events team will build a menu around your headcount."]
  ];
  shell("faq.html",`<div class="wrap">
    <div class="page-head"><p class="crumb"><a href="index.html">Home</a> / FAQ</p>
      <p class="kicker">Good questions</p><h1 class="display">Frequently asked questions</h1></div>
    <div class="toolbar" style="margin-top:26px"><input class="search" id="faq-search" type="search" placeholder="Search answers…" aria-label="Search FAQ"></div>
    <div id="faq-list" style="padding-bottom:10px"></div>
    <div class="promo-strip"><div><h3 style="font-size:1.3rem">Still hungry for answers?</h3>
      <p style="opacity:.9">Our team replies within one working day — faster on the hotline.</p></div>
      <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn gold" href="contact.html">Contact us</a>
      <a class="btn ghost" href="tel:+15552148800" style="color:#fff;border-color:rgba(255,255,255,.6)">Call +1 (555) 214-8800</a></div></div>
  </div>`);
  function render(){
    const q=$("#faq-search").value.trim().toLowerCase();
    const list=faqs.filter(f=>!q||(f[0]+" "+f[1]).toLowerCase().includes(q));
    $("#faq-list").innerHTML=list.length?list.map((f,i)=>`<div class="faq-item ${i===0&&!q?"open":""}">
      <button type="button">${esc(f[0])}<span>▾</span></button><div class="ans">${esc(f[1])}</div></div>`).join("")
      :`<div class="card empty"><div class="big">🤔</div><h3>No answer matches that</h3><p class="muted">Try different words, or ask us directly below.</p></div>`;
    $$(".faq-item button").forEach(b=>b.onclick=()=>b.parentElement.classList.toggle("open"));
  }
  $("#faq-search").oninput=render;render();
}

/* ---------------- router ---------------- */
(function init(){
  document.documentElement.dataset.theme=store.get("theme","light");
  const page=document.body.dataset.page;
  const routes={index:pageIndex,menu:pageMenu,product:pageProduct,builder:pageBuilder,deals:pageDeals,
    locations:pageLocations,cart:pageCart,checkout:pageCheckout,tracking:pageTracking,
    login:pageLogin,signup:pageSignup,forgot:pageForgot,dashboard:pageDashboard,
    about:pageAbout,contact:pageContact,faq:pageFaq};
  (routes[page]||pageIndex)();
})();
