const API = 'http://localhost:8000/api';

// ── Language ──────────────────────────────────────────────
const LANG = {
  en: {
    nav_dashboard: 'Dashboard',
    nav_url: 'URL Check',
    nav_text: 'Email Analysis',
    nav_deepfake: 'Deepfake Detection',
    nav_history: 'History',
    dash_title: 'Overview',
    dash_subtitle: 'AI-powered threat detection dashboard',
    dash_total: 'Total Scans',
    dash_high: 'High Risk',
    dash_medium: 'Medium Risk',
    dash_low: 'Low Risk',
    url_title: 'URL Phishing Check',
    url_subtitle: 'Analyze a URL for phishing indicators using Gemma3:4b',
    url_label: 'URL to analyze',
    url_placeholder: 'https://example.com/login',
    url_btn: 'Analyze URL',
    text_title: 'Email / Message Analysis',
    text_subtitle: 'Detect phishing tactics in email or message content',
    text_label: 'Paste email or message text',
    text_placeholder: 'Dear user, your account has been suspended. Click here to verify...',
    text_btn: 'Analyze Text',
    deepfake_title: 'Deepfake Detection',
    deepfake_subtitle: 'Upload an image or video to detect AI-generated manipulation',
    deepfake_upload: 'Click or drag & drop a file here',
    deepfake_hint: 'Supported: JPG, PNG, WEBP, MP4, AVI, MOV (max 100MB)',
    deepfake_btn: 'Analyze File',
    hist_title: 'Scan History',
    hist_subtitle: 'All previous analysis results',
    hist_filter_all: 'All',
    hist_filter_url: 'URL',
    hist_filter_text: 'Email',
    hist_filter_df: 'Deepfake',
    hist_empty: 'No scans yet. Run your first analysis.',
    analyzing: 'Analyzing with Gemma3:4b...',
    result_safe: 'Safe',
    result_phishing: 'Phishing Detected',
    result_deepfake: 'Deepfake Detected',
    result_genuine: 'Appears Genuine',
    indicators_title: 'Indicators Found',
    no_indicators: 'No specific indicators found.',
    risk_high: 'HIGH RISK',
    risk_medium: 'MEDIUM RISK',
    risk_low: 'LOW RISK',
    confidence: 'Confidence',
    err_empty_url: 'Please enter a URL',
    err_empty_text: 'Please enter some text',
    err_no_file: 'Please select a file',
    err_server: 'Server error. Is the backend running?',
    delete: 'Delete',
  },
  ru: {
    nav_dashboard: 'Главная',
    nav_url: 'Проверка URL',
    nav_text: 'Анализ писем',
    nav_deepfake: 'Дипфейк',
    nav_history: 'История',
    dash_title: 'Обзор',
    dash_subtitle: 'Дашборд обнаружения угроз на основе ИИ',
    dash_total: 'Всего проверок',
    dash_high: 'Высокий риск',
    dash_medium: 'Средний риск',
    dash_low: 'Низкий риск',
    url_title: 'Проверка URL на фишинг',
    url_subtitle: 'Анализ URL-адреса с помощью Gemma3:4b',
    url_label: 'URL для анализа',
    url_placeholder: 'https://example.com/login',
    url_btn: 'Проверить URL',
    text_title: 'Анализ письма / сообщения',
    text_subtitle: 'Обнаружение фишинговых приёмов в тексте письма',
    text_label: 'Вставьте текст письма или сообщения',
    text_placeholder: 'Уважаемый пользователь, ваш аккаунт заблокирован. Нажмите здесь для верификации...',
    text_btn: 'Анализировать',
    deepfake_title: 'Обнаружение дипфейков',
    deepfake_subtitle: 'Загрузите изображение или видео для проверки на ИИ-манипуляцию',
    deepfake_upload: 'Нажмите или перетащите файл сюда',
    deepfake_hint: 'Поддерживается: JPG, PNG, WEBP, MP4, AVI, MOV (макс. 100МБ)',
    deepfake_btn: 'Проверить файл',
    hist_title: 'История проверок',
    hist_subtitle: 'Все предыдущие результаты анализа',
    hist_filter_all: 'Все',
    hist_filter_url: 'URL',
    hist_filter_text: 'Письма',
    hist_filter_df: 'Дипфейк',
    hist_empty: 'Проверок ещё нет. Запустите первый анализ.',
    analyzing: 'Анализирую с Gemma3:4b...',
    result_safe: 'Безопасно',
    result_phishing: 'Обнаружен фишинг',
    result_deepfake: 'Обнаружен дипфейк',
    result_genuine: 'Выглядит подлинным',
    indicators_title: 'Обнаруженные признаки',
    no_indicators: 'Конкретных признаков не найдено.',
    risk_high: 'ВЫСОКИЙ РИСК',
    risk_medium: 'СРЕДНИЙ РИСК',
    risk_low: 'НИЗКИЙ РИСК',
    confidence: 'Уверенность',
    err_empty_url: 'Введите URL-адрес',
    err_empty_text: 'Введите текст для анализа',
    err_no_file: 'Выберите файл',
    err_server: 'Ошибка сервера. Запущен ли бэкенд?',
    delete: 'Удалить',
  },
};

