(function () {
  document.documentElement.classList.add("js");

  const body = document.body;
  const menuToggle = document.querySelector(".menu-toggle");
  const navDrawer = document.querySelector(".nav-drawer");
  const backToTop = document.querySelector(".back-to-top");
  const whatsappNumber = "919834521438";
  const contactEmail = "info@planteasolution.com";

  const productOptions = [
    "Ripe Banana Powder", "Ripe Banana Flakes", "Raw Papaya Powder",
    "Dehydrated Beetroot Powder", "Dehydrated Garlic Powder", "Dehydrated Tomato Powder",
    "Dehydrated White Onion Powder", "Red Onion Powder", "Dehydrated Green Banana Powder",
    "Banana Peel Powder", "Dehydrated Mint Powder", "Dehydrated Moringa Powder", "Dehydrated Neem Powder",
    "Pudina Fresh", "Red Chilli Kick", "Sweet & Tangy", "Tomato Rich", "Onion Garlic Umami",
    "Tomato Seasoning", "Onion Garlic Seasoning", "Jeera Seasoning", "Khatta Meetha Seasoning",
    "Peri Peri Seasoning", "Chat Masala", "Blend Mattha Masala Powder", "Customised Blend",
    "Other / not listed"
  ];

  /* mobile menu */
  if (menuToggle && navDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = body.classList.toggle("nav-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navDrawer.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        body.classList.remove("nav-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* smooth scroll for same-page anchors */
  document.querySelectorAll('a[href^="#"], a[href*=".html#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || !href.includes("#")) return;
      const [page, hash] = href.split("#");
      const currentPage = window.location.pathname.split("/").pop() || "index.html";
      if (page && page !== currentPage) return;
      const target = hash ? document.getElementById(hash) : null;
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.pushState(null, "", "#" + hash);
    });
  });

  /* product catalogue: group filter + search */
  const filterButtons = document.querySelectorAll("[data-filter]");
  const productCards = document.querySelectorAll(".product-card");
  const categorySections = document.querySelectorAll(".category-section");
  const finder = document.getElementById("finder");
  let activeFilter = "all";

  const applyCatalogue = () => {
    const term = finder ? finder.value.trim().toLowerCase() : "";
    productCards.forEach((card) => {
      const inGroup = activeFilter === "all" || card.dataset.category === activeFilter;
      const matches = !term || card.textContent.toLowerCase().includes(term);
      card.classList.toggle("hide", !(inGroup && matches));
    });
    categorySections.forEach((section) => {
      const anyVisible = section.querySelector(".product-card:not(.hide)");
      section.classList.toggle("hide", !anyVisible);
    });
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      applyCatalogue();
    });
  });
  if (finder) {
    finder.addEventListener("input", applyCatalogue);
    const initialQuery = new URLSearchParams(window.location.search).get("q");
    if (initialQuery) { finder.value = initialQuery; applyCatalogue(); }
  }

  /* enquiry forms: product list, pre-selection */
  const params = new URLSearchParams(window.location.search);
  const productInterest = params.get("product") || "";

  document.querySelectorAll("select[name='product']").forEach((select) => {
    const existing = Array.from(select.options).map((option) => option.value);
    productOptions.forEach((product) => {
      if (!existing.includes(product)) {
        const option = document.createElement("option");
        option.value = product;
        option.textContent = product;
        select.appendChild(option);
      }
    });
    if (productInterest) {
      select.value = productInterest;
      if (select.value !== productInterest) {
        const option = document.createElement("option");
        option.value = productInterest;
        option.textContent = productInterest;
        select.appendChild(option);
        select.value = productInterest;
      }
    }
  });

  document.querySelectorAll("textarea[name='message']").forEach((textarea) => {
    if (productInterest && !textarea.value.trim() && textarea.closest("#food-enquiry")) {
      textarea.value = "Please share details, pack sizes and sample availability for " + productInterest + ".";
    }
  });

  const fieldLines = (form) => {
    const lines = [];
    new FormData(form).forEach((value, key) => {
      if (key !== "form-name" && key !== "bot-field" && String(value).trim()) lines.push(key + ": " + value);
    });
    return lines;
  };

  /* WhatsApp buttons */
  document.querySelectorAll("a[data-whatsapp]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const form = link.closest("form");
      let text = "Hello Plantea Solution, I would like to discuss a requirement.";
      if (form) {
        const lines = fieldLines(form);
        if (lines.length) text = "Hello Plantea Solution, here is my enquiry:\n" + lines.join("\n");
      }
      window.open("https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
  });

  /* enquiry forms: validation + send */
  document.querySelectorAll(".enquiry-form").forEach((form) => {
    const status = form.querySelector(".form-status");

    const setError = (control, message) => {
      const holder = form.querySelector("[data-error-for='" + control.name + "']");
      if (holder) holder.textContent = message;
      control.setAttribute("aria-invalid", message ? "true" : "false");
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;
      form.querySelectorAll("input[required], select[required], textarea[required]").forEach((control) => {
        const value = control.value.trim();
        let message = "";
        if (!value) message = "Please fill this in.";
        else if (control.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = "Please enter a valid email address.";
        setError(control, message);
        if (message && !firstInvalid) firstInvalid = control;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        if (status) status.textContent = "Please check the highlighted fields.";
        return;
      }

      const subject = form.dataset.subject || "Enquiry";
      const lines = fieldLines(form);
      const sendByEmail = () => {
        const mailto = "mailto:" + contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
        if (status) status.textContent = "Your enquiry is ready in your email app. Please review and send it.";
        window.location.href = mailto;
      };
      if (status) status.textContent = "Sending your enquiry...";
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)).toString()
      })
        .then((response) => {
          if (!response.ok) throw new Error("send failed");
          form.reset();
          if (status) status.textContent = "Thank you. Your enquiry has been sent. We will reply to the email address you gave.";
        })
        .catch(sendByEmail);
    });
  });

  /* back to top */
  const onScroll = () => {
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 560);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backToTop) backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();
