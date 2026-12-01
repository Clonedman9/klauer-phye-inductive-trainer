/**
 * Klauer & Phye Normative Inductive Reasoning Trainer · Main Frontend Controller
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'kp_inductive_trainer_v1';
  const PARADIGM_ORDER = ['GE', 'DI', 'CC', 'RR', 'DR', 'SC'];

  const MODALITY_NAMES = {
    pictorial: '具象图画 c₂',
    everyday: '日常生活概念 c₁',
    figural: '几何抽象符号 c₃',
    numeric: '数值与代数 c₄',
    academic: '跨学科课堂概念 c₅'
  };

  function defaultState() {
    const pStats = {};
    PARADIGM_ORDER.forEach(code => {
      pStats[code] = { attempted: 0, firstTryCorrect: 0, metaCorrect: 0, checkCorrect: 0, recent: [] };
    });
    return {
      completedItems: {},       // itemId -> { firstTry: bool, metaOk: bool, checkOk: bool }
      completedLessons: {},     // lessonNum -> true
      completedSorting: {},     // lessonNum -> score
      pretest: null,            // { score, total: 12, byParadigm: {GE:0..2,...}, ts }
      posttest: null,           // { score, total: 12, byParadigm: {GE:0..2,...}, ts }
      transferTest: null,       // { score, total: 12, byParadigm: {GE:0..2,...}, ts }
      paradigmStats: pStats
    };
  }

  let appState = loadState();
  let activeTab = 'curriculum';
  let explorerSeed = 3001;
  let session = null; // Active training/assessment/sorting session

  function mergeSavedState(parsed) {
    const base = defaultState();
    if (!parsed || typeof parsed !== 'object') return base;
    if (parsed.completedItems && typeof parsed.completedItems === 'object') {
      base.completedItems = Object.assign({}, parsed.completedItems);
    }
    if (parsed.completedLessons && typeof parsed.completedLessons === 'object') {
      base.completedLessons = Object.assign({}, parsed.completedLessons);
    }
    if (parsed.completedSorting && typeof parsed.completedSorting === 'object') {
      base.completedSorting = Object.assign({}, parsed.completedSorting);
    }
    if (parsed.pretest && typeof parsed.pretest === 'object') base.pretest = parsed.pretest;
    if (parsed.posttest && typeof parsed.posttest === 'object') base.posttest = parsed.posttest;
    if (parsed.transferTest && typeof parsed.transferTest === 'object') base.transferTest = parsed.transferTest;
    if (parsed.paradigmStats && typeof parsed.paradigmStats === 'object') {
      PARADIGM_ORDER.forEach(code => {
        if (parsed.paradigmStats[code]) {
          base.paradigmStats[code] = Object.assign({}, base.paradigmStats[code], parsed.paradigmStats[code]);
          if (!Array.isArray(base.paradigmStats[code].recent)) base.paradigmStats[code].recent = [];
        }
      });
    }
    return base;
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      // Fallback to native Android SharedPreferences backup if WebView cache was ever cleared
      if (!raw && window.AndroidBridge && typeof window.AndroidBridge.loadBackup === 'function') {
        raw = window.AndroidBridge.loadBackup() || null;
        if (raw) {
          try { localStorage.setItem(STORAGE_KEY, raw); } catch (_) {}
        }
      }
      if (!raw) return defaultState();
      const merged = mergeSavedState(JSON.parse(raw));
      // Immediately sync existing v1.0.0 localStorage data into native backup on upgrade
      if (window.AndroidBridge && typeof window.AndroidBridge.saveBackup === 'function') {
        try { window.AndroidBridge.saveBackup(JSON.stringify(merged)); } catch (_) {}
      }
      return merged;
    } catch (_) {
      return defaultState();
    }
  }

  function saveState() {
    const serialized = JSON.stringify(appState);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (_) {}
    if (window.AndroidBridge && typeof window.AndroidBridge.saveBackup === 'function') {
      try { window.AndroidBridge.saveBackup(serialized); } catch (_) {}
    }
  }

  function getFadingStage(pCode) {
    const st = appState.paradigmStats[pCode];
    if (!st || st.recent.length < 3) return { level: 0, label: '完整引导' };
    const rate = st.recent.reduce((a, b) => a + b, 0) / st.recent.length;
    if (rate >= 0.8 && st.recent.length >= 4) return { level: 2, label: '自主精熟（已渐隐）' };
    if (rate >= 0.5) return { level: 1, label: '半渐隐进阶' };
    return { level: 0, label: '完整引导' };
  }

  /* ==================== TAB NAVIGATION ==================== */
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    ['curriculum', 'tutorial', 'lab', 'analytics', 'workbench'].forEach(t => {
      const el = document.getElementById(`tab-${t}`);
      if (el) el.classList.toggle('hidden', t !== tabName);
    });

    if (tabName === 'curriculum') renderCurriculumHub();
    if (tabName === 'tutorial') renderTutorialView();
    if (tabName === 'analytics') renderAnalyticsView();
  }

  /* ==================== TAB 1: CURRICULUM HUB ==================== */
  function getNextUnfinishedLesson() {
    for (let l = 1; l <= 10; l++) {
      if (!appState.completedLessons[l]) return l;
    }
    return 1;
  }

  function renderCurriculumHub() {
    const doneItemsCount = Object.keys(appState.completedItems).filter(k => k.startsWith('L')).length;
    const doneLessonsCount = Object.keys(appState.completedLessons).length;
    const nextL = getNextUnfinishedLesson();

    document.getElementById('heroContinueBtn').textContent = `进入第 ${nextL} 课标准训练 →`;
    document.getElementById('btnStartNextLesson').textContent = `开始第 ${nextL} 课 →`;
    document.getElementById('statCurriculum').textContent = `已完成 ${doneLessonsCount} / 10 课（${doneItemsCount} / 120 题）`;

    document.getElementById('statPretest').textContent = appState.pretest
      ? `得分 ${appState.pretest.score} / 12 (${Math.round(appState.pretest.score / 12 * 100)}%)`
      : '尚未施测';
    document.getElementById('statPosttest').textContent = appState.posttest
      ? `得分 ${appState.posttest.score} / 12 (${Math.round(appState.posttest.score / 12 * 100)}%)`
      : '尚未施测';
    document.getElementById('statTransfer').textContent = appState.transferTest
      ? `得分 ${appState.transferTest.score} / 12 (${Math.round(appState.transferTest.score / 12 * 100)}%)`
      : '尚未实测';

    const grid = document.getElementById('lessonsGrid');
    const blueprints = KPTutorialData.LESSON_BLUEPRINTS;
    grid.innerHTML = blueprints.map(bp => {
      const lItems = KPEngine.CURRICULUM_DATA.lessons[bp.lesson];
      const solvedInL = lItems.filter(it => appState.completedItems[it.id]).length;
      const isDone = Boolean(appState.completedLessons[bp.lesson]);
      const sortDone = appState.completedSorting[bp.lesson];

      const distPills = Object.entries(bp.counts)
        .filter(([, cnt]) => cnt > 0)
        .map(([code, cnt]) => `<span class="pill">${code} × ${cnt}</span>`)
        .join('');

      const sortBtn = bp.hasSorting
        ? `<button class="btn btn-amber btn-sm" data-sort-lesson="${bp.lesson}" type="button">
             🗂️ 课末分拣${sortDone !== undefined ? ` (${sortDone}/6)` : ''}
           </button>`
        : '';

      return `<div class="lesson-card ${isDone ? 'completed' : ''}">
        <div>
          <div class="lesson-top">
            <span class="pill pill-blue">${KPRenderer.escapeHtml(bp.stage)}</span>
            <span class="pill ${isDone ? 'pill-emerald' : ''}">${solvedInL} / 12 题${isDone ? ' ✓ 已结课' : ''}</span>
          </div>
          <div class="lesson-title">${KPRenderer.escapeHtml(bp.title)}</div>
          <div class="lesson-en">${KPRenderer.escapeHtml(bp.enTitle)}</div>
          <p class="lesson-obj">${KPRenderer.escapeHtml(bp.objective)}</p>
        </div>
        <div>
          <div class="lesson-dist" style="margin-bottom:10px;">
            ${distPills}
            <span class="pill pill-teal">${KPRenderer.escapeHtml(bp.protocolLabel)}</span>
          </div>
          <div class="lesson-footer">
            <span style="font-size:12px;color:var(--text-muted);">媒介：${KPRenderer.escapeHtml(bp.modalityFocus)}</span>
            <div style="display:flex;gap:8px;">
              ${sortBtn}
              <button class="btn btn-primary btn-sm" data-start-lesson="${bp.lesson}" type="button">
                ${solvedInL > 0 && solvedInL < 12 ? '继续本课' : isDone ? '复练本课' : '开始本课'} →
              </button>
            </div>
          </div>
        </div>
      </div>`;
    }).join('');

    grid.querySelectorAll('[data-start-lesson]').forEach(btn => {
      btn.addEventListener('click', () => startLessonSession(Number(btn.dataset.startLesson)));
    });
    grid.querySelectorAll('[data-sort-lesson]').forEach(btn => {
      btn.addEventListener('click', () => startSortingSession(Number(btn.dataset.sortLesson)));
    });
  }

  /* ==================== TAB 2: INTERACTIVE TUTORIAL ==================== */
  let tutorialRenderedOnce = false;

  function renderTutorialView() {
    renderGuttmanExplorer();
    if (tutorialRenderedOnce) return;
    tutorialRenderedOnce = true;

    // 1. Render 6 Paradigms Deep-Dive Cards
    const pGrid = document.getElementById('paradigmCardsGrid');
    pGrid.innerHTML = PARADIGM_ORDER.map(code => {
      const p = KPTutorialData.PARADIGMS[code];
      return `<div class="paradigm-detail-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="pill pill-blue">${p.code} · 刻面 ${p.facet}</span>
          <span class="pill">${p.branchName} × ${p.operationName}</span>
        </div>
        <h3>${p.name} <span style="font-weight:400;font-size:14px;color:var(--text-muted);">(${p.enName})</span></h3>
        <p style="margin:0 0 8px;font-size:13.5px;color:var(--text-secondary);"><strong>核心定义</strong>：${p.summary}</p>
        <div style="font-size:12.5px;color:var(--primary);font-family:monospace;margin-bottom:6px;">谓词形式：${p.formula} ｜ 常见题型：${p.formats}</div>
        <strong style="font-size:13px;">三步逐项比较算法：</strong>
        <ol>${p.solveSteps.map(s => `<li>${KPRenderer.escapeHtml(s)}</li>`).join('')}</ol>
        <div class="check-callout">${KPRenderer.escapeHtml(p.checkRule)}</div>
        <div class="trap-callout"><strong>⚠️ 典型认知陷阱：</strong>${KPRenderer.escapeHtml(p.commonTrap)}</div>
        <div style="margin-top:12px;">
          <button class="btn btn-outline btn-sm" data-quick-paradigm="${p.code}" type="button">立即试练 6 道 ${p.code} 专项题 →</button>
        </div>
      </div>`;
    }).join('');

    pGrid.querySelectorAll('[data-quick-paradigm]').forEach(btn => {
      btn.addEventListener('click', () => startLabSession(btn.dataset.quickParadigm, 'mixed', 2));
    });

    // 2. Render 10-Lesson Syllabus & Socratic Dialogues
    const sylBox = document.getElementById('syllabusDetailList');
    sylBox.innerHTML = KPTutorialData.LESSON_BLUEPRINTS.map(bp => {
      const dialogueHtml = bp.socraticScript.map(line =>
        `<div class="dialogue-line"><span class="dialogue-role">[${KPRenderer.escapeHtml(line.role)}]</span>${KPRenderer.escapeHtml(line.text)}</div>`
      ).join('');
      return `<div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <span class="pill pill-blue">${bp.stage}</span>
            <span class="pill pill-teal">${bp.protocolLabel}</span>
          </div>
          <button class="btn btn-primary btn-sm" data-tut-lesson="${bp.lesson}" type="button">进入第 ${bp.lesson} 课实操 →</button>
        </div>
        <h3 style="margin:8px 0 4px;">${bp.title} <small style="font-weight:400;color:var(--text-muted);">(${bp.enTitle})</small></h3>
        <p style="margin:0 0 8px;font-size:13.5px;color:var(--text-secondary);"><strong>官方教学目标（Table 2）</strong>：${bp.objective}</p>
        <div class="dialogue-box">
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);">苏格拉底引导式发现（Guided Discovery）课堂对话示范：</div>
          ${dialogueHtml}
        </div>
      </div>`;
    }).join('');

    sylBox.querySelectorAll('[data-tut-lesson]').forEach(btn => {
      btn.addEventListener('click', () => startLessonSession(Number(btn.dataset.tutLesson)));
    });

    // 3. Render Subject Transfer Domains
    const trGrid = document.getElementById('transferDomainsGrid');
    trGrid.innerHTML = KPTutorialData.SUBJECT_TRANSFER_DOMAINS.map(d => `
      <div class="paradigm-detail-card">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-size:24px;">${d.icon}</span>
          <span class="pill pill-violet">调用范式：${d.paradigmsUsed}</span>
        </div>
        <h3 style="margin:8px 0 6px;">${KPRenderer.escapeHtml(d.subject)}</h3>
        <p style="margin:0;font-size:13.5px;color:var(--text-secondary);">${KPRenderer.escapeHtml(d.howToApply)}</p>
      </div>
    `).join('');
  }

  function resolveParadigmFromFacets(op, branch) {
    if (branch === 'attr') {
      if (op === 'sim') return 'GE';
      if (op === 'diff') return 'DI';
      return 'CC';
    } else {
      if (op === 'sim') return 'RR';
      if (op === 'diff') return 'DR';
      return 'SC';
    }
  }

  function renderGuttmanExplorer() {
    const op = document.getElementById('expFacetA').value;
    const br = document.getElementById('expFacetB').value;
    const mod = document.getElementById('expFacetC').value;
    const pCode = resolveParadigmFromFacets(op, br);
    const pMeta = KPTutorialData.PARADIGMS[pCode];

    let sampleItem;
    if (mod === 'academic') {
      const matches = KPEngine.ACADEMIC_TRANSFER_ITEMS.filter(x => x.paradigm === pCode);
      sampleItem = matches[explorerSeed % matches.length];
    } else {
      sampleItem = KPEngine.generateFacetItem(pCode, mod, 2, explorerSeed, 0, explorerSeed % 5, 'EXP_PREVIEW');
    }

    const box = document.getElementById('explorerPreviewBox');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <span class="pill pill-blue">映射产出范式：${pMeta.code} · ${pMeta.name} (${pMeta.facet})</span>
          <span class="pill pill-teal">${MODALITY_NAMES[mod]}</span>
        </div>
        <span style="font-family:monospace;font-size:12.5px;color:var(--primary);">${pMeta.formula}</span>
      </div>
      <div style="padding:10px 12px;background:#fff;border:1px solid var(--border);border-radius:8px;font-size:13px;margin-bottom:12px;">
        <strong>映射句语义：</strong>在「${MODALITY_NAMES[mod]}」材料中，通过检测「${pMeta.branchName}」的「${pMeta.operationName}」来锁定内在秩序。
      </div>
      <div style="font-weight:700;font-size:14.5px;margin-bottom:10px;">示例题干：${KPRenderer.escapeHtml(sampleItem.prompt)}</div>
      <div class="stimulus-stage" style="padding:14px;margin-bottom:10px;">
        ${renderStimulusReadOnly(sampleItem)}
      </div>
      <div class="check-callout">
        <strong>标准解析与验算：</strong>${KPRenderer.escapeHtml(sampleItem.explanation)}
      </div>
    `;
  }

  function renderStimulusReadOnly(item) {
    const s = item.stimulus;
    if (s.layout === 'grid_2x2') {
      return `<div class="matrix-2x2">${s.items.map(t =>
        t ? `<div class="matrix-cell">${KPRenderer.renderToken(t, { size: 68 })}</div>`
          : `<div class="matrix-cell missing">?</div>`
      ).join('')}</div>`;
    }
    if (s.layout === 'grid_3x3') {
      return `<div class="matrix-3x3">${s.items.map(t =>
        t ? `<div class="matrix-cell">${KPRenderer.renderToken(t, { size: 58 })}</div>`
          : `<div class="matrix-cell missing">?</div>`
      ).join('')}</div>`;
    }
    if (s.layout === 'analogy') {
      return `<div class="analogy-row">
        <div class="stim-card">${KPRenderer.renderToken(s.items[0], { size: 66 })}</div>
        <span class="analogy-sep">:</span>
        <div class="stim-card">${KPRenderer.renderToken(s.items[1], { size: 66 })}</div>
        <span class="analogy-sep">::</span>
        <div class="stim-card">${KPRenderer.renderToken(s.items[2], { size: 66 })}</div>
        <span class="analogy-sep">:</span>
        <div class="matrix-cell missing" style="min-width:86px;">?</div>
      </div>`;
    }
    if (s.layout === 'sequence') {
      return `<div class="sequence-row">${s.items.map((t, i) =>
        (i > 0 ? `<span class="seq-arrow">→</span>` : '') +
        (t ? `<div class="stim-card">${KPRenderer.renderToken(t, { size: 64 })}</div>`
           : `<div class="matrix-cell missing" style="min-width:84px;">?</div>`)
      ).join('')}</div>`;
    }
    return `<div class="pool-grid">${s.items.map((t, idx) =>
      `<div class="stim-card"><span class="card-index-badge">#${idx + 1}</span>${KPRenderer.renderToken(t, { size: 66 })}</div>`
    ).join('')}</div>`;
  }

  /* ==================== WORKBENCH SESSIONS ==================== */

  function startLessonSession(lessonNum) {
    const bp = KPTutorialData.LESSON_BLUEPRINTS.find(x => x.lesson === lessonNum);
    const items = KPEngine.CURRICULUM_DATA.lessons[lessonNum];
    session = {
      kind: 'lesson',
      lessonNum,
      title: bp.title,
      protocolMode: bp.protocolMode,
      hasSorting: bp.hasSorting,
      items,
      idx: 0,
      results: []
    };
    initItemState();
    switchTab('workbench');
    renderWorkbench();
  }

  function startAssessmentSession(mode) {
    const map = {
      pretest: { title: 'Stage 1 · 无提示基线前测（12 题）', items: KPEngine.PRETEST_ITEMS },
      posttest: { title: 'Stage 3 · 平行迁移后测（12 题）', items: KPEngine.POSTTEST_ITEMS },
      transfer: { title: 'Stage 4 · 课堂学科新知远迁移实测（12 题）', items: KPEngine.ACADEMIC_TRANSFER_ITEMS }
    };
    const cfg = map[mode];
    session = {
      kind: mode,
      title: cfg.title,
      protocolMode: mode === 'transfer' ? 'full_mixed_blind' : 'assessment',
      items: cfg.items,
      idx: 0,
      results: []
    };
    initItemState();
    switchTab('workbench');
    renderWorkbench();
  }

  function startLabSession(paradigmChoice, modalityChoice, diff) {
    const items = [];
    const mods = ['pictorial', 'everyday', 'numeric', 'figural'];
    const baseSeed = Date.now() % 100000;
    for (let i = 0; i < 6; i++) {
      const pCode = paradigmChoice === 'ALL' ? PARADIGM_ORDER[i % 6] : paradigmChoice;
      const mCode = modalityChoice === 'mixed' ? mods[i % mods.length] : modalityChoice;
      const it = KPEngine.generateFacetItem(pCode, mCode, Number(diff), baseSeed + i * 97, 0, i, `LAB_${baseSeed}_${i}`);
      it.protocolMode = paradigmChoice === 'ALL' ? 'full_mixed_blind' : 'solve_check_sim';
      items.push(it);
    }
    session = {
      kind: 'lab',
      title: `30变体靶向训练 · ${paradigmChoice === 'ALL' ? '六范式混合' : paradigmChoice} (Level ${diff})`,
      protocolMode: paradigmChoice === 'ALL' ? 'full_mixed_blind' : 'lab_guided',
      items,
      idx: 0,
      results: []
    };
    initItemState();
    switchTab('workbench');
    renderWorkbench();
  }

  function startSortingSession(lessonNum) {
    const bp = KPTutorialData.LESSON_BLUEPRINTS.find(x => x.lesson === lessonNum);
    const deck = KPEngine.SORTING_DECKS[bp.sortingType];
    session = {
      kind: 'sorting',
      lessonNum,
      title: deck.title,
      deck,
      picks: {},
      submitted: false
    };
    switchTab('workbench');
    renderWorkbench();
  }

  function getMetaRequirement(item, mode) {
    // Determines what Step 1 metacognitive classification is needed before solving,
    // and whether Step 3 Inverse Check is required after solving!
    if (mode === 'assessment' || mode === 'naive') {
      return { metaStep: 'none', needCheck: false, blindHeader: mode === 'assessment' };
    }
    if (mode === 'split_branch') {
      return { metaStep: 'branch', choices: [
        { code: 'attr', label: 'b₁ 单物属性问题 P(x)' },
        { code: 'rel', label: 'b₂ 多物关系问题 P′(x,y)' }
      ], expected: item.branch, needCheck: false, blindHeader: true };
    }
    if (mode === 'classify_attr') {
      return { metaStep: 'paradigm', choices: [
        { code: 'GE', label: 'GE 概括（属性求同）' },
        { code: 'DI', label: 'DI 辨别（属性求异）' },
        { code: 'CC', label: 'CC 交叉分类（双维属性表）' }
      ], expected: item.paradigm, needCheck: false, blindHeader: true };
    }
    if (mode === 'classify_rel') {
      return { metaStep: 'paradigm', choices: [
        { code: 'RR', label: 'RR 关系识别（序列/类比）' },
        { code: 'DR', label: 'DR 关系辨别（受损序列纠错）' },
        { code: 'SC', label: 'SC 系统建构（二维关系矩阵）' }
      ], expected: item.paradigm, needCheck: false, blindHeader: true };
    }
    if (mode === 'solve_check_sim') {
      return { metaStep: 'paradigm', choices: [
        { code: 'GE', label: 'GE 概括（单物属性求同）' },
        { code: 'RR', label: 'RR 关系识别（多物关系求同）' }
      ], expected: item.paradigm, needCheck: true, blindHeader: true };
    }
    if (mode === 'solve_check_diff') {
      return { metaStep: 'paradigm', choices: [
        { code: 'DI', label: 'DI 辨别（单物属性剔除异类）' },
        { code: 'DR', label: 'DR 关系辨别（序列关系纠错）' }
      ], expected: item.paradigm, needCheck: true, blindHeader: true };
    }
    if (mode === 'solve_check_both') {
      return { metaStep: 'paradigm', choices: [
        { code: 'CC', label: 'CC 交叉分类（静态双维属性表）' },
        { code: 'SC', label: 'SC 系统建构（动态二维关系矩阵）' }
      ], expected: item.paradigm, needCheck: true, blindHeader: true };
    }
    if (mode === 'branch_attr_blind') {
      return { metaStep: 'paradigm', choices: [
        { code: 'GE', label: 'GE 概括（属性求同）' },
        { code: 'DI', label: 'DI 辨别（属性求异）' },
        { code: 'CC', label: 'CC 交叉分类（属性同异）' }
      ], expected: item.paradigm, needCheck: true, blindHeader: true };
    }
    if (mode === 'branch_rel_blind') {
      return { metaStep: 'paradigm', choices: [
        { code: 'RR', label: 'RR 关系识别（关系求同）' },
        { code: 'DR', label: 'DR 关系辨别（关系求异）' },
        { code: 'SC', label: 'SC 系统建构（关系同异）' }
      ], expected: item.paradigm, needCheck: true, blindHeader: true };
    }
    if (mode === 'lab_guided') {
      return { metaStep: 'none', needCheck: true, blindHeader: false };
    }
    // full_mixed_blind (Lesson 10, Transfer, Mixed Lab)
    return {
      metaStep: 'paradigm',
      choices: PARADIGM_ORDER.map(c => ({ code: c, label: `${c} · ${KPTutorialData.PARADIGMS[c].name}` })),
      expected: item.paradigm,
      needCheck: true,
      blindHeader: true
    };
  }

  function initItemState() {
    if (!session || session.kind === 'sorting') return;
    const item = session.items[session.idx];
    const req = getMetaRequirement(item, session.protocolMode);
    session.cur = {
      req,
      metaResolved: req.metaStep === 'none',
      metaFirstTry: true,
      wrongMetaCodes: [],
      selectedMulti: [],
      eliminatedIndices: [],
      eliminatedCombos: [],
      solveAttempts: 0,
      solved: false,
      solveCorrect: false,
      hintsShown: 0,
      checkResolved: !req.needCheck,
      checkFirstTry: true,
      wrongCheckIndices: [],
      statusMsg: null
    };
  }

  function renderWorkbench() {
    if (!session) return;
    if (session.kind === 'sorting') {
      renderSortingWorkbench();
      return;
    }
    if (session.idx >= session.items.length) {
      renderSessionSummary();
      return;
    }

    const item = session.items[session.idx];
    const cur = session.cur;
    const isAssessment = session.protocolMode === 'assessment';
    const fading = getFadingStage(item.paradigm);

    // Top Header Badges & Progress
    const badgesEl = document.getElementById('wbBadges');
    const pInfo = KPTutorialData.PARADIGMS[item.paradigm];
    const paradigmBadge = (!cur.req.blindHeader || cur.metaResolved || cur.solved) && !isAssessment
      ? `<span class="pill pill-teal">${pInfo.code} · ${pInfo.name} (${pInfo.facet})</span>`
      : `<span class="pill pill-violet">🔒 盲题型辨识中</span>`;

    const subjectBadge = item.subjectTag ? `<span class="pill pill-amber">📚 ${KPRenderer.escapeHtml(item.subjectTag)}</span>` : '';
    const fadingBadge = !isAssessment ? `<span class="pill">${fading.label}</span>` : '';

    badgesEl.innerHTML = `
      <span class="pill pill-blue">${KPRenderer.escapeHtml(session.title)}</span>
      <span class="pill">第 ${session.idx + 1} / ${session.items.length} 题</span>
      ${paradigmBadge}
      ${subjectBadge}
      ${fadingBadge}
    `;

    document.getElementById('wbHintBtn').classList.toggle('hidden', isAssessment || cur.solved);
    document.getElementById('wbProgressFill').style.width = `${Math.round((session.idx / session.items.length) * 100)}%`;

    const body = document.getElementById('wbBody');
    let html = '';

    // 1. Metacognitive Step 1: Problem Type Identification (if required)
    if (cur.req.metaStep !== 'none') {
      const chips = cur.req.choices.map(ch => {
        const isWrong = cur.wrongMetaCodes.includes(ch.code);
        const isSelected = cur.metaResolved && ch.code === cur.req.expected;
        return `<button class="meta-chip ${isSelected ? 'selected' : ''} ${isWrong ? 'wrong' : ''}"
          data-meta-pick="${ch.code}" ${cur.metaResolved || isWrong ? 'disabled' : ''} type="button">
          ${KPRenderer.escapeHtml(ch.label)}
        </button>`;
      }).join('');

      html += `<div class="meta-step-panel">
        <h3>🧭 元认知第 1 步（问题结构定类）：在动手算答案前，请先判断本题属于哪种比较结构？</h3>
        <div class="meta-choice-row">${chips}</div>
        ${cur.wrongMetaCodes.length > 0 && !cur.metaResolved
          ? `<div style="margin-top:8px;font-size:12.5px;color:var(--crimson);">提示：想想看，遮住其他项还能不能判断特征（单物属性 b₁），还是必须比较相邻/行列两项之间的变化（多物关系 b₂）？请重新选择！</div>`
          : ''}
      </div>`;
    }

    // 2. Main Stimulus & Interactive Task Area
    html += `<div class="question-prompt">${KPRenderer.escapeHtml(item.prompt)}</div>`;

    const lockedBeforeMeta = !cur.metaResolved;
    if (lockedBeforeMeta) {
      html += `<div style="margin-bottom:10px;font-size:13px;color:var(--primary);font-weight:600;">⬆️ 请先完成上方的「元认知第 1 步：问题结构定类」，即可解锁下方答题交互！</div>`;
    }

    html += renderInteractiveStimulusAndOptions(item, cur, lockedBeforeMeta);

    // 3. Socratic Guided Discovery Hint Drawer
    if (!isAssessment && cur.hintsShown > 0) {
      const visibleHints = item.hints.slice(0, cur.hintsShown);
      html += `<div class="socratic-drawer">
        <h4>💡 苏格拉底引导式发现提示（已展开 ${cur.hintsShown} / ${item.hints.length} 级 · 绝不直接剧透答案）</h4>
        ${visibleHints.map(h => `<div class="hint-item">${KPRenderer.escapeHtml(h)}</div>`).join('')}
      </div>`;
    }

    // 4. Status Feedback Banner
    if (cur.statusMsg) {
      html += `<div class="feedback-banner ${cur.statusMsg.kind}">${KPRenderer.escapeHtml(cur.statusMsg.text)}</div>`;
    }

    // 5. Step 3: Mandatory Inverse Verification Check (after solving, before advancing)
    if (cur.solved && !isAssessment && cur.req.needCheck) {
      const cq = item.checkQuestion;
      const optsHtml = cq.options.map((optText, idx) => {
        const isWrong = cur.wrongCheckIndices.includes(idx);
        const isRight = cur.checkResolved && idx === cq.answerIndex;
        return `<button class="check-opt-btn ${isRight ? 'correct' : ''} ${isWrong ? 'wrong' : ''}"
          data-check-idx="${idx}" ${cur.checkResolved || isWrong ? 'disabled' : ''} type="button">
          ${String.fromCharCode(65 + idx)}. ${KPRenderer.escapeHtml(optText)}
        </button>`;
      }).join('');

      html += `<div class="inverse-check-panel">
        <h4>🔍 元认知最后一步 · ${KPRenderer.escapeHtml(cq.prompt)}</h4>
        <div class="check-options-list">${optsHtml}</div>
      </div>`;
    }

    // 6. Post-Completion Explanation & Next Button
    if (cur.solved && cur.checkResolved) {
      if (!isAssessment) {
        html += `<div class="feedback-banner success" style="margin-top:14px;">
          <strong>✅ 闭环通过：</strong>${KPRenderer.escapeHtml(item.explanation)}
        </div>`;
      }
      html += `<div style="margin-top:18px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" id="wbNextItemBtn" type="button">
          ${session.idx + 1 < session.items.length ? '下一题 →' : '查看本轮结算报告 →'}
        </button>
      </div>`;
    }

    body.innerHTML = html;
    bindWorkbenchEvents(item, cur);
  }

  function renderInteractiveStimulusAndOptions(item, cur, locked) {
    const s = item.stimulus;

    // Case A: GE multi_select_3 (5 items in pool, user selects 3 and submits)
    if (item.taskFormat === 'multi_select_3') {
      const cards = s.items.map((tok, idx) => {
        const isSel = cur.selectedMulti.includes(idx);
        const isAns = cur.solved && item.answer.includes(idx);
        const cls = [
          'stim-card interactive',
          isSel ? 'selected' : '',
          isAns ? 'correct' : '',
          locked || cur.solved ? 'disabled' : ''
        ].join(' ');
        return `<div class="${cls}" data-pool-multi="${idx}">
          <span class="card-index-badge">#${idx + 1}</span>
          ${KPRenderer.renderToken(tok, { size: 78 })}
        </div>`;
      }).join('');

      const submitBtn = !cur.solved
        ? `<div style="text-align:center;margin-bottom:14px;">
             <button class="btn btn-primary" id="btnSubmitMulti3" ${locked || cur.selectedMulti.length !== 3 ? 'disabled' : ''} type="button">
               确认选中的 3 项同类组合（已选 ${cur.selectedMulti.length}/3）
             </button>
           </div>`
        : '';

      return `<div class="stimulus-stage"><div class="pool-grid">${cards}</div></div>${submitBtn}`;
    }

    // Case B: DI odd_one_out (5 items in pool, user clicks the 1 disturbing item)
    if (item.taskFormat === 'odd_one_out') {
      const cards = s.items.map((tok, idx) => {
        const isElim = cur.eliminatedIndices.includes(idx);
        const isAns = cur.solved && idx === item.answer;
        const cls = [
          'stim-card interactive',
          isElim ? 'eliminated disabled' : '',
          isAns ? 'correct' : '',
          locked || cur.solved ? 'disabled' : ''
        ].join(' ');
        return `<div class="${cls}" data-odd-pick="${idx}">
          <span class="card-index-badge">#${idx + 1}</span>
          ${KPRenderer.renderToken(tok, { size: 78 })}
        </div>`;
      }).join('');
      return `<div class="stimulus-stage"><div class="pool-grid">${cards}</div></div>`;
    }

    // Case C: single_choice with stimulus stage + 4 option cards below
    const stimHtml = renderStimulusReadOnly(item);
    const optCards = item.options.map((tok, idx) => {
      const isElim = cur.eliminatedIndices.includes(idx);
      const isAns = cur.solved && idx === item.answer;
      const cls = [
        'option-card',
        isElim ? 'eliminated disabled' : '',
        isAns ? 'correct' : '',
        locked || cur.solved ? 'disabled' : ''
      ].join(' ');
      return `<div class="${cls}" data-opt-pick="${idx}">
        <span class="card-index-badge">${String.fromCharCode(65 + idx)}</span>
        ${KPRenderer.renderToken(tok, { size: 72 })}
      </div>`;
    }).join('');

    return `<div class="stimulus-stage">${stimHtml}</div><div class="options-grid">${optCards}</div>`;
  }

  function bindWorkbenchEvents(item, cur) {
    const body = document.getElementById('wbBody');

    // Step 1: Meta chips
    body.querySelectorAll('[data-meta-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const code = btn.dataset.metaPick;
        if (code === cur.req.expected) {
          cur.metaResolved = true;
          cur.statusMsg = { kind: 'success', text: '🎯 问题结构定类准确！现在请运用该范式的逐项比较法求解。' };
        } else {
          cur.metaFirstTry = false;
          cur.wrongMetaCodes.push(code);
        }
        renderWorkbench();
      });
    });

    // Multi-select 3 (GE)
    body.querySelectorAll('[data-pool-multi]').forEach(card => {
      card.addEventListener('click', () => {
        if (!cur.metaResolved || cur.solved) return;
        const idx = Number(card.dataset.poolMulti);
        const pos = cur.selectedMulti.indexOf(idx);
        if (pos >= 0) {
          cur.selectedMulti.splice(pos, 1);
        } else if (cur.selectedMulti.length < 3) {
          cur.selectedMulti.push(idx);
          cur.selectedMulti.sort((a, b) => a - b);
        }
        renderWorkbench();
      });
    });

    const multiBtn = document.getElementById('btnSubmitMulti3');
    if (multiBtn) {
      multiBtn.addEventListener('click', () => {
        const key = cur.selectedMulti.join(',');
        const ansKey = item.answer.slice().sort((a, b) => a - b).join(',');
        handleSolveAttempt(item, cur, key === ansKey, null);
      });
    }

    // Odd-one-out (DI)
    body.querySelectorAll('[data-odd-pick]').forEach(card => {
      card.addEventListener('click', () => {
        if (!cur.metaResolved || cur.solved) return;
        const idx = Number(card.dataset.oddPick);
        if (cur.eliminatedIndices.includes(idx)) return;
        handleSolveAttempt(item, cur, idx === item.answer, idx);
      });
    });

    // Single choice (CC, RR, DR, SC)
    body.querySelectorAll('[data-opt-pick]').forEach(card => {
      card.addEventListener('click', () => {
        if (!cur.metaResolved || cur.solved) return;
        const idx = Number(card.dataset.optPick);
        if (cur.eliminatedIndices.includes(idx)) return;
        handleSolveAttempt(item, cur, idx === item.answer, idx);
      });
    });

    // Inverse Check Options
    body.querySelectorAll('[data-check-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.checkIdx);
        if (idx === item.checkQuestion.answerIndex) {
          cur.checkResolved = true;
          cur.statusMsg = null;
          finalizeItemRecord(item, cur);
        } else {
          cur.checkFirstTry = false;
          cur.wrongCheckIndices.push(idx);
          cur.statusMsg = { kind: 'warn', text: '⚠️ 这条描述与刚才题目的真实规律不符，请把答案重新代回原图逐维核对！' };
        }
        renderWorkbench();
      });
    });

    const nextBtn = document.getElementById('wbNextItemBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        session.idx += 1;
        if (session.idx < session.items.length) {
          initItemState();
        }
        renderWorkbench();
      });
    }
  }

  function handleSolveAttempt(item, cur, isCorrect, chosenIdx) {
    const isAssessment = session.protocolMode === 'assessment';
    cur.solveAttempts += 1;

    if (isAssessment) {
      cur.solved = true;
      cur.solveCorrect = isCorrect;
      cur.checkResolved = true;
      session.results.push({ paradigm: item.paradigm, correct: isCorrect });
      // Immediately advance to next assessment item cleanly
      session.idx += 1;
      if (session.idx < session.items.length) {
        initItemState();
      }
      renderWorkbench();
      return;
    }

    if (isCorrect) {
      cur.solved = true;
      cur.solveCorrect = true;
      cur.statusMsg = cur.req.needCheck
        ? { kind: 'success', text: '✨ 答案锁定正确！请完成下方最后一步「反向验算 Check」，确认你不是碰巧猜对。' }
        : null;
      if (!cur.req.needCheck) {
        finalizeItemRecord(item, cur);
      }
    } else {
      // Guided Discovery: NEVER give away answer! Exclude wrong choice & unlock next Socratic hint!
      if (chosenIdx !== null && !cur.eliminatedIndices.includes(chosenIdx)) {
        cur.eliminatedIndices.push(chosenIdx);
      }
      if (item.taskFormat === 'multi_select_3') {
        const overlap = cur.selectedMulti.filter(x => item.answer.includes(x)).length;
        cur.selectedMulti = [];
        cur.statusMsg = {
          kind: 'warn',
          text: `刚才选中的 3 项中仅有 ${overlap} 项符合共同属性规律。请参考下方解锁的苏格拉底引导提示重新比较！`
        };
      } else {
        cur.statusMsg = {
          kind: 'warn',
          text: '该项未能通过局部比较核验（已帮你排除）。请阅读下方苏格拉底引导提示，自己发现正解！'
        };
      }
      if (cur.hintsShown < item.hints.length) {
        cur.hintsShown += 1;
      }
    }
    renderWorkbench();
  }

  function finalizeItemRecord(item, cur) {
    const firstTryOk = cur.solveAttempts === 1 && cur.hintsShown === 0;
    const masteryOk = firstTryOk && cur.metaFirstTry && cur.checkFirstTry;

    session.results.push({
      id: item.id,
      paradigm: item.paradigm,
      correct: firstTryOk,
      masteryOk
    });

    // Update paradigm rolling stats
    const st = appState.paradigmStats[item.paradigm];
    if (st) {
      st.attempted += 1;
      if (firstTryOk) st.firstTryCorrect += 1;
      if (cur.metaFirstTry) st.metaCorrect += 1;
      if (cur.checkFirstTry) st.checkCorrect += 1;
      st.recent.push(masteryOk ? 1 : 0);
      if (st.recent.length > 5) st.recent.shift();
    }

    if (session.kind === 'lesson') {
      appState.completedItems[item.id] = {
        firstTry: firstTryOk,
        metaOk: cur.metaFirstTry,
        checkOk: cur.checkFirstTry
      };
    }
    saveState();
  }

  /* ==================== RECAPITULATIVE SORTING WORKBENCH ==================== */
  function renderSortingWorkbench() {
    const deck = session.deck;
    document.getElementById('wbBadges').innerHTML = `
      <span class="pill pill-amber">🗂️ Klauer &amp; Phye 课末回溯分拣</span>
      <span class="pill pill-blue">${KPRenderer.escapeHtml(deck.title)}</span>
    `;
    document.getElementById('wbHintBtn').classList.add('hidden');
    const pickedCount = Object.keys(session.picks).length;
    document.getElementById('wbProgressFill').style.width = `${Math.round((pickedCount / deck.cards.length) * 100)}%`;

    let correctCount = 0;
    const rowsHtml = deck.cards.map((card, idx) => {
      const userPick = session.picks[card.id];
      const isRight = userPick === card.answer;
      if (session.submitted && isRight) correctCount++;

      const bucketBtns = deck.buckets.map(b => {
        let cls = 'meta-chip';
        if (userPick === b.code) cls += ' selected';
        if (session.submitted && b.code === card.answer) cls += ' selected';
        if (session.submitted && userPick === b.code && !isRight) cls += ' wrong';
        return `<button class="${cls}" data-sort-card="${card.id}" data-sort-bucket="${b.code}"
          ${session.submitted ? 'disabled' : ''} type="button">${KPRenderer.escapeHtml(b.label)}</button>`;
      }).join('');

      const explainHtml = session.submitted
        ? `<div style="font-size:12.5px;color:${isRight ? 'var(--emerald)' : 'var(--crimson)'};font-weight:600;">
             ${isRight ? '✓ 归类准确：' : `✗ 应归入【${card.answer}】：`}${KPRenderer.escapeHtml(card.reason)}
           </div>`
        : '';

      return `<div class="sorting-card-row">
        <div style="font-weight:700;font-size:14.5px;">卡片 #${idx + 1}：${KPRenderer.escapeHtml(card.text)}</div>
        <div class="sorting-buckets">${bucketBtns}</div>
        ${explainHtml}
      </div>`;
    }).join('');

    let footerHtml = '';
    if (!session.submitted) {
      footerHtml = `<button class="btn btn-primary" id="btnSubmitSorting" ${pickedCount < deck.cards.length ? 'disabled' : ''} type="button">
        提交全部分拣结果（已分拣 ${pickedCount}/${deck.cards.length}）
      </button>`;
    } else {
      appState.completedSorting[session.lessonNum] = correctCount;
      saveState();
      footerHtml = `<div class="feedback-banner success" style="margin-bottom:14px;">
        <strong>🎉 分拣核验完成：</strong>你在 ${deck.cards.length} 张回溯题目卡片中准确归类了 <strong>${correctCount}</strong> 张！能脱离具体计算直接看穿题目结构，正是迁移发生的关键标志。
      </div>
      <button class="btn btn-primary" id="btnFinishSorting" type="button">完成并返回课程主页 →</button>`;
    }

    const body = document.getElementById('wbBody');
    body.innerHTML = `
      <p style="margin:0 0 16px;font-size:14px;color:var(--text-secondary);">${KPRenderer.escapeHtml(deck.instruction)}</p>
      ${rowsHtml}
      <div style="margin-top:16px;">${footerHtml}</div>
    `;

    body.querySelectorAll('[data-sort-card]').forEach(btn => {
      btn.addEventListener('click', () => {
        session.picks[btn.dataset.sortCard] = btn.dataset.sortBucket;
        renderSortingWorkbench();
      });
    });

    const subBtn = document.getElementById('btnSubmitSorting');
    if (subBtn) {
      subBtn.addEventListener('click', () => {
        session.submitted = true;
        renderSortingWorkbench();
      });
    }
    const finBtn = document.getElementById('btnFinishSorting');
    if (finBtn) {
      finBtn.addEventListener('click', () => switchTab('curriculum'));
    }
  }

  /* ==================== SESSION SUMMARY ==================== */
  function renderSessionSummary() {
    document.getElementById('wbProgressFill').style.width = '100%';
    document.getElementById('wbHintBtn').classList.add('hidden');

    const total = session.results.length;
    const score = session.results.filter(r => r.correct).length;
    const byP = { GE: 0, DI: 0, CC: 0, RR: 0, DR: 0, SC: 0 };
    session.results.forEach(r => { if (r.correct) byP[r.paradigm] = (byP[r.paradigm] || 0) + 1; });

    if (session.kind === 'lesson') {
      appState.completedLessons[session.lessonNum] = true;
      saveState();
    } else if (session.kind === 'pretest') {
      appState.pretest = { score, total, byParadigm: byP, ts: Date.now() };
      saveState();
    } else if (session.kind === 'posttest') {
      appState.posttest = { score, total, byParadigm: byP, ts: Date.now() };
      saveState();
    } else if (session.kind === 'transfer') {
      appState.transferTest = { score, total, byParadigm: byP, ts: Date.now() };
      saveState();
    }

    const needSortingNext = session.kind === 'lesson' && session.hasSorting && appState.completedSorting[session.lessonNum] === undefined;

    const body = document.getElementById('wbBody');
    body.innerHTML = `
      <div style="text-align:center;padding:24px 12px;">
        <span class="pill pill-emerald" style="font-size:13px;padding:5px 14px;">🎉 本轮训练 / 评测圆满完成</span>
        <h2 style="margin:12px 0 8px;font-size:24px;">${KPRenderer.escapeHtml(session.title)}</h2>
        <p style="font-size:16px;color:var(--text-secondary);margin:0 0 20px;">
          首次无提示独立命中：<strong>${score} / ${total}</strong>（准确率 <strong>${Math.round((score / Math.max(1, total)) * 100)}%</strong>）
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          ${needSortingNext
            ? `<button class="btn btn-amber" id="sumGoSortingBtn" type="button">继续完成本课专属「回溯卡片分拣」 →</button>`
            : ''}
          <button class="btn btn-teal" id="sumGoAnalyticsBtn" type="button">查看六维雷达与能力档案</button>
          <button class="btn btn-primary" id="sumGoHomeBtn" type="button">返回十课训练目录</button>
        </div>
      </div>
    `;

    const sortBtn = document.getElementById('sumGoSortingBtn');
    if (sortBtn) sortBtn.addEventListener('click', () => startSortingSession(session.lessonNum));
    document.getElementById('sumGoAnalyticsBtn').addEventListener('click', () => switchTab('analytics'));
    document.getElementById('sumGoHomeBtn').addEventListener('click', () => switchTab('curriculum'));
  }

  /* ==================== TAB 4: ANALYTICS & DUAL SVG RADAR ==================== */
  function renderAnalyticsView() {
    const doneItems = Object.keys(appState.completedItems).filter(k => k.startsWith('L')).length;
    let totalAtt = 0, totalMeta = 0, totalCheck = 0, totalFirst = 0;
    PARADIGM_ORDER.forEach(c => {
      const s = appState.paradigmStats[c];
      totalAtt += s.attempted;
      totalMeta += s.metaCorrect;
      totalCheck += s.checkCorrect;
      totalFirst += s.firstTryCorrect;
    });

    const deltaStr = (appState.pretest && appState.posttest)
      ? `${appState.posttest.score - appState.pretest.score >= 0 ? '+' : ''}${appState.posttest.score - appState.pretest.score} 题`
      : (appState.pretest ? `前测 ${appState.pretest.score}/12` : '待施测');

    document.getElementById('analyticsKpiRow').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-val">${doneItems} / 120</div>
        <div class="kpi-label">标准课程完成题数</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val">${totalAtt ? Math.round(totalMeta / totalAtt * 100) + '%' : '—'}</div>
        <div class="kpi-label">元认知问题定类准确率</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val">${totalAtt ? Math.round(totalCheck / totalAtt * 100) + '%' : '—'}</div>
        <div class="kpi-label">反向验算 Check 首次通过率</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val">${deltaStr}</div>
        <div class="kpi-label">后测 vs 前测净增益</div>
      </div>
    `;

    // Render SVG 6-Axis Dual Radar Chart
    const preRates = PARADIGM_ORDER.map(c => appState.pretest ? (appState.pretest.byParadigm[c] || 0) / 2 : 0);
    const postRates = PARADIGM_ORDER.map(c => {
      if (appState.posttest) return (appState.posttest.byParadigm[c] || 0) / 2;
      const s = appState.paradigmStats[c];
      return s.attempted > 0 ? s.firstTryCorrect / s.attempted : 0;
    });

    document.getElementById('radarChartBox').innerHTML = buildRadarSvg(preRates, postRates);

    // Render 6-Paradigm Breakdown Table
    const rows = PARADIGM_ORDER.map(c => {
      const p = KPTutorialData.PARADIGMS[c];
      const s = appState.paradigmStats[c];
      const rate = s.attempted ? Math.round((s.firstTryCorrect / s.attempted) * 100) : 0;
      const fading = getFadingStage(c);
      return `<tr>
        <td><strong>${c} · ${p.name}</strong><br><small style="color:var(--text-muted);">${p.facet}</small></td>
        <td>${s.attempted}</td>
        <td>${s.attempted ? rate + '%' : '—'}</td>
        <td><span class="pill ${fading.level === 2 ? 'pill-emerald' : fading.level === 1 ? 'pill-blue' : ''}">${fading.label}</span></td>
      </tr>`;
    }).join('');

    document.getElementById('paradigmBreakdownBox').innerHTML = `
      <table class="facet-mini-table" style="font-size:13px;">
        <thead>
          <tr>
            <th>归纳范式</th>
            <th>累计练习</th>
            <th>首次独立命中率</th>
            <th>脚手架渐隐状态</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      ${appState.transferTest
        ? `<div class="check-callout" style="margin-top:12px;">📚 课堂学科远迁移实测最新成绩：<strong>${appState.transferTest.score} / 12</strong> (${Math.round(appState.transferTest.score / 12 * 100)}%)</div>`
        : `<div style="margin-top:12px;font-size:12.5px;color:var(--text-muted);">提示：完成课程后可前往「30变体与学科迁移」模块进行 12 题课堂学科新知远迁移检验。</div>`}
    `;
  }

  function buildRadarSvg(preVals, postVals) {
    const cx = 165, cy = 150, maxR = 105;
    const rings = [0.25, 0.5, 0.75, 1.0];

    const pointAt = (idx, val) => {
      const ang = (idx * 60 - 90) * Math.PI / 180;
      const r = Math.max(0.04, val) * maxR;
      return `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
    };

    const gridPolys = rings.map(rv => {
      const pts = [0, 1, 2, 3, 4, 5].map(i => pointAt(i, rv)).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#cbd5e1" stroke-width="1"/>`;
    }).join('');

    const axes = PARADIGM_ORDER.map((code, i) => {
      const ang = (i * 60 - 90) * Math.PI / 180;
      const x2 = cx + Math.cos(ang) * maxR;
      const y2 = cy + Math.sin(ang) * maxR;
      const lx = cx + Math.cos(ang) * (maxR + 24);
      const ly = cy + Math.sin(ang) * (maxR + 18);
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#cbd5e1" stroke-width="1"/>
              <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">${code}</text>`;
    }).join('');

    const prePoly = `<polygon points="${preVals.map((v, i) => pointAt(i, v)).join(' ')}"
      fill="rgba(30, 64, 175, 0.14)" stroke="#1e40af" stroke-width="2" stroke-dasharray="5,4"/>`;
    const postPoly = `<polygon points="${postVals.map((v, i) => pointAt(i, v)).join(' ')}"
      fill="rgba(16, 185, 129, 0.22)" stroke="#047857" stroke-width="2.6"/>`;

    return `<svg viewBox="0 0 330 300" width="320" height="290" aria-label="六维归纳推理雷达图">
      ${gridPolys}
      ${axes}
      ${prePoly}
      ${postPoly}
    </svg>`;
  }

  /* ==================== GLOBAL EVENT BINDINGS ==================== */
  function initApp() {
    document.getElementById('homeLogoBtn').addEventListener('click', () => switchTab('curriculum'));
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Curriculum Hub Buttons
    document.getElementById('heroContinueBtn').addEventListener('click', () => startLessonSession(getNextUnfinishedLesson()));
    document.getElementById('btnStartNextLesson').addEventListener('click', () => startLessonSession(getNextUnfinishedLesson()));
    document.getElementById('heroReadTutorialBtn').addEventListener('click', () => switchTab('tutorial'));
    document.getElementById('btnStartPretest').addEventListener('click', () => startAssessmentSession('pretest'));
    document.getElementById('btnStartPosttest').addEventListener('click', () => startAssessmentSession('posttest'));
    document.getElementById('btnStartTransfer').addEventListener('click', () => startAssessmentSession('transfer'));

    // Tutorial Subtabs & Explorer
    document.querySelectorAll('.tut-subtab').forEach(btn => {
      btn.addEventListener('click', () => {
        const sub = btn.dataset.subtab;
        document.querySelectorAll('.tut-subtab').forEach(b => b.classList.toggle('active', b === btn));
        ['theory', 'paradigms', 'syllabus', 'transfer'].forEach(k => {
          document.getElementById(`tut-${k}`).classList.toggle('hidden', k !== sub);
        });
      });
    });

    ['expFacetA', 'expFacetB', 'expFacetC'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => renderGuttmanExplorer());
    });
    document.getElementById('btnRefreshExplorer').addEventListener('click', () => {
      explorerSeed += 7;
      renderGuttmanExplorer();
    });
    document.getElementById('btnTransferFromTut').addEventListener('click', () => startAssessmentSession('transfer'));

    // Facet Lab & Transfer Lab
    document.getElementById('btnLaunchLab').addEventListener('click', () => {
      const p = document.getElementById('labParadigmSel').value;
      const m = document.getElementById('labModalitySel').value;
      const d = document.getElementById('labDiffSel').value;
      startLabSession(p, m, d);
    });
    document.getElementById('btnLaunchTransferLab').addEventListener('click', () => startAssessmentSession('transfer'));

    // Workbench Top Controls
    document.getElementById('wbExitBtn').addEventListener('click', () => switchTab('curriculum'));
    document.getElementById('wbHintBtn').addEventListener('click', () => {
      if (!session || !session.cur) return;
      const item = session.items[session.idx];
      if (session.cur.hintsShown < item.hints.length) {
        session.cur.hintsShown += 1;
        renderWorkbench();
      }
    });

    // Analytics Export, Import & Reset
    document.getElementById('btnExportData').addEventListener('click', () => {
      const jsonStr = JSON.stringify(appState, null, 2);
      if (window.AndroidBridge && typeof window.AndroidBridge.shareJson === 'function') {
        window.AndroidBridge.shareJson('klauer-phye-training-record.json', jsonStr);
        return;
      }
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'klauer-phye-training-record.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    const importBtn = document.getElementById('btnImportData');
    const fileInput = document.getElementById('fileImportInput');
    if (importBtn && fileInput) {
      importBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', e => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
          try {
            const imported = JSON.parse(String(ev.target.result || ''));
            appState = mergeSavedState(imported);
            saveState();
            renderAnalyticsView();
            window.alert('训练档案导入成功！旧记录已完整恢复。');
          } catch (_) {
            window.alert('导入失败：请选择有效的 JSON 训练档案文件。');
          }
          fileInput.value = '';
        };
        reader.readAsText(file);
      });
    }

    document.getElementById('btnResetData').addEventListener('click', () => {
      if (window.confirm('确认清空本地保存的前后测与课时训练记录吗？')) {
        appState = defaultState();
        saveState();
        renderAnalyticsView();
      }
    });

    // Full Manual Modal (Offline APK + Web compatible, zero raw LaTeX)
    const modal = document.getElementById('manualModal');
    const modalContent = document.getElementById('manualModalContent');
    let manualLoaded = false;

    function sanitizeMathText(str) {
      return String(str || '')
        .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
        .replace(/\$([^$\n]+)\$/g, '$1')
        .replace(/\\rightarrow|\\to/g, '→')
        .replace(/\\times/g, '×')
        .replace(/\\forall/g, '∀')
        .replace(/\\exists/g, '∃')
        .replace(/\\notin/g, '∉')
        .replace(/\\in/g, '∈')
        .replace(/\\wedge/g, '∧')
        .replace(/\\cap/g, '∩')
        .replace(/\\otimes/g, '⊗')
        .replace(/\\neq/g, '≠')
        .replace(/\\dots/g, '…')
        .replace(/\^\\circ/g, '°');
    }

    function renderSimpleMarkdown(md) {
      const lines = md.split('\n');
      let html = '';
      let inList = false;
      let inTable = false;
      let inFormulaCard = false;
      let formulaLines = [];

      const fmtInline = s => KPRenderer.escapeHtml(sanitizeMathText(s))
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');

      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i];
        const t = raw.trim();

        if (t === ':::guttman-formula') {
          if (inList) { html += '</ul>'; inList = false; }
          if (inTable) { html += '</tbody></table>'; inTable = false; }
          inFormulaCard = true;
          formulaLines = [];
          continue;
        }
        if (inFormulaCard) {
          if (t === ':::') {
            const lead = formulaLines[0] ? `<div class="guttman-formula-lead">${fmtInline(formulaLines[0])}</div>` : '';
            const rows = formulaLines.slice(1).map(fl =>
              `<div class="guttman-facet-pill-row">${fmtInline(fl.replace(/^•\s*/, ''))}</div>`
            ).join('');
            html += `<div class="guttman-formula-card">${lead}${rows}</div>`;
            inFormulaCard = false;
          } else if (t) {
            formulaLines.push(t);
          }
          continue;
        }

        if (!t) {
          if (inList) { html += '</ul>'; inList = false; }
          if (inTable) { html += '</tbody></table>'; inTable = false; }
          continue;
        }
        if (t.startsWith('|') && t.endsWith('|')) {
          if (/^\|[\s\-:|]+\|$/.test(t)) continue;
          const cells = t.slice(1, -1).split('|').map(c => fmtInline(c.trim()));
          if (!inTable) {
            html += '<table><thead><tr>' + cells.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
            inTable = true;
          } else {
            html += '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>';
          }
          continue;
        }
        if (inTable) { html += '</tbody></table>'; inTable = false; }

        if (/^[-*]\s+/.test(t) || /^\d+\.\s+/.test(t)) {
          if (!inList) { html += '<ul>'; inList = true; }
          html += `<li>${fmtInline(t.replace(/^([-*]|\d+\.)\s+/, ''))}</li>`;
          continue;
        }
        if (inList) { html += '</ul>'; inList = false; }

        if (t === '---') { html += '<hr style="border:none;border-top:1px solid var(--border);margin:18px 0;"/>'; continue; }
        if (t.startsWith('#### ')) { html += `<h4>${fmtInline(t.slice(5))}</h4>`; continue; }
        if (t.startsWith('### ')) { html += `<h3>${fmtInline(t.slice(4))}</h3>`; continue; }
        if (t.startsWith('## ')) { html += `<h2>${fmtInline(t.slice(3))}</h2>`; continue; }
        if (t.startsWith('# ')) { html += `<h1>${fmtInline(t.slice(2))}</h1>`; continue; }
        if (t.startsWith('> ')) { html += `<blockquote>${fmtInline(t.slice(2))}</blockquote>`; continue; }
        html += `<p>${fmtInline(t)}</p>`;
      }
      if (inList) html += '</ul>';
      if (inTable) html += '</tbody></table>';
      return html;
    }

    function openManualModal() {
      modal.classList.remove('hidden');
      if (!manualLoaded) {
        fetch('TUTORIAL.md')
          .then(r => r.text())
          .then(txt => {
            modalContent.innerHTML = renderSimpleMarkdown(txt);
            manualLoaded = true;
          })
          .catch(() => {
            modalContent.innerHTML = '<p>教材已在「完整训练教程」分栏中完整呈现，请切换顶部标签阅读。</p>';
          });
      }
    }

    ['btnOpenFullManual1', 'btnOpenFullManual2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', openManualModal);
    });
    document.getElementById('btnCloseManualModal').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    // Native Android Back Button Hook: returns true if handled inside web app, false to exit Activity
    window.__handleAndroidBack = function () {
      if (!modal.classList.contains('hidden')) {
        modal.classList.add('hidden');
        return true;
      }
      if (activeTab !== 'curriculum') {
        switchTab('curriculum');
        return true;
      }
      return false;
    };

    renderCurriculumHub();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
