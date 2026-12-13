/* =========================================================
   1. ESTADO GLOBAL Y CONSTANTES
   ========================================================= */
const STORAGE_KEYS = {
  GARMENTS: 'guardarropa_prendas_v1',
  HISTORY: 'guardarropa_historial_v1',
  TOMORROW: 'guardarropa_manana_v1'
};

const CATEGORY_ORDER = ['saco', 'camisa', 'pantalon', 'corbata', 'panuelo', 'zapatos'];

const CATEGORY_META = {
  saco: { label: 'Saco', icon: '🧥' },
  camisa: { label: 'Camisa', icon: '👔' },
  pantalon: { label: 'Pantalón', icon: '👖' },
  corbata: { label: 'Corbata', icon: '🎗️' },
  panuelo: { label: 'Pañuelo de bolsillo', icon: '🧣' },
  zapatos: { label: 'Zapatos', icon: '👞' }
};

const ALL_OCCASIONS = ['reuniones', 'campo', 'vestir'];

const OCCASION_META = {
  todas: { label: 'Todas las ocasiones', icon: '✨' },
  reuniones: { label: 'Reuniones', icon: '🤝' },
  campo: { label: 'Servicio del campo', icon: '🌾' },
  vestir: { label: 'De vestir', icon: '👔' }
};

let state = {
  garments: [],
  history: [],
  tomorrowLook: null,
  builderOccasion: 'todas',
  closetOccasion: 'todas',
  activeFilter: 'todas',
  searchQuery: '',
  tempPhotoBase64: ''
};

/* =========================================================
   2. REFERENCIAS DEL DOM
   ========================================================= */
const dom = {
  tabButtons: document.querySelectorAll('.tab-btn'),
  tabViews: document.querySelectorAll('.tab-view'),
  closetCount: document.getElementById('closet-count'),

  btnToggleForm: document.getElementById('btn-toggle-form'),
  btnCloseFormX: document.getElementById('btn-close-form-x'),
  garmentForm: document.getElementById('garment-form'),
  formTitle: document.getElementById('form-title'),
  garmentIdInput: document.getElementById('garment-id'),
  garmentNameInput: document.getElementById('garment-name'),
  garmentCategorySelect: document.getElementById('garment-category'),
  garmentOccasionChecks: document.querySelectorAll('input[name="garment-occasion"]'),
  garmentColorInput: document.getElementById('garment-color'),
  colorHexLabel: document.getElementById('color-hex-label'),
  quickSwatches: document.querySelectorAll('.swatch-btn'),
  garmentPhotoInput: document.getElementById('garment-photo'),
  photoPreviewContainer: document.getElementById('photo-preview-container'),
  photoPreviewImg: document.getElementById('photo-preview-img'),
  btnRemovePhoto: document.getElementById('btn-remove-photo'),
  btnCancelGarment: document.getElementById('btn-cancel-garment'),

  closetSearchInput: document.getElementById('closet-search'),
  closetOccasionChips: document.querySelectorAll('#closet-occasion-filters .occasion-chip'),
  filterChips: document.querySelectorAll('#closet-category-filters .filter-chip'),
  closetGrid: document.getElementById('closet-grid'),

  builderOccasionChips: document.querySelectorAll('#builder-occasion-bar .occasion-chip'),
  builderSelects: {
    saco: document.getElementById('select-saco'),
    camisa: document.getElementById('select-camisa'),
    pantalon: document.getElementById('select-pantalon'),
    corbata: document.getElementById('select-corbata'),
    panuelo: document.getElementById('select-panuelo'),
    zapatos: document.getElementById('select-zapatos')
  },

  btnSuggestOutfit: document.getElementById('btn-suggest-outfit'),
  btnResetBuilder: document.getElementById('btn-reset-builder'),
  antiRepeatAlerts: document.getElementById('anti-repeat-alerts'),
  lookbookOccasionTitle: document.getElementById('lookbook-occasion-title'),
  lookbookCount: document.getElementById('lookbook-count'),
  liveLookbookBoard: document.getElementById('live-lookbook-board'),
  btnSaveTomorrow: document.getElementById('btn-save-tomorrow'),

  previews: {
    saco: document.getElementById('preview-saco'),
    camisa: document.getElementById('preview-camisa'),
    pantalon: document.getElementById('preview-pantalon'),
    corbata: document.getElementById('preview-corbata'),
    panuelo: document.getElementById('preview-panuelo'),
    zapatos: document.getElementById('preview-zapatos')
  },

  tomorrowSection: document.getElementById('tomorrow-look-section'),
  tomorrowOccasionBadge: document.getElementById('tomorrow-occasion-badge'),
  tomorrowPreview: document.getElementById('tomorrow-outfit-preview'),
  btnClearTomorrow: document.getElementById('btn-clear-tomorrow'),
  meetingDateInput: document.getElementById('meeting-date'),
  btnMarkUsed: document.getElementById('btn-mark-used'),

  historyStats: document.getElementById('history-stats'),
  historyList: document.getElementById('history-list'),

  btnExport: document.getElementById('btn-export'),
  inputImport: document.getElementById('input-import'),
  toastContainer: document.getElementById('toast-container')
};

