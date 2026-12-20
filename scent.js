const zh = document.documentElement.lang === "zh-Hans";
const $ = (s) => document.querySelector(s);
const scents = [
  [
    "Peau",
    "Rose",
    "Floral / Musk",
    "#f3b6bd",
    "#720e23",
    "none",
    "A velvet booth after midnight",
    [
      "Pink pepper",
      "A flicker of heat, like the first sip of something sparkling.",
    ],
    ["Rose", "Soft petals pressed between the pages of a love letter."],
    ["Skin musk", "A warm trace on the collar of a borrowed shirt."],
  ],
  [
    "Bois",
    "Doré",
    "Woods / Amber",
    "#f3c585",
    "#51240c",
    "hue-rotate(38deg) saturate(1.3)",
    "A sunlit reading room",
    ["Mandarin", "A curl of citrus peel twists in the afternoon light."],
    ["Cedar", "Dry wood shavings and the quiet of a library."],
    ["Amber", "A golden warmth that stays long after sunset."],
  ],
  [
    "Brume",
    "Bleue",
    "Marine / Green",
    "#bed4eb",
    "#102f65",
    "hue-rotate(224deg)",
    "A long walk along the coast",
    ["Sea salt", "A cool breeze carries fine salt across the dunes."],
    ["Iris", "A powdery blue flower opens beside the path."],
    ["Vetiver", "Cool earth and the dark roots of wild grass."],
  ],
];
if (zh) {
  const blends = [
    ["花香 / 麝香", "午夜过后的丝绒卡座",
      ["粉红胡椒", "一丝辛辣在舌尖跳开，像第一口气泡酒。"],
      ["玫瑰", "柔软的花瓣，夹在情书的字里行间。"],
      ["肌肤麝香", "借来的衬衫，衣领上还留着一缕暖意。"]],
    ["木质 / 琥珀", "洒满阳光的书房",
      ["柑橘", "一缕橘皮在午后的光线里打着卷。"],
      ["雪松", "干燥的木屑香，图书馆里的静谧。"],
      ["琥珀", "日落许久，仍有一抹金色的暖意。"]],
    ["海洋 / 绿意", "沿着海岸漫步",
      ["海盐", "凉风携着细盐，轻轻掠过沙丘。"],
      ["鸢尾", "小径旁，一朵蓝花舒展，散出淡淡粉香。"],
      ["香根草", "湿凉的泥土，野草深色的根须。"]],
  ];
  blends.forEach(([family, ...notes], i) => {
    scents[i][2] = family;
    scents[i].splice(6, 4, ...notes);
  });
}
const root = document.documentElement,
  scene = $(".scene"),
  bottle = $(".flacon"),
  art = $("canvas"),
  ctx = art.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let selected = 0,
  frame = 0,
  previous = -1,
  flowers = [],
  pending = false;
const frames = Array.from({ length: 40 }, (_, i) => {
  const image = new Image();
  image.decoding = "async";
  image.onload = requestDraw;
  image.src = (zh ? "../glass/" : "glass/") + i + ".webp";
  return image;
});
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
function palette(el, data) {
  for (const [i, k] of ["bg", "ink", "tint"].entries())
    el.style.setProperty("--" + k, data[3 + i]);
}
function select(i) {
  selected = (i + 3) % 3;
  const d = scents[selected];
  palette(root, d);
  $("h1 span").textContent = d[0];
  $("h1 em").textContent = d[1];
  $("h1").style.fontSize = selected === 2 ? "min(11.9vw, 22svh)" : "";
  $(".print small").textContent = d[0] + " " + d[1];
  $(".edition").textContent = (zh ? "浓香水 · N° 0" : "Eau de parfum  ·  N° 0") + (selected + 1);
  $(".description strong").textContent = d[2];
  $(".controls span").textContent = "0" + (selected + 1) + " / 03";
  previous = -1;
  requestDraw();
}
function visit(i) {
  select(i);
  window.scrollTo({ top: 0, behavior: "instant" });
  $("#find").focus({ preventScroll: true });
}
$(".controls button").onclick = () => select(selected - 1);
$(".controls button:last-child").onclick = () => select(selected + 1);
const modal = $("dialog");
$("#find").onclick = $(".quiz").onclick = () => modal.showModal();
$(".close").onclick = () => modal.close();
scents.forEach((d, i) => {
  const button = document.createElement("button"),
    tile = document.createElement("div");
  tile.className = "tile";
  palette(tile, d);
  const copy = bottle.cloneNode(true);
  copy.querySelector("small").textContent = d[0] + " " + d[1];
  copy.setAttribute("aria-hidden", "true");
  tile.append(copy);
  button.append(tile, d[0] + " " + d[1]);
  const caption = document.createElement("small");
  caption.textContent = d[2] + (zh ? " · 探索 ↗" : " · Explore ↗");
  button.append(caption);
  button.onclick = () => visit(i);
  $(".shelf").append(button);
  const choice = document.createElement("button");
  choice.textContent = d[6];
  choice.onclick = () => {
    modal.close();
    visit(i);
  };
  $(".choices").append(choice);
});

