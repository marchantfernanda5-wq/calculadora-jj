/**
 * JJ Container — Calculadora de Envío (Profesional)
 * - Bootstrap 5 + Bootstrap Icons (framework + componentes)
 * - BEM para clases propias
 * - JS moderno: data-driven, helpers, validación, localStorage, UX
 *
 * Reglas de negocio:
 * - 6m: Base $160.000 (carga + descarga) + $2.000/km, EXCEPTO radio urbano <= 7 km => solo base
 * - 12m: Servicio de rampla (sin descarga): $3.000/km
 */

(() => {
  // ========================
  // 1) Configuración (data)
  // ========================
  const PRICING = {
    c6: {
      label: "Contenedor marítimo 6 m",
      base: 160000,
      perKm: 2000,
      urbanKmLimit: 7,
      includes: "Incluye carga y descarga",
      modeShort: "Base + km",
      badge: "Modo: 6 m",
    },
    c12: {
      label: "Contenedor marítimo 12 m",
      base: 0,
      perKm: 3000,
      urbanKmLimit: 0,
      includes: "Servicio de rampla (sin descarga)",
      modeShort: "Solo km",
      badge: "Modo: 12 m",
    },
  };

  const STORAGE_KEY = "jjcontainer_shipping_calc_v2";

  // ========================
  // 2) Helpers
  // ========================
  const $ = (sel) => document.querySelector(sel);

  const moneyCLP = (value) => {
    const n = Number.isFinite(value) ? value : 0;
    return new Intl.NumberFormat("es-CL", {
      style: "currency",
      currency: "CLP",
      maximumFractionDigits: 0,
    }).format(n);
  };

  const parseKm = (raw) => {
    const cleaned = String(raw ?? "").replace(",", ".").trim();
    if (cleaned === "") return null;
    const n = Number.parseFloat(cleaned);
    if (!Number.isFinite(n) || n < 0) return NaN;
    return n;
  };

  const getKeyFromRange = (rangeValue) => (rangeValue === "0" ? "c6" : "c12");

  const buildWhatsAppLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;

  const roundPeso = (n) => Math.round(n);

  // ========================
  // 3) DOM
  // ========================
  const el = {
    containerRange: $("#containerRange"),
    containerLabel: $("#containerLabel"),
    rateLabel: $("#rateLabel"),
    modeShort: $("#modeShort"),
    serviceHint: $("#serviceHint"),

    km: $("#km"),
    btnUseExample: $("#btnUseExample"),

    totalValue: $("#totalValue"),
    totalSub: $("#totalSub"),
    breakdownList: $("#breakdownList"),
    modeBadge: $("#modeBadge"),
    urbanAlert: $("#urbanAlert"),

    btnReset: $("#btnReset"),
    btnCopy: $("#btnCopy"),
    btnWhatsApp: $("#btnWhatsApp"),

    toastRoot: $("#liveToast"),
    toastMsg: $("#toastMsg"),
  };

  const toast = new bootstrap.Toast(el.toastRoot, { delay: 2200 });
  const showToast = (msg) => {
    el.toastMsg.textContent = msg;
    toast.show();
  };

  // ========================
  // 4) Estado + persistencia
  // ========================
  const state = {
    container: "c6",
    km: "",
  };

  const loadState = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved) return;

      if (saved.container === "c6" || saved.container === "c12") state.container = saved.container;
      if (typeof saved.km === "string") state.km = saved.km;
    } catch (_e) {}
  };

  const saveState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_e) {}
  };

  // ========================
  // 5) Cálculo
  // ========================
  const compute = () => {
    const p = PRICING[state.container];
    const kmParsed = parseKm(state.km);
    const invalid = Number.isNaN(kmParsed);

    let total = 0;
    let isUrban = false;
    const lines = [];

    // UI validation
    el.km.classList.toggle("is-invalid", invalid);

    lines.push(`${p.includes}.`);

    if (state.container === "c6") {
      lines.push(`Valor base (carga y descarga): ${moneyCLP(p.base)}.`);

      if (kmParsed === null) {
        lines.push("Distancia: (sin ingresar).");
        total = 0;
      } else if (!invalid) {
        isUrban = kmParsed <= p.urbanKmLimit;
        if (isUrban) {
          lines.push(`Radio urbano (≤ ${p.urbanKmLimit} km): se cobra solo el valor base.`);
          total = p.base;
        } else {
          const distanceCost = roundPeso(kmParsed * p.perKm);
          lines.push(`Distancia: ${kmParsed} km × ${moneyCLP(p.perKm)} = ${moneyCLP(distanceCost)}.`);
          total = p.base + distanceCost;
        }
      } else {
        lines.push("Distancia: inválida.");
        total = 0;
      }
    }

    if (state.container === "c12") {
      if (kmParsed === null) {
        lines.push("Distancia: (sin ingresar).");
        total = 0;
      } else if (!invalid) {
        const distanceCost = roundPeso(kmParsed * p.perKm);
        lines.push(`Distancia: ${kmParsed} km × ${moneyCLP(p.perKm)} = ${moneyCLP(distanceCost)}.`);
        total = distanceCost;
      } else {
        lines.push("Distancia: inválida.");
        total = 0;
      }
    }

    return { total, lines, isUrban, kmParsed, invalid };
  };

  const buildSummaryText = ({ total, kmParsed, invalid }) => {
    const p = PRICING[state.container];
    const kmText =
      kmParsed === null ? "(sin ingresar)" :
      invalid ? "(inválida)" :
      `${kmParsed} km`;

    return [
      "JJ Container — Cálculo referencial de envío",
      `Tipo: ${p.label}`,
      "Origen: Osorno",
      `Distancia: ${kmText}`,
      `Total estimado: ${moneyCLP(total)}`,
      "Nota: Valor sujeto a cotización.",
    ].join("\n");
  };

  // ========================
  // 6) Render
  // ========================
  const renderStatic = () => {
    const p = PRICING[state.container];

    el.containerLabel.textContent = p.label;
    el.rateLabel.textContent = state.container === "c6" ? "$2.000/km" : "$3.000/km";
    el.modeShort.textContent = p.modeShort;
    el.modeBadge.textContent = p.badge;

    if (state.container === "c6") {
      el.serviceHint.textContent =
        "6 m: incluye carga y descarga. Dentro de 7 km (radio urbano) se cobra solo el valor base.";
    } else {
      el.serviceHint.textContent =
        "12 m: servicio de rampla (sin descarga). Se calcula solo por kilómetros.";
    }
  };

  const renderCalc = () => {
    const result = compute();

    el.totalValue.textContent = moneyCLP(result.total);

    // Subtexto bajo el total
    if (state.km.trim() === "") {
      el.totalSub.textContent = "Ingresa los km para calcular.";
    } else if (result.invalid) {
      el.totalSub.textContent = "Corrige la distancia para calcular.";
    } else {
      el.totalSub.textContent = "Estimación automática (referencial).";
    }

    // Urban alert
    el.urbanAlert.classList.toggle("d-none", !(state.container === "c6" && result.isUrban && !result.invalid));

    // Breakdown
    el.breakdownList.innerHTML = "";
    result.lines.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      el.breakdownList.appendChild(li);
    });

    // WhatsApp link
    const summary = buildSummaryText(result);
    el.btnWhatsApp.href = buildWhatsAppLink(summary);

    saveState();
  };

  // ========================
  // 7) Eventos
  // ========================
  const onContainerChange = () => {
    state.container = getKeyFromRange(el.containerRange.value);
    renderStatic();
    renderCalc();
  };

  const onKmInput = () => {
    state.km = el.km.value;
    renderCalc();
  };

  const onReset = () => {
    state.container = "c6";
    state.km = "";
    el.containerRange.value = "0";
    el.km.value = "";
    renderStatic();
    renderCalc();
    showToast("Calculadora limpiada.");
  };

  const onUseExample = () => {
    // ejemplo contextual: 6m => 12km, 12m => 35km
    el.km.value = state.container === "c6" ? "12" : "35";
    state.km = el.km.value;
    renderCalc();
    showToast("Ejemplo aplicado.");
  };

  const onCopy = async () => {
    const result = compute();
    const text = buildSummaryText(result);

    try {
      await navigator.clipboard.writeText(text);
      showToast("Resumen copiado al portapapeles.");
    } catch (_e) {
      showToast("No se pudo copiar (permiso del navegador).");
    }
  };

  // ========================
  // 8) Init
  // ========================
  const init = () => {
    loadState();

    el.containerRange.value = state.container === "c6" ? "0" : "1";
    el.km.value = state.km;

    renderStatic();
    renderCalc();

    el.containerRange.addEventListener("input", onContainerChange);
    el.km.addEventListener("input", onKmInput);
    el.btnReset.addEventListener("click", onReset);
    el.btnCopy.addEventListener("click", onCopy);
    el.btnUseExample.addEventListener("click", onUseExample);
  };

  init();
})();
