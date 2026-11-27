/**
 * ============================================================================
 * LÓGICA PRINCIPAL DO CARDÁPIO INTERATIVO 3D — MAGNO'S BURGUER
 * ============================================================================
 * Responsabilidades:
 * 1. Carregar e salvar configurações locais (localStorage)
 * 2. Renderizar abas de categorias, Destaques da Black November e catálogo
 * 3. Controlar modal de produto (3D/RA, variações, adicionais, observações)
 * 4. Gerenciar carrinho e montar mensagem formatada para o WhatsApp
 */

(() => {
  "use strict";

  // Chaves do localStorage
  const STORAGE_KEYS = {
    settings: "magnos_3d_settings_v1",
    cart: "magnos_3d_cart_v1"
  };

  // Estado em memória da aplicação
  const state = {
    settings: loadSettings(),
    cart: loadCart(),
    activeCategoryId: window.MAGNOS_CATEGORIES[0].id,
    modalProduct: null,
    modalQuantity: 1,
    modalSelectedVariantId: null,
    modalSelectedAddons: new Set()
  };

  // Referências rápidas aos elementos fixos do DOM
  const dom = {
    restaurantNameHeader: document.getElementById("restaurantNameHeader"),
    heroModelViewer: document.getElementById("heroModelViewer"),
    heroInspectBtn: document.getElementById("heroInspectBtn"),
    heroArBtn: document.getElementById("heroArBtn"),
    scrollToHighlightsBtn: document.getElementById("scrollToHighlightsBtn"),
    categoryNav: document.getElementById("categoryNav"),
    highlightsTrack: document.getElementById("highlightsTrack"),
    catalogContainer: document.getElementById("catalogContainer"),
    headerCartCount: document.getElementById("headerCartCount"),
    floatingCartBar: document.getElementById("floatingCartBar"),
    floatingCartCount: document.getElementById("floatingCartCount"),
    floatingCartTotal: document.getElementById("floatingCartTotal"),
    productModal: document.getElementById("productModal"),
    productModalContent: document.getElementById("productModalContent"),
    cartModal: document.getElementById("cartModal"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    customerName: document.getElementById("customerName"),
    orderType: document.getElementById("orderType"),
    paymentMethod: document.getElementById("paymentMethod"),
    settingsModal: document.getElementById("settingsModal"),
    settingsStoreName: document.getElementById("settingsStoreName"),
    settingsWhatsapp: document.getElementById("settingsWhatsapp"),
    settingsHeroGlb: document.getElementById("settingsHeroGlb"),
    toastContainer: document.getElementById("toastContainer")
  };

  /* ==========================================================================
     1. UTILITÁRIOS (Formatação, Segurança e Persistência)
     ========================================================================== */

  /** Formata número para Real brasileiro (ex: 43.99 -> "R$ 43,99") */
  function formatBRL(value) {
    if (typeof value !== "number" || Number.isNaN(value)) return "";
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  /** Escapa caracteres especiais para evitar quebra de HTML ou XSS */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Carrega configurações salvas ou aplica os valores padrão */
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings));
      return { ...window.MAGNOS_CONFIG_DEFAULT, ...(saved || {}) };
    } catch {
      return { ...window.MAGNOS_CONFIG_DEFAULT };
    }
  }

  /** Salva configurações no navegador */
  function saveSettings(newSettings) {
    state.settings = { ...state.settings, ...newSettings };
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
    applySettingsToUI();
  }

  /** Carrega carrinho salvo */
  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  /** Persiste o carrinho no navegador */
  function persistCart() {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
  }

  /** Exibe aviso flutuante discreto no canto superior direito */
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "animate-sheet rounded-xl border border-yellow-400/30 bg-[#181b24] px-4 py-2.5 text-xs font-semibold text-white shadow-xl";
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("opacity-0", "transition", "duration-300");
      setTimeout(() => toast.remove(), 300);
    }, 2600);
  }

  /** Busca um produto pelo ID */
  function getProductById(productId) {
    return window.MAGNOS_PRODUCTS.find((item) => item.id === productId) || null;
  }

  /**
   * Gera o bloco de imagem com fallback tipográfico automático.
   * Se o arquivo em `img/` ainda não existir, exibe um quadrado escuro com o nome do produto
   * (igual ao card "Refrigerante Lata 350ml" no 1º print).
   */
  function renderProductImageHtml(product, sizeClass) {
    const safeName = escapeHtml(product.name);
    if (!product.image) {
      return `
        <div class="${sizeClass} flex items-center justify-center rounded-xl border border-white/10 bg-[#1e2029] p-2 text-center">
          <span class="text-xs font-bold leading-snug text-zinc-200">${safeName}</span>
        </div>
      `;
    }

    return `
      <div class="${sizeClass} relative overflow-hidden rounded-xl border border-white/10 bg-[#1e2029]">
        <img
          src="${escapeHtml(product.image)}"
          alt="${safeName}"
          loading="lazy"
          class="h-full w-full object-cover"
          onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
        >
        <div class="hidden h-full w-full items-center justify-center p-2 text-center flex">
          <span class="text-xs font-bold leading-snug text-zinc-200">${safeName}</span>
        </div>
      </div>
    `;
  }

  /** Renderiza o bloco de preço (normal, promocional com selo amarelo ou sem preço fixo) */
  function renderPriceBlockHtml(product) {
    if (product.price === null) {
      return `<p class="mt-1.5 text-xs font-medium text-zinc-400">Opções disponíveis</p>`;
    }

    const currentPrice = `<p class="mt-1.5 text-sm font-extrabold text-white">${formatBRL(product.price)}</p>`;

    if (product.originalPrice && product.discountPercent) {
      return `
        ${currentPrice}
        <div class="mt-1 flex items-center gap-1.5">
          <span class="text-xs text-zinc-400 line-through">${formatBRL(product.originalPrice)}</span>
          <span class="rounded bg-yellow-400 px-1.5 py-0.5 text-[10px] font-extrabold text-zinc-950">${product.discountPercent}%</span>
        </div>
      `;
    }

    return currentPrice;
  }

  /* ==========================================================================
     2. RENDERIZAÇÃO DA INTERFACE
     ========================================================================== */

  /** Aplica nome da loja e link .glb do destaque */
  function applySettingsToUI() {
    dom.restaurantNameHeader.textContent = state.settings.storeName;
    document.title = `${state.settings.storeName} — Cardápio Interativo 3D`;

    if (state.settings.heroModelGlb) {
      dom.heroModelViewer.setAttribute("src", state.settings.heroModelGlb);
    } else {
      dom.heroModelViewer.removeAttribute("src");
    }
  }

  /** Renderiza a barra de abas das categorias (Print 1) */
  function renderCategoryNav() {
    dom.categoryNav.innerHTML = window.MAGNOS_CATEGORIES.map((cat) => {
      const activeClass = cat.id === state.activeCategoryId ? "is-active" : "text-zinc-400 hover:text-white";
      return `
        <button
          type="button"
          data-scroll-category="${escapeHtml(cat.id)}"
          class="category-tab shrink-0 whitespace-nowrap px-3 py-2 text-xs font-semibold transition sm:text-sm ${activeClass}"
        >
          ${escapeHtml(cat.label)}
        </button>
      `;
    }).join("");
  }

  /** Renderiza o carrossel "Destaques da Black November" (Print 1) */
  function renderHighlights() {
    const highlights = window.MAGNOS_PRODUCTS
      .filter((item) => item.highlightOrder !== null)
      .sort((a, b) => a.highlightOrder - b.highlightOrder);

    dom.highlightsTrack.innerHTML = highlights.map((item) => `
      <article class="w-32 shrink-0 sm:w-36">
        <div class="relative">
          <button
            type="button"
            data-open-product="${escapeHtml(item.id)}"
            class="block w-full text-left transition hover:opacity-90"
            aria-label="Abrir detalhes de ${escapeHtml(item.name)}"
          >
            ${renderProductImageHtml(item, "h-32 w-32 sm:h-36 sm:w-36")}
          </button>

          <!-- Botão amarelo '+' no canto inferior direito (igual ao print 1) -->
          <button
            type="button"
            data-quick-add="${escapeHtml(item.id)}"
            title="Adicionar ${escapeHtml(item.name)}"
            class="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-400 text-lg font-extrabold text-zinc-950 shadow-lg transition hover:scale-105 hover:bg-yellow-300"
          >
            +
          </button>
        </div>

        <button
          type="button"
          data-open-product="${escapeHtml(item.id)}"
          class="mt-2 block w-full text-left"
        >
          <h3 class="line-clamp-2 text-xs font-bold text-white sm:text-sm">${escapeHtml(item.name)}</h3>
          ${item.price !== null ? renderPriceBlockHtml(item) : ""}
        </button>
      </article>
    `).join("");
  }

  /** Renderiza todas as categorias e suas listas de itens (Prints 2, 3 e 4) */
  function renderCatalog() {
    dom.catalogContainer.innerHTML = window.MAGNOS_CATEGORIES.map((category) => {
      const items = window.MAGNOS_PRODUCTS.filter((p) => p.categoryId === category.id);

      const rowsHtml = items.map((item) => `
        <button
          type="button"
          data-open-product="${escapeHtml(item.id)}"
          class="flex w-full items-center justify-between gap-4 border-b border-white/10 p-4 text-left transition last:border-b-0 hover:bg-white/[0.03]"
        >
          <div class="min-w-0 flex-1">
            <h3 class="text-sm font-bold text-white sm:text-base">${escapeHtml(item.name)}</h3>
            ${item.description
              ? `<p class="mt-1 line-clamp-3 text-xs leading-relaxed text-zinc-400 sm:text-sm">${escapeHtml(item.description)}</p>`
              : ""}
            ${renderPriceBlockHtml(item)}
          </div>

          ${renderProductImageHtml(item, "h-24 w-24 shrink-0 sm:h-28 sm:w-28")}
        </button>
      `).join("");

      return `
        <section id="cat-${escapeHtml(category.id)}" data-category-section="${escapeHtml(category.id)}" class="category-section space-y-3">
          <h2 class="text-base font-extrabold tracking-tight text-white sm:text-lg">
            ${escapeHtml(category.label)}
          </h2>
          <div class="overflow-hidden rounded-2xl border border-white/10 bg-[#15171e]">
            ${rowsHtml}
          </div>
        </section>
      `;
    }).join("");
  }

  /* ==========================================================================
     3. MODAL DE PRODUTO (3D/RA + Variações + Adicionais + Observações)
     ========================================================================== */

  function openProductModal(productId) {
    const product = getProductById(productId);
    if (!product) return;

    state.modalProduct = product;
    state.modalQuantity = 1;
    state.modalSelectedAddons = new Set();
    state.modalSelectedVariantId = product.variants && product.variants.length > 0
      ? product.variants[0].id
      : null;

    renderProductModalContent();
    dom.productModal.classList.remove("hidden");
    dom.productModal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
  }

  function closeModal(modalElement) {
    modalElement.classList.add("hidden");
    modalElement.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
  }

  /** Calcula o valor unitário atual no modal (preço base ou variação + adicionais) */
  function calculateModalUnitPrice() {
    const product = state.modalProduct;
    if (!product) return 0;

    let basePrice = 0;
    if (product.variants && product.variants.length > 0) {
      const selected = product.variants.find((v) => v.id === state.modalSelectedVariantId);
      basePrice = selected ? selected.price : 0;
    } else if (typeof product.price === "number") {
      basePrice = product.price;
    }

    let addonsPrice = 0;
    state.modalSelectedAddons.forEach((addonId) => {
      const addon = window.MAGNOS_BURGER_ADDONS.find((a) => a.id === addonId);
      if (addon) addonsPrice += addon.price;
    });

    return basePrice + addonsPrice;
  }

  function renderProductModalContent() {
    const p = state.modalProduct;
    if (!p) return;

    // Se o produto for o destaque do Hero e houver um .glb configurado nas Settings, usa ele
    const effectiveGlb = p.model3d || (p.id === "artesanal-magnion" ? state.settings.heroModelGlb : "");

    const mediaHtml = effectiveGlb
      ? `
        <div class="relative h-60 w-full bg-[#111319]">
          <model-viewer
            id="modalModelViewer"
            src="${escapeHtml(effectiveGlb)}"
            poster="${escapeHtml(p.image)}"
            alt="${escapeHtml(p.name)} em 3D"
            camera-controls
            auto-rotate
            shadow-intensity="1"
            ar
            ar-modes="webxr scene-viewer quick-look"
          ></model-viewer>
          <button type="button" data-trigger-modal-ar class="absolute bottom-3 right-3 rounded-lg bg-zinc-950/80 px-3 py-1.5 text-xs font-bold text-yellow-400 backdrop-blur transition hover:bg-zinc-900">
            Ver na mesa (RA)
          </button>
        </div>
      `
      : `
        <div class="relative h-56 w-full bg-[#181a24]">
          ${renderProductImageHtml(p, "h-full w-full !rounded-none !border-0")}
        </div>
      `;

    const variantsHtml = p.variants && p.variants.length > 0
      ? `
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold uppercase tracking-wider text-zinc-300">${escapeHtml(p.variantLabel || "Escolha uma opção")}</h4>
            <span class="rounded bg-yellow-400/15 px-2 py-0.5 text-[10px] font-bold text-yellow-300">Obrigatório</span>
          </div>
          <div class="space-y-1.5">
            ${p.variants.map((v) => {
              const checked = v.id === state.modalSelectedVariantId;
              return `
                <label class="flex cursor-pointer items-center justify-between rounded-xl border ${checked ? "border-yellow-400 bg-yellow-400/10" : "border-white/10 bg-white/[0.03]"} px-3.5 py-2.5 text-sm transition">
                  <span class="flex items-center gap-2.5">
                    <input type="radio" name="productVariant" value="${escapeHtml(v.id)}" ${checked ? "checked" : ""} class="accent-yellow-400">
                    <span class="text-zinc-100">${escapeHtml(v.name)}</span>
                  </span>
                  <span class="text-xs font-bold text-zinc-300">${v.price > 0 ? formatBRL(v.price) : "A definir"}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>
      `
      : "";

    const addonsHtml = p.allowBurgerAddons
      ? `
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold uppercase tracking-wider text-zinc-300">Turbinar pedido (Opcional)</h4>
            <span class="text-[11px] text-zinc-400">Molhos e entradinha</span>
          </div>
          <div class="space-y-1.5">
            ${window.MAGNOS_BURGER_ADDONS.map((addon) => {
              const checked = state.modalSelectedAddons.has(addon.id);
              return `
                <label class="flex cursor-pointer items-center justify-between rounded-xl border ${checked ? "border-yellow-400 bg-yellow-400/10" : "border-white/10 bg-white/[0.03]"} px-3.5 py-2.5 text-sm transition">
                  <span class="flex items-center gap-2.5">
                    <input type="checkbox" data-toggle-addon="${escapeHtml(addon.id)}" ${checked ? "checked" : ""} class="accent-yellow-400">
                    <span class="text-zinc-100">${escapeHtml(addon.name)}</span>
                  </span>
                  <span class="text-xs font-bold text-yellow-300">+ ${formatBRL(addon.price)}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>
      `
      : "";

    const unitTotal = calculateModalUnitPrice();
    const finalTotal = unitTotal * state.modalQuantity;

    dom.productModalContent.innerHTML = `
      <div class="relative">
        ${mediaHtml}
        <button data-close-modal="productModal" type="button" class="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-sm font-bold text-white backdrop-blur transition hover:bg-black" aria-label="Fechar">
          ✕
        </button>
      </div>

      <div class="space-y-5 p-5">
        <div>
          <h3 id="modalProductTitle" class="text-lg font-extrabold text-white">${escapeHtml(p.name)}</h3>
          ${p.description ? `<p class="mt-1.5 text-sm leading-relaxed text-zinc-300">${escapeHtml(p.description)}</p>` : ""}
          ${renderPriceBlockHtml(p)}
        </div>

        ${variantsHtml}
        ${addonsHtml}

        <div>
          <label for="modalItemNotes" class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-300">Observações</label>
          <textarea id="modalItemNotes" rows="2" placeholder="Ex: sem picles, ponto da carne, gelo e limão..." class="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-400 focus:outline-none"></textarea>
        </div>

        <div class="flex items-center gap-3 pt-1">
          <!-- Controle de quantidade -->
          <div class="flex items-center rounded-xl border border-white/10 bg-white/5">
            <button type="button" data-modal-qty="-1" class="px-3.5 py-2.5 text-base font-bold text-white transition hover:text-yellow-400">−</button>
            <span id="modalQtyDisplay" class="min-w-[28px] text-center text-sm font-bold text-white">${state.modalQuantity}</span>
            <button type="button" data-modal-qty="1" class="px-3.5 py-2.5 text-base font-bold text-white transition hover:text-yellow-400">+</button>
          </div>

          <!-- Botão confirmar e adicionar ao carrinho -->
          <button type="button" id="confirmAddProductBtn" class="flex flex-1 items-center justify-between rounded-xl bg-yellow-400 px-4 py-3 text-sm font-extrabold text-zinc-950 transition hover:bg-yellow-300">
            <span>Adicionar</span>
            <span id="modalTotalDisplay">${finalTotal > 0 ? formatBRL(finalTotal) : "Confirmar"}</span>
          </button>
        </div>
      </div>
    `;
  }

  /** Atualiza apenas os números do modal sem recriar o <model-viewer> (evita recarregar o 3D) */
  function updateModalNumbers() {
    const qtyEl = document.getElementById("modalQtyDisplay");
    const totalEl = document.getElementById("modalTotalDisplay");
    if (!qtyEl || !totalEl) return;

    const total = calculateModalUnitPrice() * state.modalQuantity;
    qtyEl.textContent = String(state.modalQuantity);
    totalEl.textContent = total > 0 ? formatBRL(total) : "Confirmar";
  }

  /* ==========================================================================
     4. CARRINHO E WHATSAPP
     ========================================================================== */

  function addItemToCart({ product, variant, addons, notes, quantity }) {
    const unitPrice = (variant ? variant.price : (product.price || 0))
      + addons.reduce((acc, a) => acc + a.price, 0);

    // Gera chave única para agrupar itens idênticos
    const signature = [
      product.id,
      variant ? variant.id : "",
      addons.map((a) => a.id).sort().join(","),
      notes.trim().toLowerCase()
    ].join("|");

    const existing = state.cart.find((c) => c.signature === signature);
    if (existing) {
      existing.quantity += quantity;
    } else {
      state.cart.push({
        signature,
        productId: product.id,
        name: product.name,
        variantName: variant ? variant.name : "",
        addonNames: addons.map((a) => a.name),
        notes: notes.trim(),
        unitPrice,
        quantity
      });
    }

    persistCart();
    updateCartUI();
    showToast(`${product.name} adicionado ao pedido`);
  }

  /** Atualiza contadores no header, barra flutuante e lista dentro do modal */
  function updateCartUI() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    dom.headerCartCount.textContent = String(totalQty);
    dom.floatingCartCount.textContent = String(totalQty);
    dom.floatingCartTotal.textContent = formatBRL(totalValue);
    dom.cartSubtotal.textContent = formatBRL(totalValue);

    if (totalQty > 0) {
      dom.floatingCartBar.classList.remove("hidden");
    } else {
      dom.floatingCartBar.classList.add("hidden");
    }

    if (state.cart.length === 0) {
      dom.cartItemsContainer.innerHTML = `
        <div class="py-10 text-center">
          <p class="text-sm font-semibold text-zinc-300">Seu pedido está vazio</p>
          <p class="mt-1 text-xs text-zinc-500">Toque em qualquer item do cardápio para começar.</p>
        </div>
      `;
      return;
    }

    dom.cartItemsContainer.innerHTML = state.cart.map((item, idx) => `
      <div class="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
        <div class="min-w-0 flex-1">
          <h4 class="text-sm font-bold text-white">${escapeHtml(item.name)}</h4>
          ${item.variantName ? `<p class="mt-0.5 text-xs text-yellow-300">${escapeHtml(item.variantName)}</p>` : ""}
          ${item.addonNames.length > 0 ? `<p class="mt-0.5 text-xs text-zinc-400">+ ${escapeHtml(item.addonNames.join(", "))}</p>` : ""}
          ${item.notes ? `<p class="mt-1 text-xs italic text-zinc-400">Obs: ${escapeHtml(item.notes)}</p>` : ""}
          <p class="mt-1.5 text-xs font-extrabold text-white">
            ${item.unitPrice > 0 ? formatBRL(item.unitPrice * item.quantity) : "Valor a confirmar"}
          </p>
        </div>

        <div class="flex items-center rounded-lg border border-white/10 bg-[#101219]">
          <button type="button" data-cart-qty="${idx}" data-delta="-1" class="px-2.5 py-1 text-sm font-bold text-zinc-200 hover:text-yellow-400">−</button>
          <span class="min-w-[22px] text-center text-xs font-bold text-white">${item.quantity}</span>
          <button type="button" data-cart-qty="${idx}" data-delta="1" class="px-2.5 py-1 text-sm font-bold text-zinc-200 hover:text-yellow-400">+</button>
        </div>
      </div>
    `).join("");
  }

  /** Monta a mensagem formatada e abre o WhatsApp */
  function sendOrderToWhatsapp() {
    if (state.cart.length === 0) {
      showToast("Adicione pelo menos um item antes de enviar.");
      return;
    }

    const phone = String(state.settings.whatsapp || "").replace(/\D/g, "");
    if (phone.length < 10) {
      showToast("Configure um número de WhatsApp válido em Configurar.");
      return;
    }

    const customer = dom.customerName.value.trim() || "Não informado";
    const type = dom.orderType.value;
    const payment = dom.paymentMethod.value;
    const totalValue = state.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

    const lines = [
      `*NOVO PEDIDO — ${state.settings.storeName.toUpperCase()}*`,
      "",
      `*Cliente:* ${customer}`,
      `*Modalidade:* ${type}`,
      `*Pagamento:* ${payment}`,
      "",
      "*Itens:*"
    ];

    state.cart.forEach((item) => {
      const subtotalText = item.unitPrice > 0 ? formatBRL(item.unitPrice * item.quantity) : "valor a confirmar";
      lines.push(`• ${item.quantity}x ${item.name} (${subtotalText})`);
      if (item.variantName) lines.push(`   Opção: ${item.variantName}`);
      if (item.addonNames.length > 0) lines.push(`   Adicionais: ${item.addonNames.join(", ")}`);
      if (item.notes) lines.push(`   Obs: ${item.notes}`);
    });

    lines.push("", `*Total estimado:* ${formatBRL(totalValue)}`);

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  /** Aciona a Realidade Aumentada no model-viewer ou orienta o usuário no desktop */
  function triggerAR(viewerElement) {
    if (!viewerElement || !viewerElement.getAttribute("src")) {
      showToast("Adicione um arquivo .glb em Configurar para projetar em RA.");
      return;
    }

    if (viewerElement.canActivateAR) {
      viewerElement.activateAR();
    } else {
      showToast("RA disponível em celulares Android/iOS compatíveis via HTTPS.");
    }
  }

  /* ==========================================================================
     5. EVENTOS (Delegação centralizada — evita bugs com aspas no HTML)
     ========================================================================== */

  function bindEvents() {
    // Cliques globais delegados
    document.addEventListener("click", (event) => {
      // Fechar qualquer modal pelo botão X
      const closeBtn = event.target.closest("[data-close-modal]");
      if (closeBtn) {
        const targetModal = document.getElementById(closeBtn.dataset.closeModal);
        if (targetModal) closeModal(targetModal);
        return;
      }

      // Navegação pelas abas de categorias
      const tabBtn = event.target.closest("[data-scroll-category]");
      if (tabBtn) {
        const catId = tabBtn.dataset.scrollCategory;
        state.activeCategoryId = catId;
        renderCategoryNav();
        const section = document.getElementById(`cat-${catId}`);
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      // Botão '+' amarelo nos Destaques
      const quickAddBtn = event.target.closest("[data-quick-add]");
      if (quickAddBtn) {
        const product = getProductById(quickAddBtn.dataset.quickAdd);
        if (!product) return;

        // Se o item tiver variações obrigatórias (ex: sabor/tamanho), abre o modal para escolher
        if (product.variants && product.variants.length > 0) {
          openProductModal(product.id);
        } else {
          addItemToCart({ product, variant: null, addons: [], notes: "", quantity: 1 });
        }
        return;
      }

      // Abrir detalhes do produto
      const openProdBtn = event.target.closest("[data-open-product]");
      if (openProdBtn) {
        openProductModal(openProdBtn.dataset.openProduct);
        return;
      }

      // Controle de quantidade dentro do modal de produto
      const modalQtyBtn = event.target.closest("[data-modal-qty]");
      if (modalQtyBtn) {
        const delta = Number(modalQtyBtn.dataset.modalQty);
        state.modalQuantity = Math.max(1, state.modalQuantity + delta);
        updateModalNumbers();
        return;
      }

      // Confirmar adição do produto no modal
      if (event.target.closest("#confirmAddProductBtn")) {
        const p = state.modalProduct;
        if (!p) return;

        const variant = p.variants
          ? p.variants.find((v) => v.id === state.modalSelectedVariantId) || null
          : null;
        const addons = window.MAGNOS_BURGER_ADDONS.filter((a) => state.modalSelectedAddons.has(a.id));
        const notesInput = document.getElementById("modalItemNotes");

        addItemToCart({
          product: p,
          variant,
          addons,
          notes: notesInput ? notesInput.value : "",
          quantity: state.modalQuantity
        });

        closeModal(dom.productModal);
        return;
      }

      // Botão RA dentro do modal de produto
      if (event.target.closest("[data-trigger-modal-ar]")) {
        triggerAR(document.getElementById("modalModelViewer"));
        return;
      }

      // Controle de quantidade dentro do carrinho
      const cartQtyBtn = event.target.closest("[data-cart-qty]");
      if (cartQtyBtn) {
        const idx = Number(cartQtyBtn.dataset.cartQty);
        const delta = Number(cartQtyBtn.dataset.delta);
        const item = state.cart[idx];
        if (!item) return;

        item.quantity += delta;
        if (item.quantity <= 0) {
          state.cart.splice(idx, 1);
        }
        persistCart();
        updateCartUI();
      }
    });

    // Mudança de variação ou adicionais no modal de produto
    dom.productModalContent.addEventListener("change", (event) => {
      if (event.target.name === "productVariant") {
        state.modalSelectedVariantId = event.target.value;
        // Atualiza visual dos cards de rádio sem recarregar o model-viewer
        renderProductModalContent();
        return;
      }

      if (event.target.dataset.toggleAddon) {
        const addonId = event.target.dataset.toggleAddon;
        if (event.target.checked) {
          state.modalSelectedAddons.add(addonId);
        } else {
          state.modalSelectedAddons.delete(addonId);
        }
        updateModalNumbers();
      }
    });

    // Fecha modais ao clicar no fundo escuro (backdrop)
    [dom.productModal, dom.cartModal, dom.settingsModal].forEach((modal) => {
      modal.addEventListener("click", (event) => {
        if (event.target === modal) closeModal(modal);
      });
    });

    // Fecha modais com tecla ESC
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        [dom.productModal, dom.cartModal, dom.settingsModal].forEach(closeModal);
      }
    });

    // Botões do Hero
    dom.heroInspectBtn.addEventListener("click", () => openProductModal("artesanal-magnion"));
    dom.heroArBtn.addEventListener("click", () => triggerAR(dom.heroModelViewer));
    dom.scrollToHighlightsBtn.addEventListener("click", () => {
      document.getElementById("highlightsSection").scrollIntoView({ behavior: "smooth" });
    });

    // Abrir carrinho (header e barra flutuante)
    const openCart = () => {
      updateCartUI();
      dom.cartModal.classList.remove("hidden");
      dom.cartModal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
    };
    document.getElementById("openCartHeaderBtn").addEventListener("click", openCart);
    document.getElementById("openCartFloatingBtn").addEventListener("click", openCart);

    // Ações do carrinho
    document.getElementById("clearCartBtn").addEventListener("click", () => {
      state.cart = [];
      persistCart();
      updateCartUI();
      showToast("Carrinho limpo.");
    });
    document.getElementById("sendWhatsappBtn").addEventListener("click", sendOrderToWhatsapp);

    // Configurações
    document.getElementById("openSettingsBtn").addEventListener("click", () => {
      dom.settingsStoreName.value = state.settings.storeName;
      dom.settingsWhatsapp.value = state.settings.whatsapp;
      dom.settingsHeroGlb.value = state.settings.heroModelGlb;
      dom.settingsModal.classList.remove("hidden");
      dom.settingsModal.classList.add("flex");
      document.body.classList.add("overflow-hidden");
    });

    document.getElementById("saveSettingsBtn").addEventListener("click", () => {
      saveSettings({
        storeName: dom.settingsStoreName.value.trim() || window.MAGNOS_CONFIG_DEFAULT.storeName,
        whatsapp: dom.settingsWhatsapp.value.trim(),
        heroModelGlb: dom.settingsHeroGlb.value.trim()
      });
      closeModal(dom.settingsModal);
      showToast("Configurações salvas!");
    });

    // Atualiza a aba ativa automaticamente conforme o usuário rola a página (Scroll Spy)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          const catId = visible.target.dataset.categorySection;
          if (catId && catId !== state.activeCategoryId) {
            state.activeCategoryId = catId;
            renderCategoryNav();
          }
        }
      },
      { rootMargin: "-140px 0px -65% 0px", threshold: 0.01 }
    );

    document.querySelectorAll("[data-category-section]").forEach((sec) => observer.observe(sec));
  }

  /* ==========================================================================
     6. INICIALIZAÇÃO
     ========================================================================== */
  function init() {
    applySettingsToUI();
    renderCategoryNav();
    renderHighlights();
    renderCatalog();
    updateCartUI();
    bindEvents();
  }

  init();
})();