let currentLang = 'en';
let currentSection = 'dashboard';
let selectedFile = null;
let historyFilter = 'all';

// ── Init ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setLang('en');
  navigate('dashboard');
  loadStats();
  setupUploadZone();

  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      navigate(item.dataset.section);
    });
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      historyFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      loadHistory();
    });
  });
});

// ── Language ──────────────────────────────────────────────
function setLang(lang) {
  currentLang = lang;
  document.querySelectorAll('[data-lang-key]').forEach(el => {
    const key = el.dataset.langKey;
    if (LANG[lang][key] !== undefined) el.textContent = LANG[lang][key];
  });
  document.querySelectorAll('[data-lang-placeholder]').forEach(el => {
    const key = el.dataset.langPlaceholder;
    if (LANG[lang][key] !== undefined) el.placeholder = LANG[lang][key];
  });
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
}

function t(key) { return LANG[currentLang][key] || key; }

// ── Navigation ────────────────────────────────────────────
function navigate(section) {
  currentSection = section;
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(section).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.section === section);
  });
  if (section === 'dashboard') loadStats();
  if (section === 'history') loadHistory();
}

// ── URL Check ─────────────────────────────────────────────
async function checkUrl() {
  const input = document.getElementById('url-input').value.trim();
  if (!input) { showToast(t('err_empty_url'), 'error'); return; }

  setLoading('url', true);
  clearResult('url');

  try {
    const res = await fetch(`${API}/url/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: input }),
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    showPhishingResult('url', data, data.is_phishing);
  } catch (e) {
    showToast(t('err_server') + ' ' + e.message, 'error');
  } finally {
    setLoading('url', false);
  }
}

// ── Text Check ────────────────────────────────────────────
async function checkText() {
  const input = document.getElementById('text-input').value.trim();
  if (!input) { showToast(t('err_empty_text'), 'error'); return; }

  setLoading('text', true);
  clearResult('text');

  try {
    const res = await fetch(`${API}/text/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input }),
    });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    showPhishingResult('text', data, data.is_phishing);
  } catch (e) {
    showToast(t('err_server') + ' ' + e.message, 'error');
  } finally {
    setLoading('text', false);
  }
}

// ── Deepfake Check ────────────────────────────────────────
function setupUploadZone() {
  const zone = document.getElementById('upload-zone');
  const fileInput = document.getElementById('file-input');

  zone.addEventListener('click', () => fileInput.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFileSelect(fileInput.files[0]);
  });
}

function handleFileSelect(file) {
  selectedFile = file;
  const zone = document.getElementById('upload-zone');
  zone.innerHTML = `
    <svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>
    <p style="color:var(--success);font-weight:600">${file.name}</p>
    <p class="upload-hint">${(file.size / 1024 / 1024).toFixed(2)} MB — click to change</p>
  `;
}

async function checkDeepfake() {
  if (!selectedFile) { showToast(t('err_no_file'), 'error'); return; }

  setLoading('deepfake', true);
  clearResult('deepfake');

  const formData = new FormData();
  formData.append('file', selectedFile);

  try {
    const res = await fetch(`${API}/deepfake/check`, { method: 'POST', body: formData });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    showDeepfakeResult(data);
  } catch (e) {
    showToast(t('err_server') + ' ' + e.message, 'error');
  } finally {
    setLoading('deepfake', false);
  }
}

// ── Result Rendering ──────────────────────────────────────
function showPhishingResult(section, data, isPhishing) {
  const box = document.getElementById(`${section}-result`);
  const riskLevel = data.risk_level || 'low';
  const headerClass = isPhishing ? (riskLevel === 'high' ? 'danger' : 'medium') : 'safe';
  const icon = isPhishing
    ? `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/></svg>`
    : `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/></svg>`;

  const title = isPhishing ? t('result_phishing') : t('result_safe');
  const badgeClass = riskLevel === 'high' ? 'badge-high' : riskLevel === 'medium' ? 'badge-medium' : 'badge-low';
  const badgeText = riskLevel === 'high' ? t('risk_high') : riskLevel === 'medium' ? t('risk_medium') : t('risk_low');

  const indicators = data.indicators || [];
  const indicatorsHtml = indicators.length
    ? `<p class="indicators-title">${t('indicators_title')}</p>
       <ul class="indicator-list">${indicators.map(i => `<li class="indicator-item"><span class="indicator-dot"></span>${i}</li>`).join('')}</ul>`
    : `<p style="color:var(--text-muted);font-size:13px">${t('no_indicators')}</p>`;

  box.innerHTML = `
    <div class="result-header ${headerClass}">
      ${icon} ${title}
      <span class="badge ${badgeClass}" style="margin-left:auto">${badgeText}</span>
    </div>
    <div class="result-body">
      <p class="result-explanation">${data.explanation || ''}</p>
      ${indicatorsHtml}
    </div>
  `;
  box.classList.add('visible');
}