/* =========================================================
   3. NOTIFICACIONES TOAST Y PERSISTENCIA
   ========================================================= */
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 2800);
}

function normalizeGarmentOccasions(garment) {
  if (Array.isArray(garment.occasions) && garment.occasions.length > 0) {
    return garment.occasions;
  }
  return [...ALL_OCCASIONS];
}

function garmentMatchesOccasion(garment, occasionKey) {
  if (!occasionKey || occasionKey === 'todas') return true;
  const occasions = normalizeGarmentOccasions(garment);
  return occasions.includes(occasionKey);
}

function loadFromStorage() {
  try {
    const rawGarments = JSON.parse(localStorage.getItem(STORAGE_KEYS.GARMENTS)) || [];
    state.garments = rawGarments.map((g) => ({
      ...g,
      occasions: normalizeGarmentOccasions(g)
    }));
    state.history = JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];
    state.tomorrowLook = JSON.parse(localStorage.getItem(STORAGE_KEYS.TOMORROW)) || null;
  } catch (error) {
    console.error('Error al leer localStorage:', error);
    state.garments = [];
    state.history = [];
    state.tomorrowLook = null;
  }
}

function saveGarmentsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.GARMENTS, JSON.stringify(state.garments));
  } catch (error) {
    showToast('⚠️ Límite de almacenamiento alcanzado. Exporta un respaldo.');
    console.error(error);
  }
}

function saveHistoryToStorage() {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
}

function saveTomorrowToStorage() {
  if (state.tomorrowLook) {
    localStorage.setItem(STORAGE_KEYS.TOMORROW, JSON.stringify(state.tomorrowLook));
  } else {
    localStorage.removeItem(STORAGE_KEYS.TOMORROW);
  }
}

/* =========================================================
   4. COMPRESIÓN AUTOMÁTICA DE IMÁGENES
   ========================================================= */
function compressImageFile(file, maxWidth = 300, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (img.width > maxWidth) {
          targetWidth = maxWidth;
          targetHeight = Math.round((img.height * maxWidth) / img.width);
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        let compressedDataUrl = canvas.toDataURL('image/webp', quality);
        if (!compressedDataUrl.startsWith('data:image/webp')) {
          compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/* =========================================================
   5. NAVEGACIÓN POR PESTAÑAS Y FORMULARIO DE PRENDAS
   ========================================================= */
function setupTabs() {
  dom.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      dom.tabButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      dom.tabViews.forEach((view) => {
        view.classList.toggle('active', view.id === targetId);
      });
    });
  });
}

function setFormColor(hexColor) {
  dom.garmentColorInput.value = hexColor;
  dom.colorHexLabel.textContent = hexColor.toUpperCase();
}

function setFormOccasions(occasionsList) {
  dom.garmentOccasionChecks.forEach((chk) => {
    chk.checked = occasionsList.includes(chk.value);
  });
}

function getSelectedFormOccasions() {
  const selected = [];
  dom.garmentOccasionChecks.forEach((chk) => {
    if (chk.checked) selected.push(chk.value);
  });
  return selected;
}

