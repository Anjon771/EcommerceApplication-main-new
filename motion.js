// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Thirty seconds, stopped at one, then the door opens
  function scene(p) {
    const r = part(p, 0.12, 0.66), t = p < 0.12 ? 30 : Math.max(1, Math.round(30 - r * 29)); $("tm").textContent = "0:" + String(t).padStart(2, "0"); const run = p > 0.12 && p < 0.7;
    $("gl").setAttribute("fill", run ? "#ffd25e" : "#8a7bc4"); $("nd").setAttribute("transform", `translate(${236 + (run ? Math.sin(p * 70) * 34 : 0)} 300) scale(${run ? 0.9 + Math.cos(p * 70) * 0.1 : 1} 1)`);
    const a = Math.min(part(p, 0.03, 0.1), 1 - part(p, 0.13, 0.2)), b = Math.min(part(p, 0.54, 0.67), 1 - part(p, 0.72, 0.78)), k = Math.max(a, b); $("fi").setAttribute("transform", `translate(482 ${390 + (1 - k) * 260})`); $("go").setAttribute("fill", k > 0.95 ? "#c93a30" : "#ff5a4e"); $("tm").setAttribute("fill", t < 4 && Math.floor(p * 160) % 2 ? "#ff5a4e" : "#7cff9e");
    const o = part(p, 0.77, 0.84); $("dr").setAttribute("transform", `translate(${66 * o * 0.86} 0) scale(${1 - o * 0.86} 1)`); $("dr").style.opacity = o > 0 ? 1 : 0; $("nd").style.opacity = p > 0.85 ? 0 : 1; $("ot").style.opacity = part(p, 0.85, 0.9); $("ot").setAttribute("transform", `translate(0 ${(1 - part(p, 0.85, 0.92)) * -40})`);
  }
  const AT = [0, 0.26, 0.52, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