function showDeepfakeResult(data) {
  const box = document.getElementById('deepfake-result');
  const isDeepfake = data.is_deepfake;
  const confidence = data.confidence || 'low';
  const headerClass = isDeepfake ? 'danger' : 'safe';
  const icon = isDeepfake
    ? `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>`
    : `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/></svg>`;

  const title = isDeepfake ? t('result_deepfake') : t('result_genuine');
  const confidenceBadge = confidence === 'high' ? 'badge-high' : confidence === 'medium' ? 'badge-medium' : 'badge-low';

  const indicators = data.indicators || [];
  const indicatorsHtml = indicators.length
    ? `<p class="indicators-title">${t('indicators_title')}</p>
       <ul class="indicator-list">${indicators.map(i => `<li class="indicator-item"><span class="indicator-dot"></span>${i}</li>`).join('')}</ul>`
    : `<p style="color:var(--text-muted);font-size:13px">${t('no_indicators')}</p>`;

  const extraInfo = data.media_type === 'video' && data.frames_analyzed
    ? `<p style="font-size:12px;color:var(--text-muted);margin-top:10px">Frames analyzed: ${data.frames_analyzed} — Deepfake frames: ${data.deepfake_frames}</p>`
    : '';

  box.innerHTML = `
    <div class="result-header ${headerClass}">
      ${icon} ${title}
      <span class="badge ${confidenceBadge}" style="margin-left:auto">${t('confidence')}: ${confidence.toUpperCase()}</span>
    </div>
    <div class="result-body">
      <p class="result-explanation">${data.explanation || ''}</p>
      ${indicatorsHtml}
      ${extraInfo}
    </div>
  `;
  box.classList.add('visible');
}

// ── Stats / Dashboard ─────────────────────────────────────
async function loadStats() {
  try {
    const res = await fetch(`${API}/history/stats`);
    const data = await res.json();
    document.getElementById('stat-total').textContent = data.total_scans;
    document.getElementById('stat-high').textContent = data.high_risk;
    document.getElementById('stat-medium').textContent = data.medium_risk;
    document.getElementById('stat-low').textContent = data.low_risk;
    document.getElementById('stat-url').textContent = data.by_type.url;
    document.getElementById('stat-text').textContent = data.by_type.text;
    document.getElementById('stat-deepfake').textContent = data.by_type.deepfake;
  } catch (e) { /* server might not be ready */ }
}

// ── History ───────────────────────────────────────────────
async function loadHistory() {
  const container = document.getElementById('history-list');
  container.innerHTML = `<div style="color:var(--text-muted);font-size:13px;padding:16px 0">Loading...</div>`;

  try {
    const res = await fetch(`${API}/history/?limit=80&scan_type=${historyFilter}`);
    const items = await res.json();

    if (!items.length) {
      container.innerHTML = `
        <div class="empty-state">
          <svg width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/>
          </svg>
          <p>${t('hist_empty')}</p>
        </div>`;
      return;
    }

    container.innerHTML = items.map(item => {
      const risk = item.risk_level || 'low';
      const badgeClass = risk === 'high' ? 'badge-high' : risk === 'medium' ? 'badge-medium' : 'badge-low';
      const typeClass = `type-${item.scan_type}`;
      const typeLabel = item.scan_type.toUpperCase();
      const date = item.created_at ? new Date(item.created_at).toLocaleString() : '—';
      const preview = (item.input_data || '').substring(0, 80);

      return `
        <div class="history-item">
          <span class="history-type-badge ${typeClass}">${typeLabel}</span>
          <span class="history-input" title="${item.input_data}">${preview}</span>
          <span class="badge ${badgeClass}">${risk.toUpperCase()}</span>
          <div style="display:flex;align-items:center;gap:10px">
            <span class="history-time">${date}</span>
            <button class="btn btn-ghost btn-sm" onclick="deleteScan(${item.id})">${t('delete')}</button>
          </div>
        </div>`;
    }).join('');
  } catch (e) {
    container.innerHTML = `<div style="color:var(--danger);font-size:13px">${t('err_server')}</div>`;
  }
}

async function deleteScan(id) {
  try {
    await fetch(`${API}/history/${id}`, { method: 'DELETE' });
    loadHistory();
    loadStats();
  } catch (e) { showToast(t('err_server'), 'error'); }
}

// ── Helpers ───────────────────────────────────────────────
function setLoading(section, on) {
  const btn = document.getElementById(`${section}-btn`);
  const spinner = document.getElementById(`${section}-loading`);
  if (btn) btn.disabled = on;
  if (spinner) spinner.classList.toggle('visible', on);
}

function clearResult(section) {
  const box = document.getElementById(`${section}-result`);
  if (box) { box.innerHTML = ''; box.classList.remove('visible'); }
}

function showToast(msg, type = 'error') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast ${type} show`;
  setTimeout(() => el.classList.remove('show'), 3500);
}