function openGarmentForm(garmentToEdit = null) {
  dom.garmentForm.classList.remove('hidden');
  dom.garmentForm.reset();

  if (garmentToEdit) {
    dom.formTitle.textContent = 'Editar Prenda';
    dom.garmentIdInput.value = garmentToEdit.id;
    dom.garmentNameInput.value = garmentToEdit.name;
    dom.garmentCategorySelect.value = garmentToEdit.category;
    setFormOccasions(normalizeGarmentOccasions(garmentToEdit));
    setFormColor(garmentToEdit.color);
    state.tempPhotoBase64 = garmentToEdit.photo || '';
  } else {
    dom.formTitle.textContent = 'Nueva Prenda';
    dom.garmentIdInput.value = '';
    setFormOccasions([...ALL_OCCASIONS]);
    setFormColor('#0F172A');
    state.tempPhotoBase64 = '';
  }

  updatePhotoPreview();
  dom.garmentNameInput.focus();
}

function closeGarmentForm() {
  dom.garmentForm.classList.add('hidden');
  dom.garmentForm.reset();
  dom.garmentIdInput.value = '';
  state.tempPhotoBase64 = '';
  updatePhotoPreview();
}

function updatePhotoPreview() {
  if (state.tempPhotoBase64) {
    dom.photoPreviewImg.src = state.tempPhotoBase64;
    dom.photoPreviewContainer.classList.remove('hidden');
  } else {
    dom.photoPreviewImg.src = '';
    dom.photoPreviewContainer.classList.add('hidden');
  }
}

async function handlePhotoInputChange(event) {
  const file = event.target.files[0];
  if (!file) return;

  try {
    state.tempPhotoBase64 = await compressImageFile(file, 300, 0.72);
    updatePhotoPreview();
    showToast('📸 Foto optimizada correctamente');
  } catch (error) {
    showToast(error.message);
    event.target.value = '';
  }
}