// Draw each petal as a fan of curved ink lines on a transparent plate.
function botanical(seed) {
  const plate = document.createElement("canvas");
  plate.width = plate.height = innerWidth <= 760 ? 640 : 1200;
  const pen = plate.getContext("2d");
  pen.scale(plate.width / 1200, plate.height / 1200);
  pen.translate(600, 600);
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let layer = 0; layer < 4; layer++) {
    const n = 8 - layer;
    pen.rotate(1.6);
    for (let k = 0; k < n; k++) {
      pen.rotate((Math.PI * 2) / n);
      const length = (540 - 113 * layer) * (0.82 + random() * 0.2);
      const bend = (random() - 0.5) * length * 0.5;
      const gradient = pen.createLinearGradient(0, 0, length, 0);
      gradient.addColorStop(0, "#4c0315");
      gradient.addColorStop(0.26, "#af1239");
      gradient.addColorStop(0.75, "#ea3456");
      gradient.addColorStop(1, "#ff8a92");
      pen.strokeStyle = gradient;
      for (let j = -300; j <= 300; j++) {
        const u = j / 300,
          v = length * u;
        const x =
          length *
          (1 -
            0.38 * u * u +
            0.032 * Math.sin(11 * u + k) +
            0.015 * Math.cos(23 * u));
        const y = v * 0.46 + bend;
        pen.globalAlpha = 0.14 + random() * 0.43;
        pen.lineWidth = 1.8;
        pen.beginPath();
        pen.moveTo(0, 0);
        pen.bezierCurveTo(
          length * 0.45,
          v * 0.04 - bend * 0.6,
          x * 0.62,
          v * 0.61 + bend,
          x,
          y,
        );
        pen.stroke();
      }
    }
  }
  return plate;
}
flowers = [botanical(473), botanical(215)];
let lastPainting = "";
function resize() {
  const ratio = Math.min(innerWidth <= 760 ? 1 : 1.6, devicePixelRatio);
  const width = Math.round(scene.clientWidth * ratio);
  const height = Math.round(scene.clientHeight * ratio);
  if (width === art.width && height === art.height) return;
  lastPainting = "";
  art.width = width;
  art.height = height;
  requestDraw();
}
function bloom(x, y, width, angle, index) {
  const size = width * Math.max(art.width, art.height * 0.78);
  ctx.save();
  ctx.translate(x * art.width, y * art.height);
  ctx.rotate(angle);
  ctx.drawImage(flowers[index], -size / 2, -size / 2, size, size);
  ctx.restore();
}
function requestDraw() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(draw);
  }
}
// A local canvas follows the pump through the bottle's rotation and scaling.
const pump = bottle.querySelector(".spray");
const mist = document.createElement("canvas");
mist.width = 840;
mist.height = 360;
mist.setAttribute("aria-hidden", "true");
pump.append(mist);
const sprayCtx = mist.getContext("2d");
let seed = 512;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const drops = Array.from({length: 540}, () => ({
  delay: random() * .31, speed: .55 + random() * .45,
  spread: (random() + random() - 1) * .43,
  radius: .4 + random() ** 4 * 2.4,
}));
function atomize(p) {
  const t = (p - (p >= .715 ? .715 : p >= .515 ? .515 : .355)) / .155;
  if (reduced.matches || t <= 0 || t >= 1) {
    mist.hidden = true;
    pump.style.transform = "";
    return;
  }
  mist.hidden = false;
  const press = ease(t * 12) * (1 - ease((t - .27) * 6));
  pump.style.transform = "translate(-50%," + press * 14 + "%)";
  const c = sprayCtx;
  c.clearRect(0,0,840,360);
  const color = ["255,207,221","255,222,157","198,231,255"][selected];
  for (let i=0;i<14;i++) {
    const age = t-i*.021;
    if (age<=0) continue;
    const x = 835-790*age, y = 185-70*age+9*Math.sin(i+age*6);
    const r = 9+150*age;
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,"rgba("+color+",.18)");
    g.addColorStop(1,"rgba("+color+",0)");
    c.globalAlpha = (1-age)**2;
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  c.fillStyle = "#fff8ef";
  for(const d of drops){
    const age=(t-d.delay)/(1-d.delay);
    if(age<=0) continue;
    const distance=800*d.speed*(1-(1-age)**1.6);
    c.globalAlpha=(1-age)**1.6;
    c.beginPath();
    c.arc(836-distance,180+distance*(d.spread-.085)+40*age*age,d.radius,0,Math.PI*2);
    c.fill();
  }
}
function draw() {
  pending = false;
  const H = scene.clientHeight,
    W = scene.clientWidth,
    mobile = W <= 760;
  const p = clamp(
    -$("#story").getBoundingClientRect().top / ($("#story").offsetHeight - H),
  );
  if (!W || !H) return;
  const turn = reduced.matches ? +(p > 0.2) : ease((p - 0.015) / 0.32);
  const exit = ease(p / 0.16),
    dark = ease((p - 0.19) / 0.14),
    end = ease((p - 0.86) / 0.14);
  const open = reduced.matches ? dark : ease((p - 0.21) / 0.18) * (1 - end);
  const move = dark * (1 - end);
  const wave = reduced.matches ? 0 : Math.sin((p - 0.4) * Math.PI * 5) * open;
  const angle = turn * Math.PI * 2 + wave * 0.67;
  const id = (Math.round((angle * 40) / Math.PI) + 80) % 40;
  if (id !== frame && frames[id].naturalWidth) {
    frame = id;
    $(".flacon img").src = frames[id].src;
  }
  const ink = $(".print");
  ink.style.opacity = clamp((Math.cos(angle) - 0.45) * 3);
  ink.style.transform =
    "translateX(" +
    23 * Math.sin(angle) +
    "%) scaleX(" +
    Math.max(0.01, Math.cos(angle)) +
    ")";
  const tilt = reduced.matches
    ? 0
    : -12 * (1 - turn) + Math.sin(turn * Math.PI) * 37 + end * 10 + wave * 7;
  const zoom =
    1 +
    (reduced.matches ? 0 : Math.sin(turn * Math.PI) * 0.64) +
    move * (mobile ? -0.29 : 0.035);
  bottle.style.transform =
    "translate(-50%,-50%) translate(" +
    (mobile ? 0 : move * 24) +
    "vw," +
    (mobile ? move * 10 : move * 5) +
    "svh) rotate(" +
    tilt +
    "deg) scale(" +
    zoom +
    ")";
  $(".cap").style.transform =
    "translate(-50%," + -open * 88 + "%) rotate(" + wave * 12 + "deg)";
  atomize(p);
  $(".cover").style.opacity = 1 - exit;
  $(".cover").style.transform =
    "scale(" + (reduced.matches ? 1 : 1 + exit * 0.55) + ")";
  $(".bottom").style.opacity = 1 - exit;
  $(".bottom").inert = exit > 0.85;
  $(".shadow").style.opacity = 1 - dark;
  $(".aura").style.opacity = dark;
  scene.classList.toggle("dark", dark > 0.5);
  $(".skip").style.opacity = dark;
  $(".skip").inert = dark < 0.5;
  $(".meter").style.opacity = move;
  const position = (p - 0.3) / 0.2;
  const note = Math.max(0, Math.min(2, Math.floor(position)));
  if (note !== previous) {
    const data = scents[selected][7 + note];
    $(".notes .eyebrow").textContent =
      "0" + (note + 1) + " / " + (zh ? ["前调", "中调", "后调"][note] : ["Opening", "Heart", "Base"][note] + " note");
    $(".notes h2").textContent = data[0];
    $(".notes p").textContent = data[1];
    document
      .querySelectorAll(".meter i")
      .forEach((bar, i) => bar.classList.toggle("on", i <= note));
    previous = note;
  }
  const step = clamp(position - note);
  $(".notes").style.opacity = ease(step * 6) * (1 - ease((step - 0.79) * 5));
  $(".notes").style.transform =
    "translateY(-50%) translateY(" +
    (reduced.matches ? 0 : 28 - 56 * step) +
    "px)";
  // Keep the two phone backgrounds still while the glass turns.
  // Only repaint when the palette, size or light/dark scene changes.
  const painting = [mobile, selected, mobile ? dark > .5 : p].join(":");
  if (lastPainting === painting) return;
  lastPainting = painting;
  paintFlowers(mobile ? 0 : p, mobile ? Number(dark > .5) : dark,
    mobile ? Number(dark > .5) : move, mobile ? 0 : end);
}
function paintFlowers(p, dark, move, end) {
  ctx.clearRect(0, 0, art.width, art.height);
  const t = reduced.matches ? 0 : p;
  art.style.filter = scents[selected][5];
  ctx.globalAlpha = 0.88 - dark * 0.48;
  bloom(0.99 - 0.18 * move, 0.01 + 0.42 * move, 0.43 + 0.5 * dark, -t * 2.7, 0);
  bloom(-0.04 + 0.23 * end, 0.9 + 0.14 * move, 0.53 + 0.6 * dark, t * 3.7, 1);
  if (dark > 0) bloom(0.55, 0.15, 1.7 * dark, 0.3 - t * 2, 1);
  if (!dark) {
    ctx.globalCompositeOperation = "destination-out";
    for (const [x, y] of [
      [0.93, 0.06],
      [0.08, 0.91],
    ]) {
      const a = x * art.width,
        b = y * art.height;
      const mask = ctx.createRadialGradient(a, b, 0, a, b, art.width * 0.19);
      mask.addColorStop(0, "#000c");
      mask.addColorStop(1, "#0000");
      ctx.fillStyle = mask;
      ctx.fillRect(0, 0, art.width, art.height);
    }
    ctx.globalCompositeOperation = "source-over";
  }
}
resize();
select(0);
addEventListener("scroll", requestDraw, { passive: true });
addEventListener("resize", resize);
reduced.onchange = requestDraw;
