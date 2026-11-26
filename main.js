/* ---------- CONFIG ----------
   Set the address inquiries should go to. If left empty, the form copies the
   brief to the clipboard and opens Instagram so the brand can DM it instead. */
const CONFIG = {
  email: "",
  instagram: "https://www.instagram.com/abbeylanephillipss/",
};

/* ---------- DATA ---------- */
const REELS = {
  travel: [
    ["travel-omni-las-colinas", "Omni Las Colinas", "Hotel stay · Irving, TX"],
    ["travel-jungle-airbnb", "Jungle Airbnb", "Airbnb stay"],
    ["travel-kimpton-shorebreak", "Kimpton Shorebreak", "Hotel stay · Huntington Beach"],
    ["travel-lakeside-airbnb", "Lakeside Airbnb", "Airbnb stay"],
    ["travel-mayan-monkey", "Mayan Monkey Hotel", "Hotel stay · Mexico"],
    ["travel-hilton", "Hilton Hotels", "Hilton Dallas Lincoln Centre"],
  ],
  sports: [
    ["sports-college-football-playoffs", "College Football Playoffs", "Game-day coverage"],
    ["sports-dallas-cowboys", "Dallas Cowboys", "Christmas game in Dallas"],
    ["sports-academy", "Academy Sports + Outdoors", "Retail partnership"],
    ["sports-remington-park", "Remington Park Casino", "Venue feature"],
    ["sports-cosm", "Cosm", "Immersive game-day viewing"],
    ["sports-fifa-world-cup", "FIFA World Cup", "Watch-party content"],
  ],
  ent: [
    ["ent-catalina-island-flyer", "Catalina Island Flyer", "Experience"],
    ["ent-patron-acl", "Patrón ACL Pop-Up", "Festival activation"],
    ["ent-resort-pass", "ResortPass", "Resort day pass"],
    ["ent-island-7-eleven", "Island 7-Eleven", "Store opening"],
    ["ent-meow-wolf", "Meow Wolf", "Immersive art"],
    ["ent-capital-one-lounge", "Capital One Lounge", "Airport lounge · Denver"],
  ],
  eats: [
    ["eats-mickey-mantles", "Mickey Mantle's", "Steakhouse · girl dinner"],
    ["eats-chef-competition", "Chef Competition", "Oklahoma cook-off"],
    ["eats-pops-route-66", "POPS Route 66", "Soda ranch experience"],
    ["eats-taco-bueno", "Taco Bueno", "Limited-time menu launch"],
    ["eats-la-la-land", "La La Land", "Café opening · OKC"],
    ["eats-food-tour", "Food Tour", "Isla Mujeres"],
  ],
};
const DURATIONS = {}; // filled lazily from metadata

const PHOTOS = [
  "travel-0441c8","sports-62a5cf","ent-c45932","eats-22477d","travel-1165d9","sports-a8f320",
  "ent-0ded61","eats-37c70a","travel-29e1fe","sports-ca517a","ent-2a6794","eats-39a103",
  "travel-693574","sports-21dcd1","ent-8223ea","eats-4f04d6","travel-eeb8a9","sports-eb8ff1",
  "ent-9340cb","eats-767263","travel-62b315","sports-d71fb8","ent-e9688d","eats-fec435",
  "travel-2b3a3e","sports-ee92e5","ent-3d9be4","eats-abf62d","ent-fd128f","eats-df485a",
  "sports-e055a6","ent-32ae7e",
];

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- NAV hide on scroll ---------- */
(() => {
  const nav = $("#nav");
  let last = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-hidden", y > last && y > 400);
    last = y;
  }, { passive: true });
})();

/* ---------- Hero word rotator ---------- */
(() => {
  const el = $(".rotator em");
  const words = JSON.parse(el.dataset.words);
  let i = 0;
  if (reduced) return;
  setInterval(() => {
    el.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % words.length;
      el.textContent = words[i];
      el.classList.remove("out");
      el.classList.add("in");
      void el.offsetWidth;
      el.classList.remove("in");
    }, 500);
  }, 2600);
})();

/* ---------- Lazy autoplay for hero reels ---------- */
const lazyVideoIO = new IntersectionObserver((entries) => {
  entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      if (!reduced) v.play().catch(() => {});
    } else {
      v.pause();
    }
  });
}, { threshold: 0.25 });
$$(".hero__stack video").forEach((v) => lazyVideoIO.observe(v));

/* ---------- Work rail ---------- */
const rail = $("#rail");
let currentCat = "travel";