function handleGarmentSubmit(event) {
  event.preventDefault();
  const name = dom.garmentNameInput.value.trim();
  const category = dom.garmentCategorySelect.value;
  const color = dom.garmentColorInput.value;
  const editingId = dom.garmentIdInput.value;
  const occasions = getSelectedFormOccasions();

  if (!name) return;
  if (occasions.length === 0) {
    showToast('⚠️ Marca al menos una ocasión (Reuniones, Servicio del campo o De vestir).');
    return;
  }

  if (editingId) {
    state.garments = state.garments.map((item) =>
      item.id === editingId
        ? { ...item, name, category, occasions, color, photo: state.tempPhotoBase64 }
        : item
    );
    showToast(`✔ Prenda "${name}" actualizada`);
  } else {
    state.garments.push({
      id: `prenda_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      category,
      occasions,
      color,
      photo: state.tempPhotoBase64,
      createdAt: new Date().toISOString()
    });
    showToast(`✦ "${name}" agregada a tu clóset`);
  }

  saveGarmentsToStorage();
  renderCloset();
  populateBuilderSelects();
  handleBuilderChange();
  closeGarmentForm();
}

function deleteGarment(garmentId) {
  const garment = state.garments.find((g) => g.id === garmentId);
  if (!garment) return;
  if (!confirm(`¿Eliminar "${garment.name}" de tu clóset?`)) return;

  state.garments = state.garments.filter((g) => g.id !== garmentId);
  saveGarmentsToStorage();
  renderCloset();
  populateBuilderSelects();
  handleBuilderChange();
  showToast(`🗑️ "${garment.name}" eliminada`);
}

/* =========================================================
   6. RENDERIZADO DEL CLÓSET (CON OCASIÓN, CONTEO Y BÚSQUEDA)
   ========================================================= */
function getGarmentUsageCount(garmentId) {
  return state.history.reduce((count, entry) => {
    return Object.values(entry.items).includes(garmentId) ? count + 1 : count;
  }, 0);
}

function renderCloset() {
  dom.closetCount.textContent = state.garments.length;

  const filtered = state.garments.filter((g) => {
    const matchesCategory = state.activeFilter === 'todas' || g.category === state.activeFilter;
    const matchesOccasion = garmentMatchesOccasion(g, state.closetOccasion);
    const matchesSearch =
      !state.searchQuery || g.name.toLowerCase().includes(state.searchQuery.toLowerCase());
    return matchesCategory && matchesOccasion && matchesSearch;
  });

  if (filtered.length === 0) {
    dom.closetGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        No hay prendas que coincidan con esa ocasión o filtro. Prueba otro filtro o pulsa <strong>+ Agregar Prenda</strong>.
      </div>
    `;
    return;
  }

  dom.closetGrid.innerHTML = filtered
    .map((garment) => {
      const meta = CATEGORY_META[garment.category] || { label: garment.category, icon: '👔' };
      const usageCount = getGarmentUsageCount(garment.id);
      const usageLabel = usageCount === 0 ? 'Sin estrenar' : `${usageCount} ${usageCount === 1 ? 'uso' : 'usos'}`;
      const occasions = normalizeGarmentOccasions(garment);

      const occasionBadgesHtml = occasions
        .map((occKey) => {
          const occ = OCCASION_META[occKey];
          return occ ? `<span class="garment-occ-pill">${occ.icon} ${occ.label}</span>` : '';
        })
        .join('');

      const visualHtml = garment.photo
        ? `<img src="${garment.photo}" alt="${escapeHtml(garment.name)}">`
        : `<div class="garment-placeholder" style="background-color: ${garment.color};">
             <span class="garment-icon-symbol">${meta.icon}</span>
           </div>`;

      return `
        <article class="garment-card">
          <div class="garment-visual">
            ${visualHtml}
            <span class="garment-category-tag">${meta.label}</span>
            <span class="usage-badge">${usageLabel}</span>
          </div>
          <div class="garment-body">
            <h4 class="garment-name">${escapeHtml(garment.name)}</h4>
            <div class="garment-meta">
              <span class="color-dot" style="background-color: ${garment.color};"></span>
              <span>${garment.color.toUpperCase()}</span>
            </div>
            <div class="garment-occasions-tags">${occasionBadgesHtml}</div>
          </div>
          <div class="garment-actions">
            <button type="button" class="btn-card-action btn-edit" data-id="${garment.id}">Editar</button>
            <button type="button" class="btn-card-action btn-delete" data-id="${garment.id}">Eliminar</button>
          </div>
        </article>
      `;
    })
    .join('');

  dom.closetGrid.querySelectorAll('.btn-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = state.garments.find((g) => g.id === btn.dataset.id);
      if (found) openGarmentForm(found);
    });
  });

  dom.closetGrid.querySelectorAll('.btn-delete').forEach((btn) => {
    btn.addEventListener('click', () => deleteGarment(btn.dataset.id));
  });
}

function populateBuilderSelects() {
  Object.entries(dom.builderSelects).forEach(([category, selectEl]) => {
    const previousValue = selectEl.value;
    const defaultOptionText =
      category === 'saco'
        ? '-- Sin saco / Ninguno --'
        : category === 'corbata'
        ? '-- Sin corbata --'
        : category === 'panuelo'
        ? '-- Sin pañuelo de bolsillo --'
        : `-- Seleccionar ${CATEGORY_META[category].label.toLowerCase()} --`;

    const items = state.garments.filter(
      (g) => g.category === category && garmentMatchesOccasion(g, state.builderOccasion)
    );

    selectEl.innerHTML =
      `<option value="">${defaultOptionText}</option>` +
      items.map((item) => `<option value="${item.id}">${escapeHtml(item.name)}</option>`).join('');

    if (items.some((item) => item.id === previousValue)) {
      selectEl.value = previousValue;
    } else {
      selectEl.value = '';
    }
  });
}

/* =========================================================
   7. UTILIDADES DE FECHA Y FORMATO
   ========================================================= */
