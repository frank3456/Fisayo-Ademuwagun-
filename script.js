(() => {
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (
      e.key === "F12" ||
      ((e.ctrlKey || e.metaKey) && e.shiftKey && ["i", "j", "c"].includes(k)) ||
      ((e.ctrlKey || e.metaKey) && ["u", "s"].includes(k))
    ) {
      e.preventDefault();
    }
  });

  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.querySelector(".nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const syncScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    root.style.setProperty("--scroll-p", progress.toFixed(4));
    if (!reducedMotion) {
      const offset = Math.min(24, window.scrollY * 0.06);
      root.style.setProperty("--plate-y", `${offset.toFixed(1)}px`);
    }
  };
  window.addEventListener("scroll", syncScroll, { passive: true });
  syncScroll();

  const sections = [...document.querySelectorAll("main section[id]")];
  const navItems = [...document.querySelectorAll(".nav-links a[data-nav]")];
  if (sections.length && navItems.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navItems.forEach((item) => {
            item.classList.toggle("active", item.dataset.nav === id);
          });
        });
      },
      { rootMargin: "-35% 0px -50% 0px" }
    );
    sections.forEach((s) => sectionObserver.observe(s));
  }

  const reveals = [...document.querySelectorAll(".reveal")];
  if (reveals.length) {
    if (reducedMotion) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    }
  }

  const typedEl = document.getElementById("typed-text");
  if (typedEl) {
    const full = typedEl.dataset.text || "";
    if (reducedMotion) {
      typedEl.textContent = full;
    } else {
      let idx = 0;
      const step = () => {
        if (idx <= full.length) {
          typedEl.textContent = full.slice(0, idx++);
          setTimeout(step, 50);
        }
      };
      step();
    }
  }

  const filterBtns = [...document.querySelectorAll(".filter-btn")];
  const cards = [...document.querySelectorAll(".projects-grid .card")];
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  const projectModal = document.getElementById("project-modal");
  const closeProjectModal = document.getElementById("close-project-modal");
  const pmStack = document.getElementById("project-modal-stack");
  const pmTitle = document.getElementById("project-modal-title");
  const pmSummary = document.getElementById("project-modal-summary");
  const pmLink = document.getElementById("project-modal-link");
  const pmWa = document.getElementById("project-modal-wa");
  const waInputEl = document.getElementById("wa-input");

  if (projectModal && closeProjectModal) {
    const hideProject = () => projectModal.classList.remove("open");
    closeProjectModal.addEventListener("click", hideProject);
    projectModal.addEventListener("click", (e) => {
      if (e.target === projectModal) hideProject();
    });

    cards.forEach((card) => {
      const inspectBtn = card.querySelector(".card-inspect");
      if (!inspectBtn) return;
      inspectBtn.addEventListener("click", () => {
        const title = card.dataset.title || "";
        pmStack.textContent = card.dataset.stack || "";
        pmTitle.textContent = title;
        pmSummary.textContent = card.dataset.summary || "";
        pmLink.href = card.dataset.url || "#";
        pmWa.onclick = () => {
          hideProject();
          if (waInputEl) {
            waInputEl.value = `Hi Fisayo, I want a build similar to ${title}.`;
            waInputEl.focus();
          }
        };
        projectModal.classList.add("open");
      });
    });
  }

  const calcBtn = document.getElementById("calculate-btn");
  const resultEl = document.getElementById("result");
  if (calcBtn && resultEl) {
    calcBtn.addEventListener("click", () => {
      const rev = parseFloat(document.getElementById("revenue").value);
      const exp = parseFloat(document.getElementById("expenses").value);
      if (Number.isNaN(rev) || Number.isNaN(exp) || rev < 0 || exp < 0) {
        resultEl.textContent = "Enter valid non-negative numbers.";
        resultEl.style.color = "#dc2626";
        return;
      }
      const diff = rev - exp;
      const margin = rev > 0 ? ((diff / rev) * 100).toFixed(1) : "0.0";
      if (diff >= 0) {
        resultEl.textContent = `Profit: ₦${diff.toLocaleString()} (${margin}% margin)`;
        resultEl.style.color = "#0f4c5c";
      } else {
        resultEl.textContent = `Loss: ₦${Math.abs(diff).toLocaleString()} (${margin}% margin)`;
        resultEl.style.color = "#dc2626";
      }
    });
  }

  const toast = document.getElementById("toast");
  const notify = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(notify._t);
    notify._t = setTimeout(() => toast.classList.remove("show"), 2400);
  };

  const modal = document.getElementById("device-modal");
  const openChecker = document.getElementById("open-checker-btn");
  const closeModal = document.getElementById("close-modal");
  const urlInput = document.getElementById("site-url");
  const preview = document.getElementById("device-preview-container");
  if (modal && openChecker && closeModal && urlInput && preview) {
    openChecker.addEventListener("click", () => {
      modal.classList.add("open");
      urlInput.focus();
    });
    const hide = () => {
      modal.classList.remove("open");
      preview.innerHTML = "";
    };
    closeModal.addEventListener("click", hide);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) hide();
    });
    document.querySelectorAll(".device-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const raw = urlInput.value.trim();
        if (!/^https?:\/\//i.test(raw)) {
          notify("Enter a valid https:// URL");
          return;
        }
        const widths = { mobile: "390px", tablet: "768px", desktop: "100%" };
        const w = widths[btn.dataset.device] || "100%";
        preview.innerHTML = `<iframe src="${raw}" style="width:${w};margin:0 auto;display:block;" sandbox="allow-scripts allow-same-origin"></iframe>`;
      });
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      projectModal?.classList.remove("open");
      if (modal?.classList.contains("open")) {
        modal.classList.remove("open");
        if (preview) preview.innerHTML = "";
      }
    }
  });

  const waBox = document.querySelector(".wa-box");
  const waLog = document.getElementById("wa-log");
  const waForm = document.getElementById("wa-form");
  const waInput = document.getElementById("wa-input");
  const waPresence = document.getElementById("wa-presence");
  if (waBox && waLog && waForm && waInput) {
    const phone = waBox.dataset.phone;
    const nowTime = () =>
      new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    let typingTimer;
    waInput.addEventListener("input", () => {
      if (!waPresence) return;
      waPresence.innerHTML = `<i class="dot"></i> Typing...`;
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => {
        waPresence.innerHTML = `<i class="dot"></i> Online`;
      }, 900);
    });

    document.querySelectorAll(".wa-chips button").forEach((chip) => {
      chip.addEventListener("click", () => {
        waInput.value = chip.dataset.text || "";
        waInput.focus();
      });
    });

    waForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = waInput.value.trim();
      if (!text) return;

      const bubble = document.createElement("div");
      bubble.className = "bubble out";
      const p = document.createElement("span");
      p.textContent = text;
      const tm = document.createElement("time");
      tm.textContent = `${nowTime()} · ✓✓`;
      bubble.append(p, tm);
      waLog.appendChild(bubble);
      waLog.scrollTop = waLog.scrollHeight;

      waInput.value = "";
      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }
})();
