// enquiry-form.js
(function () {
  const EMAILJS_PUBLIC_KEY = "iGSHsgTYbTWNLalqA";
  const EMAILJS_SERVICE_ID = "service_uymbexz";
  const EMAILJS_TEMPLATE_ID = "template_vixskaq";
  const OWNER_EMAIL = "nanda.in17022000@gmail.com";

  // Where to inject modals (placeholders)
  const slots = {
    combo: "enquiry-slot-combo",
    ts: "enquiry-slot-ts",
  };

  // Config for both sections
  const configs = [
    {
      key: "combo",
      prefix: "combo",
      purposeName: "purpose",
      buyBtnSelector: ".best-sellers .buy-btn",
      productAttr: "data-product",
    },
    {
      key: "ts",
      prefix: "ts",
      purposeName: "tsPurpose",
      buyBtnSelector: ".ts-buy-btn",
      productAttr: "data-product",
    },
  ];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function ensureEmailJS() {
    if (window.emailjs) return true;
    try {
      await loadScript("https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js");
      if (window.emailjs) {
        emailjs.init(EMAILJS_PUBLIC_KEY);
        console.log("EmailJS initialized (universal enquiry)");
        return true;
      }
      return false;
    } catch (e) {
      console.error("EmailJS load failed", e);
      return false;
    }
  }

  async function fetchTemplate() {
    const res = await fetch("enquiry-template.html", { cache: "no-store" });
    if (!res.ok) throw new Error("Template load failed: enquiry-template.html");
    return await res.text();
  }

  function renderTemplate(html, { prefix, purposeName }) {
    return html
      .replaceAll("{{PREFIX}}", prefix)
      .replaceAll("{{PURPOSE_NAME}}", purposeName);
  }

  function bindModal(prefix, purposeName) {
    const modal = document.getElementById(`${prefix}EnquiryModal`);
    const closeBtn = document.getElementById(`${prefix}EnquiryClose`);
    const form = document.getElementById(`${prefix}EnquiryForm`);
    const prodNameInp = document.getElementById(`${prefix}EnquiryProductName`);
    const prodTitle = document.getElementById(`${prefix}EnquiryProductTitle`);
    const successBox = document.getElementById(`${prefix}EnquirySuccess`);

    if (!modal || !form) return null;

    function openModal(productName) {
      if (prodNameInp) prodNameInp.value = productName || "";
      if (prodTitle) prodTitle.textContent = productName || "Selected Product";
      if (successBox) successBox.style.display = "none";
      modal.classList.add("open");
    }

    function closeModal() {
      modal.classList.remove("open");
      form.reset();
      if (successBox) successBox.style.display = "none";
    }

    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById(`${prefix}Name`)?.value.trim();
      const phone = document.getElementById(`${prefix}Phone`)?.value.trim();
      const email = document.getElementById(`${prefix}Email`)?.value.trim();
      const product = prodNameInp ? prodNameInp.value.trim() : "";
      const comment = document.getElementById(`${prefix}Comment`)?.value.trim();
      const locality = document.getElementById(`${prefix}Locality`)?.value.trim();
      const area = document.getElementById(`${prefix}Area`)?.value.trim();
      const pincode = document.getElementById(`${prefix}Pincode`)?.value.trim();
      const district = document.getElementById(`${prefix}District`)?.value.trim();
      const state = document.getElementById(`${prefix}State`)?.value.trim();

      const purposes = Array.from(
        document.querySelectorAll(`#${prefix}EnquiryForm input[name="${purposeName}"]:checked`)
      ).map((i) => i.value);

      if (!name || !phone || !email || !locality || !area || !pincode || !district || !state) {
        alert("Please fill all required fields.");
        return;
      }
      if (purposes.length === 0) {
        alert("Please select at least one use purpose (Personal / Business).");
        return;
      }

      const ok = await ensureEmailJS();
      if (!ok) {
        alert("Email service is not available right now. Please try again later.");
        return;
      }

      const templateParams = {
        product_name: product || "General product enquiry",
        user_name: name,
        user_phone: phone,
        user_email: email,
        purposes: purposes.join(", "),
        comment: comment || "",
        locality,
        area,
        pincode,
        district,
        state,
        page_url: window.location.href,
        to_email: OWNER_EMAIL,
      };

      emailjs
        .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(() => {
          if (successBox) successBox.style.display = "block";
          form.reset();
          setTimeout(closeModal, 2000);
        })
        .catch((err) => {
          console.error("EMAIL ERROR", err);
          alert("Something went wrong while sending your enquiry. Please try again.");
        });
    });

    return { openModal };
  }

  async function init() {
    // 1) load template once
    const template = await fetchTemplate();

    // 2) inject both modals where placeholders exist
    configs.forEach((cfg) => {
      const slotId = slots[cfg.key];
      const slot = document.getElementById(slotId);
      if (!slot) return;
      slot.innerHTML = renderTemplate(template, { prefix: cfg.prefix, purposeName: cfg.purposeName });
    });

    // 3) bind modals
    const modalApis = {};
    configs.forEach((cfg) => {
      modalApis[cfg.key] = bindModal(cfg.prefix, cfg.purposeName);
    });

    // 4) bind Buy Now buttons
    configs.forEach((cfg) => {
      const api = modalApis[cfg.key];
      if (!api) return;

      document.querySelectorAll(cfg.buyBtnSelector).forEach((btn) => {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          const productName = this.getAttribute(cfg.productAttr) || "Product";
          api.openModal(productName);
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    init().catch((e) => console.error(e));
  });
})();