function getIsoDateOffset(daysOffset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatReadableDate(isoDateStr) {
  if (!isoDateStr) return 'Fecha sin especificar';
  const [year, month, day] = isoDateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(date);
}

function daysBetweenDates(isoDateA, isoDateB) {
  const [y1, m1, d1] = isoDateA.split('-').map(Number);
  const [y2, m2, d2] = isoDateB.split('-').map(Number);
  return Math.round((Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000);
}

/* =========================================================
   8. ARMADOR DE OUTFITS POR OCASIÓN + LOOKBOOK EN VIVO
   ========================================================= */
function getSelectedOutfitIds() {
  const outfit = {};
  Object.entries(dom.builderSelects).forEach(([category, selectEl]) => {
    outfit[category] = selectEl.value || null;
  });
  return outfit;
}

function buildOutfitSignature(outfitIds) {
  return CATEGORY_ORDER
    .map((cat) => `${cat}:${outfitIds[cat] || 'none'}`)
    .join('|');
}

function renderBuilderPreviews(outfitIds) {
  Object.entries(dom.previews).forEach(([category, container]) => {
    const garmentId = outfitIds[category];
    const card = container.closest('.selector-card');

    if (!garmentId) {
      if (card) card.classList.remove('has-selection');
      container.innerHTML = `<span class="mini-preview-text">Sin prenda seleccionada</span>`;
      return;
    }

    const garment = state.garments.find((g) => g.id === garmentId);
    if (!garment) {
      if (card) card.classList.remove('has-selection');
      container.innerHTML = '';
      return;
    }

    if (card) card.classList.add('has-selection');
    const thumbHtml = garment.photo
      ? `<img src="${garment.photo}" alt="${escapeHtml(garment.name)}">`
      : `<span class="color-dot" style="background-color: ${garment.color};"></span>`;

    container.innerHTML = `${thumbHtml}<span class="mini-preview-text"><strong>${escapeHtml(garment.name)}</strong></span>`;
  });
}

function renderLiveLookbook(outfitIds) {
  const occMeta = OCCASION_META[state.builderOccasion] || OCCASION_META.todas;
  if (dom.lookbookOccasionTitle) {
    dom.lookbookOccasionTitle.textContent = `VISTA PREVIA · ${occMeta.label}`;
  }

  const selectedEntries = CATEGORY_ORDER.filter((cat) => Boolean(outfitIds[cat]));
  dom.lookbookCount.textContent = `${selectedEntries.length}/6 piezas`;

  if (selectedEntries.length === 0) {
    dom.liveLookbookBoard.innerHTML = `
      <div class="lookbook-empty">
        <span style="font-size: 1.6rem;">${occMeta.icon}</span>
        <span>Elige prendas para <strong>${escapeHtml(occMeta.label)}</strong> o pulsa <strong>🎲 Sugerir Look</strong>.</span>
      </div>
    `;
    return;
  }

  dom.liveLookbookBoard.innerHTML = selectedEntries
    .map((cat) => {
      const garment = state.garments.find((g) => g.id === outfitIds[cat]);
      if (!garment) return '';

      const swatchHtml = garment.photo
        ? `<img src="${garment.photo}" alt="${escapeHtml(garment.name)}" class="lookbook-swatch">`
        : `<div class="lookbook-swatch" style="background-color: ${garment.color};"></div>`;

      return `
        <div class="lookbook-slot">
          ${swatchHtml}
          <div class="lookbook-slot-info">
            <span class="lookbook-slot-cat">${CATEGORY_META[cat].label}</span>
            <span class="lookbook-slot-name">${escapeHtml(garment.name)}</span>
          </div>
        </div>
      `;
    })
    .join('');
}

function evaluateAntiRepeatAlerts(outfitIds) {
  const alerts = [];
  const selectedGarmentIds = Object.values(outfitIds).filter(Boolean);

  if (selectedGarmentIds.length === 0) {
    dom.antiRepeatAlerts.innerHTML = '';
    return;
  }

  const todayIso = getIsoDateOffset(0);
  const windowDays = 21;

  const currentSignature = buildOutfitSignature(outfitIds);
  const exactMatch = state.history.find(
    (entry) => buildOutfitSignature(entry.items) === currentSignature
  );

  if (exactMatch) {
    alerts.push({
      type: 'exact-combo',
      text: `⚠️ Esta combinación exacta ya la usaste el ${formatReadableDate(exactMatch.date)}.`
    });
  }

  selectedGarmentIds.forEach((garmentId) => {
    const garment = state.garments.find((g) => g.id === garmentId);
    if (!garment) return;

    const recentEntry = [...state.history]
      .sort((a, b) => b.date.localeCompare(a.date))
      .find((entry) => Object.values(entry.items).includes(garmentId));

    if (recentEntry) {
      const diffDays = daysBetweenDates(todayIso, recentEntry.date);
      if (diffDays >= 0 && diffDays <= windowDays) {
        alerts.push({
          type: 'recent-garment',
          text: `💡 Usaste "${garment.name}" hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'} (${formatReadableDate(recentEntry.date)}).`
        });
      }
    }
  });

  dom.antiRepeatAlerts.innerHTML = alerts
    .map(
      (a) =>
        `<div class="alert-banner ${a.type === 'exact-combo' ? 'exact-combo' : ''}">${escapeHtml(a.text)}</div>`
    )
    .join('');
}

function suggestSmartOutfit() {
  if (state.garments.length === 0) {
    showToast('Primero agrega algunas prendas en Mi Clóset.');
    return;
  }

  const todayIso = getIsoDateOffset(0);
  let matchedAny = false;

  CATEGORY_ORDER.forEach((cat) => {
    const items = state.garments.filter(
      (g) => g.category === cat && garmentMatchesOccasion(g, state.builderOccasion)
    );
    if (items.length === 0) {
      dom.builderSelects[cat].value = '';
      return;
    }

    matchedAny = true;
    const freshItems = items.filter((item) => {
      const recent = [...state.history]
        .sort((a, b) => b.date.localeCompare(a.date))
        .find((entry) => Object.values(entry.items).includes(item.id));
      if (!recent) return true;
      return daysBetweenDates(todayIso, recent.date) > 21;
    });

    const pool = freshItems.length > 0 ? freshItems : items;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    dom.builderSelects[cat].value = chosen.id;
  });

  handleBuilderChange();

  if (!matchedAny) {
    const occLabel = OCCASION_META[state.builderOccasion]?.label || 'esta ocasión';
    showToast(`⚠️ No tienes prendas etiquetadas para "${occLabel}" todavía.`);
  } else {
    const occLabel = OCCASION_META[state.builderOccasion]?.label || 'Todas';
    showToast(`🎲 Look sugerido para ${occLabel}`);
  }
}

function handleBuilderChange() {
  const selectedIds = getSelectedOutfitIds();
  renderBuilderPreviews(selectedIds);
  renderLiveLookbook(selectedIds);
  evaluateAntiRepeatAlerts(selectedIds);
}

function resetBuilder() {
  Object.values(dom.builderSelects).forEach((selectEl) => {
    selectEl.value = '';
  });
  handleBuilderChange();
  showToast('Selección limpiada');
}

/* =========================================================
   9. LOOK PARA MAÑANA E HISTORIAL (CON OCASIÓN)
   ========================================================= */
function saveAsTomorrowLook() {
  const selectedIds = getSelectedOutfitIds();
  if (!Object.values(selectedIds).some(Boolean)) {
    showToast('Selecciona al menos una prenda primero.');
    return;
  }

  state.tomorrowLook = {
    occasion: state.builderOccasion,
    items: selectedIds,
    savedAt: new Date().toISOString()
  };
  saveTomorrowToStorage();
  renderTomorrowLook();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const occLabel = OCCASION_META[state.builderOccasion]?.label || 'Próxima ocasión';
  showToast(`🌙 Look fijado (${occLabel})`);
}

function clearTomorrowLook() {
  state.tomorrowLook = null;
  saveTomorrowToStorage();
  renderTomorrowLook();
  showToast('Conjunto retirado de la cabecera');
}

function renderTomorrowLook() {
  if (!state.tomorrowLook || !state.tomorrowLook.items) {
    dom.tomorrowSection.classList.add('hidden');
    return;
  }

  dom.tomorrowSection.classList.remove('hidden');
  if (!dom.meetingDateInput.value) {
    dom.meetingDateInput.value = getIsoDateOffset(1);
  }

  const occKey = state.tomorrowLook.occasion || 'todas';
  const occMeta = OCCASION_META[occKey] || OCCASION_META.todas;
  if (dom.tomorrowOccasionBadge) {
    dom.tomorrowOccasionBadge.textContent =
      occKey === 'todas' ? '✦ PRÓXIMA OCASIÓN' : `${occMeta.icon} ${occMeta.label}`;
  }

  const cardsHtml = CATEGORY_ORDER
    .map((cat) => {
      const garmentId = state.tomorrowLook.items[cat];
      if (!garmentId) return '';

      const garment = state.garments.find((g) => g.id === garmentId);
      const name = garment ? garment.name : 'Prenda eliminada';
      const photo = garment && garment.photo ? garment.photo : '';
      const color = garment ? garment.color : '#64748B';
      const meta = CATEGORY_META[cat];

      const visual = photo
        ? `<img src="${photo}" alt="${escapeHtml(name)}">`
        : `<span class="color-dot" style="background-color: ${color}; width: 28px; height: 28px;"></span>`;

      return `
        <div class="tomorrow-item">
          ${visual}
          <span class="tomorrow-item-cat">${meta.label}</span>
          <span class="tomorrow-item-name">${escapeHtml(name)}</span>
        </div>
      `;
    })
    .join('');

  dom.tomorrowPreview.innerHTML = cardsHtml || `<p class="mini-preview-text">Outfit preparado.</p>`;
}

function markTomorrowAsUsed() {
  if (!state.tomorrowLook || !state.tomorrowLook.items) return;
  const chosenDate = dom.meetingDateInput.value || getIsoDateOffset(0);

  state.history.push({
    id: `uso_${Date.now()}`,
    date: chosenDate,
    occasion: state.tomorrowLook.occasion || 'todas',
    items: { ...state.tomorrowLook.items }
  });
  saveHistoryToStorage();

  state.tomorrowLook = null;
  saveTomorrowToStorage();
  dom.meetingDateInput.value = getIsoDateOffset(1);

  renderTomorrowLook();
  renderHistory();
  renderCloset();
  evaluateAntiRepeatAlerts(getSelectedOutfitIds());
  showToast('✔ Conjunto registrado en tu bitácora');
}

function renderHistory() {
  const total = state.history.length;
  dom.historyStats.textContent = `${total} ${total === 1 ? 'registro' : 'registros'}`;

  if (total === 0) {
    dom.historyList.innerHTML = `
      <div class="empty-state">
        Aún no tienes usos registrados. Fija un conjunto para mañana y pulsa <strong>Confirmar "Ya usado hoy"</strong> para iniciar tu historial.
      </div>
    `;
    return;
  }

  const sortedHistory = [...state.history].sort((a, b) => b.date.localeCompare(a.date));
  dom.historyList.innerHTML = sortedHistory
    .map((entry) => {
      const occKey = entry.occasion || 'todas';
      const occMeta = OCCASION_META[occKey] || OCCASION_META.todas;
      const occBadgeHtml =
        occKey !== 'todas'
          ? `<span class="history-occ-badge">${occMeta.icon} ${occMeta.label}</span>`
          : '';

      const pills = CATEGORY_ORDER
        .map((cat) => {
          const garmentId = entry.items[cat];
          if (!garmentId) return '';
          const garment = state.garments.find((g) => g.id === garmentId);
          const garmentName = garment ? garment.name : 'Prenda eliminada';
          const garmentColor = garment ? garment.color : '#94A3B8';
          return `
            <span class="history-pill">
              <span class="color-dot" style="background-color: ${garmentColor}; width: 12px; height: 12px;"></span>
              <strong>${CATEGORY_META[cat].label}:</strong> ${escapeHtml(garmentName)}
            </span>
          `;
        })
        .join('');

      return `
        <article class="history-card">
          <div class="history-card-top">
            <div class="history-date-group">
              <span class="history-date">📅 ${escapeHtml(formatReadableDate(entry.date))}</span>
              ${occBadgeHtml}
            </div>
            <button type="button" class="btn-text-danger btn-delete-history" data-id="${entry.id}">Borrar</button>
          </div>
          <div class="history-pills">${pills}</div>
        </article>
      `;
    })
    .join('');

  dom.historyList.querySelectorAll('.btn-delete-history').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!confirm('¿Eliminar este registro del historial?')) return;
      state.history = state.history.filter((item) => item.id !== btn.dataset.id);
      saveHistoryToStorage();
      renderHistory();
      renderCloset();
      evaluateAntiRepeatAlerts(getSelectedOutfitIds());
      showToast('Registro eliminado del historial');
    });
  });
}

