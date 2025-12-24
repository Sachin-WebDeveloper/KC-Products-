async function loadInto(selector, url) {
  const el = document.querySelector(selector);
  if (!el) return;
  const res = await fetch(url, { cache: "no-cache" });
  el.innerHTML = await res.text();
}

function initHeader() {
  const hamburger = document.getElementById("hamburger");
  const sideMenu  = document.getElementById("sideMenu");
  const closeBtn  = document.getElementById("closeBtn");

  if (!hamburger || !sideMenu || !closeBtn) return;

  hamburger.addEventListener("click", () => {
    const isOpen = sideMenu.classList.contains("active");
    if (isOpen) {
      sideMenu.classList.remove("active");
      hamburger.classList.remove("open");
    } else {
      sideMenu.classList.add("active");
      hamburger.classList.add("open");
    }
  });

  closeBtn.addEventListener("click", () => {
    sideMenu.classList.remove("active");
    hamburger.classList.remove("open");
  });

  window.addEventListener("load", () => {
    const elements = document.querySelectorAll(
      ".menu-section nav, .menu-section .logo img, .menu-section .menu-center ul li, .menu-section .phone"
    );
    elements.forEach(el => (el.style.animationPlayState = "running"));
  });

  document.querySelectorAll(".menu-center ul li a, .side-menu ul li a").forEach(link => {
    link.addEventListener("click", function (event) {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;

      event.preventDefault();

      const currentPage = window.location.pathname.split("/").pop() || "index.html";
      const targetPage  = href.split("/").pop();

      sideMenu.classList.remove("active");
      hamburger.classList.remove("open");

      if (currentPage === targetPage) {
        window.location.reload();
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        window.location.href = href;
      }
    });
  });
}

function initFooterMap() {
  const mapFrame = document.getElementById("userLocationMap");
  if (!mapFrame) return;

  function fallback() {
    mapFrame.src = "https://www.google.com/maps?q=Om+Ayurvedic+Pharmacy,+Meerut&output=embed";
  }

  if (!navigator.geolocation) return fallback();

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      mapFrame.src = `https://www.google.com/maps?q=${lat},${lon}&z=15&output=embed`;
    },
    fallback
  );
}

(async function () {
  await loadInto("#siteHeader", "header.html");
  initHeader();

  await loadInto("#siteFooter", "footer.html");
  initFooterMap();
})();
