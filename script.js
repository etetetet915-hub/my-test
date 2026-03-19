const STORAGE_KEY = "intro_page_theme";

function qs(sel, parent = document) {
  return parent.querySelector(sel);
}

function qsa(sel, parent = document) {
  return Array.from(parent.querySelectorAll(sel));
}

function setTheme(mode) {
  const root = document.documentElement;
  if (mode === "light") root.setAttribute("data-theme", "light");
  else if (mode === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");

  localStorage.setItem(STORAGE_KEY, mode);
  updateThemeToggleLabel(mode);
}

function getStoredTheme() {
  const v = localStorage.getItem(STORAGE_KEY);
  return v === "light" || v === "dark" || v === "system" ? v : "system";
}

function updateThemeToggleLabel(mode) {
  const btn = qs("#themeToggle");
  if (!btn) return;

  const label = mode === "system" ? "시스템" : mode === "light" ? "라이트" : "다크";
  btn.textContent = `테마: ${label}`;
  btn.setAttribute("aria-pressed", mode !== "system" ? "true" : "false");
}

function showToast(message) {
  const el = qs("#toast");
  if (!el) return;
  el.hidden = false;
  el.textContent = message;
  el.classList.remove("is-hiding");

  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => {
    el.hidden = true;
  }, 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.setAttribute("readonly", "");
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

function setupAccordions() {
  qsa("[data-accordion]").forEach((wrap) => {
    const trigger = qs(".accordion-trigger", wrap);
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
      wrap.classList.toggle("is-collapsed", expanded);
    });
  });
}

function setupScrollButtons() {
  qsa("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sel = btn.getAttribute("data-scroll");
      const target = sel ? qs(sel) : null;
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function setupHeaderElevation() {
  const header = qs("[data-elevate-on-scroll]");
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle("is-elevated", window.scrollY > 6);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupActiveNav() {
  const links = qsa(".nav-link");
  const ids = links
    .map((a) => a.getAttribute("href"))
    .filter((h) => h && h.startsWith("#"))
    .map((h) => h.slice(1));

  const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
  if (!sections.length) return;

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.id;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
    },
    { rootMargin: "-30% 0px -60% 0px", threshold: [0.15, 0.25, 0.4, 0.6] },
  );

  sections.forEach((s) => obs.observe(s));
}

function setupThemeToggle() {
  const btn = qs("#themeToggle");
  if (!btn) return;

  const order = ["system", "light", "dark"];
  let mode = getStoredTheme();
  setTheme(mode);

  btn.addEventListener("click", () => {
    const idx = order.indexOf(mode);
    mode = order[(idx + 1) % order.length];
    setTheme(mode);
    showToast(`테마를 “${mode === "system" ? "시스템" : mode === "light" ? "라이트" : "다크"}”로 변경했어요.`);
  });
}

function setupCopySummary() {
  const btn = qs("#copySummary");
  if (!btn) return;
  const summary =
    "김양식 — 사용자에게 가치 있는 서비스를 지향하는 개발자. 컴퓨터공학 전공, 스타트업 웹 개발 2년. 꾸준한 학습/협업/문제해결 강점. '기술은 사람을 위해 존재한다' 신념. 해커톤 팀장·React Native 앱 완성(우수상), 학회 멘토링 경험. 입사 후 문화 적응→도메인 학습→기술 리더 성장(클라우드·MSA).";

  btn.addEventListener("click", async () => {
    const ok = await copyText(summary);
    showToast(ok ? "요약을 클립보드에 복사했어요." : "복사에 실패했어요. 브라우저 권한을 확인해주세요.");
  });
}

function setupPrint() {
  const btn = qs("#printPage");
  if (!btn) return;
  btn.addEventListener("click", () => window.print());
}

function setupYear() {
  const el = qs("#year");
  if (!el) return;
  el.textContent = String(new Date().getFullYear());
}

setupYear();
setupHeaderElevation();
setupScrollButtons();
setupAccordions();
setupThemeToggle();
setupCopySummary();
setupActiveNav();
setupPrint();