/* =========================================================
   10. EXPORTAR E IMPORTAR RESPALDO JSON
   ========================================================= */
function exportBackupJson() {
  const payload = {
    app: 'Atelier Formal - Mi Guardarropa',
    version: 4,
    exportedAt: new Date().toISOString(),
    data: {
      garments: state.garments,
      history: state.history,
      tomorrowLook: state.tomorrowLook
    }
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `respaldo-guardarropa-${getIsoDateOffset(0)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  showToast('⬇ Respaldo JSON descargado');
}

function importBackupJson(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(e.target.result);
      const importedData = parsed.data || parsed;
      if (!Array.isArray(importedData.garments) || !Array.isArray(importedData.history)) {
        throw new Error('El archivo no tiene una estructura válida.');
      }
      if (!confirm('¿Reemplazar tus datos actuales con este respaldo JSON?')) return;

      state.garments = importedData.garments.map((g) => ({
        ...g,
        occasions: normalizeGarmentOccasions(g)
      }));
      state.history = importedData.history;
      state.tomorrowLook = importedData.tomorrowLook || null;

      saveGarmentsToStorage();
      saveHistoryToStorage();
      saveTomorrowToStorage();

      renderCloset();
      populateBuilderSelects();
      renderTomorrowLook();
      renderHistory();
      handleBuilderChange();

      showToast('✔ Respaldo importado con éxito');
    } catch (error) {
      showToast(`⚠️ Error: ${error.message}`);
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

/* =========================================================
   11. INICIALIZACIÓN DE LA APP Y SERVICE WORKER
   ========================================================= */
function initApp() {
  loadFromStorage();
  setupTabs();

  dom.btnToggleForm.addEventListener('click', () => {
    const isHidden = dom.garmentForm.classList.contains('hidden');
    if (isHidden) openGarmentForm();
    else closeGarmentForm();
  });

  dom.btnCloseFormX.addEventListener('click', closeGarmentForm);
  dom.btnCancelGarment.addEventListener('click', closeGarmentForm);

  dom.garmentColorInput.addEventListener('input', (e) => {
    setFormColor(e.target.value);
  });

  dom.quickSwatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      setFormColor(swatch.dataset.color);
    });
  });

  dom.garmentPhotoInput.addEventListener('change', handlePhotoInputChange);

  dom.btnRemovePhoto.addEventListener('click', () => {
    state.tempPhotoBase64 = '';
    dom.garmentPhotoInput.value = '';
    updatePhotoPreview();
  });

  dom.garmentForm.addEventListener('submit', handleGarmentSubmit);

  dom.closetSearchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCloset();
  });

  dom.closetOccasionChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dom.closetOccasionChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.closetOccasion = chip.dataset.closetOccasion;
      renderCloset();
    });
  });

  dom.filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dom.filterChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.activeFilter = chip.dataset.filter;
      renderCloset();
    });
  });

  dom.builderOccasionChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      dom.builderOccasionChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.builderOccasion = chip.dataset.occasion;
      populateBuilderSelects();
      handleBuilderChange();
    });
  });

  Object.values(dom.builderSelects).forEach((selectEl) => {
    selectEl.addEventListener('change', handleBuilderChange);
  });

  dom.btnSuggestOutfit.addEventListener('click', suggestSmartOutfit);
  dom.btnResetBuilder.addEventListener('click', resetBuilder);
  dom.btnSaveTomorrow.addEventListener('click', saveAsTomorrowLook);
  dom.btnClearTomorrow.addEventListener('click', clearTomorrowLook);
  dom.btnMarkUsed.addEventListener('click', markTomorrowAsUsed);
  dom.btnExport.addEventListener('click', exportBackupJson);
  dom.inputImport.addEventListener('change', importBackupJson);

  renderCloset();
  populateBuilderSelects();
  renderTomorrowLook();
  renderHistory();
  handleBuilderChange();
}

document.addEventListener('DOMContentLoaded', initApp);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .catch((error) => console.error('Error al registrar Service Worker:', error));
  });
}