function renderRail(cat) {
  currentCat = cat;
  rail.innerHTML = "";
  REELS[cat].forEach(([slug, title, sub], idx) => {
    const card = document.createElement("article");
    card.className = "rcard";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Play ${title} reel`);
    card.style.animationDelay = `${idx * 70}ms`;
    card.innerHTML = `
      <div class="rcard__media">
        <img src="assets/poster/${slug}.webp" alt="" loading="lazy">
        <video muted loop playsinline preload="none"></video>
        <span class="rcard__play" aria-hidden="true">▶</span>
        <span class="rcard__dur" data-slug="${slug}">${DURATIONS[slug] || "Reel"}</span>
      </div>
      <h3>${title}</h3>
      <p>${sub}</p>`;
    const v = $("video", card);
    const start = () => {
      if (!v.src) {
        v.src = `assets/video/${slug}.mp4`;
        v.addEventListener("loadedmetadata", () => {
          DURATIONS[slug] = `${v.duration.toFixed(1)}s`;
          $(".rcard__dur", card).textContent = DURATIONS[slug];
        }, { once: true });
      }
      v.play().then(() => card.classList.add("is-playing")).catch(() => {});
    };
    const stop = () => { v.pause(); card.classList.remove("is-playing"); };
    if (matchMedia("(hover: hover)").matches) {
      card.addEventListener("mouseenter", start);
      card.addEventListener("mouseleave", stop);
    }
    card.addEventListener("click", () => openLightbox(cat, idx));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(cat, idx); }
    });
    rail.appendChild(card);
  });
  rail.scrollTo({ left: 0 });
}

$$(".tabs button").forEach((b) => b.addEventListener("click", () => {
  $$(".tabs button").forEach((x) => x.setAttribute("aria-selected", x === b));
  renderRail(b.dataset.cat);
}));
$$(".rail__controls .circle").forEach((b) => b.addEventListener("click", () => {
  rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * 0.8, behavior: "smooth" });
}));
renderRail("travel");

/* ---------- Lightbox ---------- */
const lb = $("#lightbox");
const lbVideo = $("#lbVideo");
let lbIndex = 0;
let lbCat = "travel";

function loadLightbox() {
  const [slug, title, sub] = REELS[lbCat][lbIndex];
  lbVideo.poster = `assets/poster/${slug}.webp`;
  lbVideo.src = `assets/video/${slug}.mp4`;
  $("#lbCap").textContent = `${title} · ${sub}`;
  lbVideo.play().catch(() => {});
}
function openLightbox(cat, idx) {
  $$(".rcard video").forEach((v) => v.pause());
  lbCat = cat; lbIndex = idx;
  lb.showModal();
  loadLightbox();
}
function step(d) {
  const n = REELS[lbCat].length;
  lbIndex = (lbIndex + d + n) % n;
  loadLightbox();
}
$(".lightbox__close").addEventListener("click", () => lb.close());
$(".lightbox__prev").addEventListener("click", () => step(-1));
$(".lightbox__next").addEventListener("click", () => step(1));
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
lb.addEventListener("close", () => { lbVideo.pause(); lbVideo.removeAttribute("src"); lbVideo.load(); });
lb.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});

/* ---------- Gallery wall ---------- */
(() => {
  const wall = $("#wall");
  const cols = 4;
  for (let c = 0; c < cols; c++) {
    const col = document.createElement("div");
    col.className = "wall__col";
    const mine = PHOTOS.filter((_, i) => i % cols === c);
    // duplicate so the loop is seamless
    [...mine, ...mine].forEach((name, i) => {
      const img = document.createElement("img");
      img.src = `assets/img/${name}.webp`;
      img.alt = i < mine.length ? "Abbey Lane content photo" : "";
      img.loading = "lazy";
      col.appendChild(img);
    });
    wall.appendChild(col);
  }
})();

/* ---------- Count-up + reveal ---------- */
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = +(el.dataset.decimals || 0);
  const pre = el.dataset.prefix || "";
  const suf = el.dataset.suffix || "";
  const fmt = (n) => {
    const s = n.toFixed(dec);
    return pre + (el.dataset.sep ? (+s).toLocaleString("en-US") : s) + suf;
  };
  if (reduced) { el.textContent = fmt(target); return; }
  const t0 = performance.now();
  const dur = 1600;
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = fmt(target * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    $$("[data-count]", e.target).forEach(countUp);
    revealIO.unobserve(e.target);
  });
}, { threshold: 0.2 });

$$(".section-head, .about__copy, .about__photos, .stats, .insights .card, .quote, .steps li, .pkg, .faq__list, .book__intro, .form")
  .forEach((el) => { el.classList.add("reveal"); revealIO.observe(el); });

/* ---------- Booking form ---------- */
$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const status = $("#formStatus");
  let ok = true;
  ["name", "brand", "email"].forEach((n) => {
    const input = f.elements[n];
    const bad = !input.value.trim() || (n === "email" && !/^\S+@\S+\.\S+$/.test(input.value));
    input.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) { status.textContent = "Please fill in your name, brand and a valid email."; return; }

  const types = $$('input[name="type"]:checked', f).map((i) => i.value).join(", ") || "Not specified";
  const brief =
`Hi Abbey! New collab inquiry:

Name: ${f.elements.name.value}
Brand: ${f.elements.brand.value}
Email: ${f.elements.email.value}
Collab type: ${types}
Package: ${f.elements.pkg.value}

${f.elements.message.value}`;

  if (CONFIG.email) {
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Collab inquiry: ${f.elements.brand.value}`)}&body=${encodeURIComponent(brief)}`;
    status.textContent = "Opening your email app…";
  } else {
    try { await navigator.clipboard.writeText(brief); } catch {}
    status.textContent = "Brief copied! Paste it in a DM on Instagram (opening now).";
    setTimeout(() => window.open(CONFIG.instagram, "_blank", "noopener"), 900);
  }
});

$("#year").textContent = new Date().getFullYear();
