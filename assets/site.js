"use strict";
const $=id=>document.getElementById(id),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- the app's own sounds, loaded on the first key ---- */
let ac=null;const buf={};
function play(n,vol=.8){
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();
      ["mech_0","mech_1","mech_2","mech_3","space_mech","carriage_slide","bell_bright","paper_fold","stamp"].forEach(x=>
        fetch(`assets/sounds/${x}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>{buf[x]=b;if(x===n)play(n,vol)}).catch(()=>{}))}
    if(ac.state==="suspended")ac.resume();
    if(!buf[n])return;
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.playbackRate.value=.96+Math.random()*.08;g.gain.value=vol;s.connect(g).connect(ac.destination);s.start();
  }catch(e){}
}
const key=c=>c==="\n"?(play("carriage_slide",.7),play("bell_bright",.35)):c===" "?play("space_mech",.7):play(`mech_${Math.random()*4|0}`);

/* ---- the typewriter ---- */
const typed=$("typed"),input=$("input"),HELLO=typed.textContent;let touched=false,auto=null;
const show=t=>{typed.textContent=t};
const bf=$("bf"),flap=()=>{bf.classList.remove("flap");void bf.offsetWidth;bf.classList.add("flap")};
const stop=()=>{clearInterval(auto);auto=null};
function begin(){if(!touched){touched=true;stop();input.value="";show("")}}
function put(c){begin();if(c==="\n"||c===" ")flap();if(c==="back"){play("space_mech",.6);input.value=[...input.value].slice(0,-1).join("")}else{key(c);input.value=(input.value+c).slice(-400)}show(input.value)}
const keys=$("keys"),last=keys.firstElementChild;
["ض ص ث ق ف غ ع ه خ ح ج د","ش س ي ب ل ا ت ن م ك ط","ئ ء ؤ ر لا ى ة و ز ظ ذ"].forEach(r=>{
  const d=document.createElement("div");d.className="keyrow";
  r.split(" ").forEach(c=>{const b=document.createElement("button");b.type="button";b.className="key";b.dataset.k=c;b.textContent=c;d.append(b)});
  keys.insertBefore(d,last)});
keys.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(b)put(b.dataset.k)});
input.addEventListener("focus",begin);
input.addEventListener("input",e=>{
  const v=input.value,c=e.data||(e.inputType==="insertLineBreak"?"\n":""),del=(e.inputType||"").startsWith("delete");
  if(del)play("space_mech",.6);else key(c.slice(-1)||"x");
  if(c==="\n"||c===" ")flap();
  show(v);
  const k=[...keys.querySelectorAll("[data-k]")].find(b=>b.dataset.k===(del?"back":c.slice(-1)));
  if(k){k.classList.add("down");setTimeout(()=>k.classList.remove("down"),110)}
});
if(!calm){let i=0;show("");auto=setInterval(()=>{show(HELLO.slice(0,++i));if(i>=HELLO.length)stop()},85)}

/* ---- the envelope ---- */
const LETTER="يا هند،\nفاكرة لما قلتيلي محدش بقى بيكتب جوابات؟\nأنا قعدت النهارده وكتبتلك واحد.\nكل حرف فيه اتخبط على حدة.\n\nمستني ردك.";let lt=null;
$("open").onclick=()=>{
  play("stamp",.7);$("closed").hidden=true;$("opened").hidden=false;$("close").focus({preventScroll:true});
  const t=$("ltext");clearInterval(lt);
  if(calm){t.textContent=LETTER;return}
  let n=0;t.textContent="";lt=setInterval(()=>{const c=LETTER[n++];t.textContent=LETTER.slice(0,n);key(c);if(n>=LETTER.length)clearInterval(lt)},95)};
$("close").onclick=()=>{clearInterval(lt);play("paper_fold",.7);$("opened").hidden=true;$("closed").hidden=false;$("open").focus({preventScroll:true})};

/* ---- paper, ink, font ---- */
const tex=n=>`url(assets/papers/${n}_original.webp?v=4)`;
const PAPERS=[["مدينة قديمة","#F3CF93",tex("oldcity"),1],["رَق","#F6DFA6",tex("parchment"),1],["كريمي","#F1EBDD",tex("cream")],["مخطوطة","#F6E6BE",tex("manuscript"),1],["بردي","#E3CF9E",tex("papyrus"),1],["كرافت","#D3A878",tex("kraft"),1],["نحاس أخضر","#0F3B28",tex("verdigris"),1,1],["مسطّر","#FCFAF3","repeating-linear-gradient(180deg,transparent 0 48px,#B9CCDF 48px 49.5px)"],["بريد جوي","#EEF3F7",tex("airmail")],["ليلي","#1C2333",tex("night"),0,1]];
const INKS=[["أسود","#1D1A16"],["أزرق","#1E3A78"],["أحمر","#A3201C"],["سيبيا","#5B3A1E"],["أخضر","#2C5330"]];
const FONTS=[["نسخ","naskh"],["رقعة","ruqaa"],["أميري","amiri"],["كوفي","kufi"]];
const pick={papers:0,inks:3,fonts:0},sheet=$("sheet");
function paint(){
  const p=PAPERS[pick.papers],lined=p[0]==="مسطّر";
  sheet.style.backgroundColor=p[1];sheet.style.backgroundImage=p[2];sheet.style.backgroundSize=lined?"auto":p[3]?"100% 100%":"100% auto";
  sheet.style.color=p[4]?"#F1E8D2":INKS[pick.inks][1];
  sheet.style.fontFamily=`${FONTS[pick.fonts][1]},naskh,serif`;
  for(const g in pick)[...$(g).children].forEach((b,i)=>b.setAttribute("aria-pressed",i===pick[g]));
}
for(const [g,list] of [["papers",PAPERS],["inks",INKS],["fonts",FONTS]])list.forEach((x,i)=>{
  const b=document.createElement("button");b.type="button";
  if(g==="inks"){const d=document.createElement("i");d.style.background=x[1];b.append(d)}
  b.append(x[0]);b.onclick=()=>{pick[g]=i;play("mech_1",.6);paint()};$(g).append(b)});
paint();

/* ---- the desk: capsule, charm, desk top ---- */
const CAPS="khayamiya:خيامية|mashrabiya:مشربية|sadaf:صدف|fanoos:فانوس|kufic:كوفي مربع|lotus:لوتس فرعوني|mamluk:نحاس مملوكي|tatreez:تطريز فلاحي|sadu:سدو|zellige:زليج|piercedbrass:نحاس مخرّم|damascene:دمشقي مكفّت|tazhib:تذهيب|iznik:إزنيق|ebru:إبرو|khatam:خاتم كاري|minakari:ميناكاري|arabesque:أرابيسك|bluewhite:أزرق وأبيض|makie:ماكي-إي|meenakari:مينا هندي|azulejo:أزوليجو|jade:يشم باهت|classic:عاجي كلاسيك|leather:جلد سرج|walnut:خشب جوز|marble:رخام|rosegold:ذهب وردي|seaglass:زجاج البحر|olive:زيتوني ميداني|graphite:جرافيت|volcanic:صخر بركاني|voxel:فوكسل|ramadan:رمضان كريم|eid:عيد سعيد|kintsugi:كينتسوغي|khokhloma:خوخلوما|talavera:تالافيرا|millefiori:ميلّيفيوري|artnouveau:آرت نوفو|tartan:ترتان|kente:كنتي|shamnessim:شم النسيم|newyear:ليلة السنة";
const CHARMS="lantern:فانوس رمضان|mashallah:ما شاء الله|crescent:هلال ونجمة|misbaha:سبحة|khatam:نجمة ثمانية|mosque:قبة ومئذنة|dallah:دلّة قهوة|attar:قارورة مسك|mushaf:مصحف صغير";
const DESKS="walnut:خشب جوز|oak:خشب فاتح|zellige:زليج|rug:سجادة|marble:رخام|leather:جلد|felt:لبّاد أخضر";
const again=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
const swing=()=>again($("hang"),"swing");
function shelf(id,label,list,thumb,w,h,use){
  const box=$(id);
  list.split("|").forEach((x,i)=>{
    const [k,n]=x.split(":"),b=document.createElement("button"),im=new Image(w,h);
    b.type="button";b.title=n;b.setAttribute("aria-label",n);im.loading="lazy";im.alt="";im.src=`assets/desk/${thumb}${k}.webp`;b.append(im);
    const on=user=>{[...box.children].forEach(c=>c.setAttribute("aria-pressed",c===b));$(label).textContent=n;use(k,user)};
    b.onclick=()=>on(true);box.append(b);if(!i)on(false)});
}
shelf("caps","capname",CAPS,"t_",224,113,(k,u)=>{if(!u)return;const im=new Image();im.onload=()=>{$("cap").src=im.src;again($("cap"),"in-rail");play("carriage_slide",.6);swing()};im.src=`assets/desk/cap_${k}.webp`});
shelf("charms","charmname",CHARMS,"charm_",420,560,(k,u)=>{if(!u)return;$("charm").src=`assets/desk/charm_${k}.webp`;swing();play("mech_2",.5)});
shelf("desks","deskname",DESKS,"s_",120,120,(k,u)=>{if(!u)return;$("stage").style.backgroundImage=`url(assets/desk/desk_${k}.webp)`;play("mech_1",.5)});
$("stage").onclick=swing;

/* ---- direct link to the newest APK ---- */
fetch("https://api.github.com/repos/iegy/ala/releases/latest").then(r=>r.ok?r.json():null).then(j=>{
  const a=j&&(j.assets||[]).find(x=>x.name.endsWith(".apk"));
  if(a)document.querySelectorAll(".dl").forEach(d=>d.href=a.browser_download_url)}).catch(()=>{});
