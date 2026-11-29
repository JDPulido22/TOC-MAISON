(() => {
  const CATEGORY_LABELS = {
    clasico: "Clásico",
    deportivo: "Deportivo",
    premium: "Premium"
  };

  const config = window.TOC_CONFIG || {};
  const whatsappLines = config.whatsappLines || [
    { label: "Asesor 1", display: "300 820 3689", number: "573008203689" },
    { label: "Asesor 2", display: "300 456 9032", number: "573004569032" }
  ];
  const initialVisibleCount = config.initialVisibleCount || 12;
  const products = window.TOC_PRODUCTS || [];

  let activeFilter = "todos";
  let showAll = false;

  const gridEl = document.getElementById("productGrid");
  const actionsEl = document.getElementById("catalogActions");
  const toggleAllBtn = document.getElementById("toggleAllBtn");
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");

  const modal = document.getElementById("watchModal");
  const modalClose = document.getElementById("modalClose");
  const modalImage = document.getElementById("modalImage");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const modalWhatsapp1 = document.getElementById("modalWhatsapp1");
  const modalWhatsapp2 = document.getElementById("modalWhatsapp2");

  function whatsappUrl(phoneNumber, message) {
    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  }

  function updateFilterCounts() {
    const counts = {
      todos: products.length,
      clasico: products.filter((p) => p.category === "clasico").length,
      deportivo: products.filter((p) => p.category === "deportivo").length,
      premium: products.filter((p) => p.category === "premium").length
    };

    document.querySelectorAll(".filter-count").forEach((el) => {
      const key = el.dataset.count;
      if (key && counts[key] !== undefined) {
        el.textContent = `(${counts[key]})`;
      }
    });
  }

  function openModal(product) {
    const message = `Hola, TOC Maison. Quisiera información sobre el modelo ${product.name}.`;
    modalImage.src = product.image;
    modalImage.alt = `Reloj ${product.name}`;
    modalCategory.textContent = CATEGORY_LABELS[product.category] || product.category;
    modalTitle.textContent = product.name;
    modalDescription.textContent = product.description;

    if (modalWhatsapp1 && whatsappLines[0]) {
      modalWhatsapp1.href = whatsappUrl(whatsappLines[0].number, message);
    }
    if (modalWhatsapp2 && whatsappLines[1]) {
      modalWhatsapp2.href = whatsappUrl(whatsappLines[1].number, message);
    }

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  function renderProducts() {
    const filtered = products.filter(
      (p) => activeFilter === "todos" || p.category === activeFilter
    );
    const shouldTruncate =
      !showAll &&
      activeFilter === "todos" &&
      filtered.length > initialVisibleCount;

    const visible = shouldTruncate
      ? filtered.slice(0, initialVisibleCount)
      : filtered;

    gridEl.innerHTML = visible
      .map((product) => {
        const productIndex = products.indexOf(product);
        const label = CATEGORY_LABELS[product.category] || product.category;
        const msg = `Hola, TOC Maison. Quisiera información sobre el modelo ${product.name}.`;
        const waButtons = whatsappLines
          .map((line, idx) => {
            const extraClass = idx === 1 ? " wa-alt" : "";
            return `
              <a
                class="wa${extraClass}"
                href="${whatsappUrl(line.number, msg)}"
                target="_blank"
                rel="noopener"
                aria-label="Consultar ${product.name} con ${line.label} (${line.display})"
              >
                ◉ ${line.display}
              </a>
            `;
          })
          .join("");

        return `
          <article class="product">
            <div class="product-media" data-index="${productIndex}" role="button" tabindex="0" aria-label="Ver ${product.name}">
              <img src="${product.image}" alt="Reloj ${product.name}" decoding="async">
              <span class="product-badge">${label}</span>
            </div>
            <div class="product-info">
              <h3>${product.name}</h3>
              <p>${product.description}</p>
              <div class="wa-group">
                ${waButtons}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    if (activeFilter === "todos" && filtered.length > initialVisibleCount) {
      actionsEl.classList.remove("hidden");
      toggleAllBtn.textContent = showAll
        ? "Mostrar menos modelos"
        : `Ver toda la colección (${filtered.length})`;
    } else {
      actionsEl.classList.add("hidden");
    }
  }

  document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.filter;
      showAll = activeFilter !== "todos";
      renderProducts();
    });
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", () => {
      showAll = !showAll;
      renderProducts();
    });
  }

  gridEl.addEventListener("click", (event) => {
    const media = event.target.closest(".product-media");
    if (!media) return;
    const product = products[Number(media.dataset.index)];
    if (product) openModal(product);
  });

  gridEl.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const media = event.target.closest(".product-media");
    if (!media) return;
    event.preventDefault();
    const product = products[Number(media.dataset.index)];
    if (product) openModal(product);
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });

  document.querySelectorAll(".whatsapp-link[data-wa-index]").forEach((link) => {
    const idx = Number(link.dataset.waIndex);
    const line = whatsappLines[idx];
    if (line) {
      link.href = whatsappUrl(
        line.number,
        "Hola, TOC Maison. Quisiera conocer su catálogo de relojes."
      );
    }
  });

  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  updateFilterCounts();
  renderProducts();
})();
