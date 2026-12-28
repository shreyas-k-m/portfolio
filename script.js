/* Shreyas K M / interactive portfolio
 * Vanilla JavaScript. No network requests, trackers, dependencies, or fake metrics.
 * The browser checks are intentionally narrow. The pipeline is a simulation.
 */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const config = window.PORTFOLIO_CONFIG || {};
  const root = document.documentElement;
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = $('#motion-toggle');
  const menuButton = $('#menu-toggle');
  const navigation = $('#navigation');
  const dialog = $('#demo-dialog');
  const content = $('#dialog-content');
  let runToken = 0;
  let toastTimer = 0;
  let currentDemo = '';

  // Keep essentials usable if storage is restricted (including local file mode).
  function getStoredMotion() {
    try { return localStorage.getItem('shreyas-portfolio-motion'); }
    catch (_) { return null; }
  }
  function setMotion(enabled, remember = false) {
    const active = enabled && !motionQuery.matches;
    root.dataset.motion = active ? 'on' : 'off';
    motionButton.setAttribute('aria-pressed', String(!active));
    const label = active ? 'Pause animations' : 'Enable animations';
    motionButton.setAttribute('aria-label', motionQuery.matches ? 'Animations paused by device preference' : label);
    motionButton.title = motionButton.getAttribute('aria-label');
    if (remember) {
      try { localStorage.setItem('shreyas-portfolio-motion', active ? 'on' : 'off'); }
      catch (_) { /* The setting still works for this visit. */ }
    }
  }
  setMotion(getStoredMotion() !== 'off');
  motionButton.addEventListener('click', () => {
    if (motionQuery.matches) {
      toast('Your device requests reduced motion, so animations remain paused.');
      return;
    }
    setMotion(root.dataset.motion !== 'on', true);
  });
  motionQuery.addEventListener('change', () => setMotion(getStoredMotion() !== 'off'));

  function toast(message) {
    const element = $('#toast');
    window.clearTimeout(toastTimer);
    element.textContent = message;
    element.classList.add('show');
    toastTimer = window.setTimeout(() => element.classList.remove('show'), 4800);
  }

  function closeMenu(returnFocus = false) {
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    if (returnFocus) menuButton.focus();
  }
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    navigation.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('a', navigation).forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) closeMenu(true);
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openDemo('commands');
    }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', event => {
    if (event.matches) closeMenu();
  });

  // Progress is based on actual page position, not a timed loading animation.
  let scrollFrame = 0;
  function paintScrollProgress() {
    scrollFrame = 0;
    const max = root.scrollHeight - root.clientHeight;
    $('#scroll-progress').style.width = `${max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0}%`;
  }
  function requestScrollPaint() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScrollProgress);
  }
  window.addEventListener('scroll', requestScrollPaint, { passive: true });
  window.addEventListener('resize', requestScrollPaint, { passive: true });
  paintScrollProgress();

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    $$('[data-reveal]').forEach(element => {
      element.classList.add('reveal-ready');
      revealObserver.observe(element);
    });
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        $$('a', navigation).forEach(link => {
          if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-12% 0px -58% 0px' });
    ['home', 'about', 'experience', 'skills', 'lab', 'approach', 'contact'].forEach(id => sectionObserver.observe(document.getElementById(id)));
  }

  // Subtle mouse tilt; no custom cursor, and no tilt on touch or reduced motion.
  const visual = $('#hero-visual');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let tiltFrame = 0;
  visual.addEventListener('pointermove', event => {
    if (!finePointer.matches || root.dataset.motion !== 'on') return;
    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(tiltFrame);
    tiltFrame = requestAnimationFrame(() => {
      visual.style.setProperty('--tilt-x', `${x * 9}deg`);
      visual.style.setProperty('--tilt-y', `${-y * 9}deg`);
    });
  }, { passive: true });
  visual.addEventListener('pointerleave', () => {
    cancelAnimationFrame(tiltFrame);
    visual.style.setProperty('--tilt-x', '0deg');
    visual.style.setProperty('--tilt-y', '0deg');
  });

  function safeWebUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value.trim());
      return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch (_) { return null; }
  }
  function safeResumeUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
      const url = new URL(value.trim(), window.location.href);
      if (['http:', 'https:'].includes(url.protocol)) return url.href;
      if (url.protocol === 'file:' && window.location.protocol === 'file:') return url.href;
      return null;
    } catch (_) { return null; }
  }
  const email = typeof config.email === 'string' ? config.email.trim() : '';
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  let configuredProfiles = 0;
  $$('[data-profile]').forEach(link => {
    const key = link.dataset.profile;
    const url = key === 'email' ? (emailValid ? `mailto:${encodeURIComponent(email)}` : null) : safeWebUrl(config[key]);
    if (url) {
      configuredProfiles++;
      link.href = url;
      $('.channel-meta', link).textContent = key === 'email' ? 'SAY HELLO' : 'VISIT PROFILE';
      if (key !== 'email') { link.target = '_blank'; link.rel = 'noopener noreferrer'; }
    } else {
      link.addEventListener('click', event => {
        event.preventDefault();
        const name = { email: 'Email', github: 'GitHub', linkedin: 'LinkedIn' }[key];
        toast(`${name} is a placeholder. Add your ${key === 'email' ? 'email address' : 'profile URL'} in config.js.`);
      });
    }
  });
  if (configuredProfiles === 3) $('#contact-note').textContent = 'A good conversation is a great place to start.';
  const tools = Array.isArray(config.verifiedTools) ? config.verifiedTools.filter(item => typeof item === 'string' && item.trim()) : [];
  if (tools.length) {
    const toolsContainer = $('#verified-tools');
    $('#tools-note').textContent = 'MY TOOLKIT';
    toolsContainer.hidden = false;
    tools.forEach(tool => { const chip = document.createElement('span'); chip.textContent = tool.trim(); toolsContainer.appendChild(chip); });
  }
  const resumeUrl = safeResumeUrl(config.resumeUrl);
  let resumeDownloadUrl = resumeUrl;
  // The single-file preview embeds the original DOCX; the source site uses assets/.
  if (typeof window.PORTFOLIO_RESUME_BASE64 === 'string') {
    try {
      const bytes = Uint8Array.from(atob(window.PORTFOLIO_RESUME_BASE64), char => char.charCodeAt(0));
      resumeDownloadUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
    } catch (_) { /* The packaged site retains its original relative-file link. */ }
  }
  function configureResumeLinks(scope = document) {
    $$('[data-resume-download]', scope).forEach(link => {
      if (!resumeDownloadUrl) return;
      link.href = resumeDownloadUrl;
      link.download = typeof config.resumeFilename === 'string' ? config.resumeFilename : 'Shreyas-K-M-Resume.docx';
    });
  }
  configureResumeLinks();

  // Accessible domain filters. Native details remain usable without JavaScript.
  const filterButtons = $$('[data-filter]');
  const projectCards = $$('.experience-card');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    let count = 0;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.domain === filter;
      card.hidden = !match;
      if (match) {
        count++;
        if (filter !== 'all') card.open = true;
      }
    });
    $('#project-count').textContent = filter === 'all' ? `Showing all ${count} projects` : `Showing ${count} project${count === 1 ? '' : 's'}`;
    requestScrollPaint();
  }));
  projectCards.forEach(card => card.addEventListener('toggle', requestScrollPaint));

  $('#year').textContent = String(new Date().getFullYear());

  // Dialog lifecycle. Native <dialog> handles focus trapping and Escape.
  const titles = {
    smoke: ['LIVE IN YOUR BROWSER', 'A portfolio that tests itself.'],
    contract: ['LOCAL JSON VALIDATION', 'Bad data. Good feedback.'],
    pipeline: ['ILLUSTRATIVE SIMULATION', 'From commit to confidence.'],
    resume: ['FROM THE SUBMITTED RESUME', 'Shreyas K M'],
    commands: ['KEYBOARD FRIENDLY', 'Where would you like to go?']
  };
  $$('[data-open]').forEach(button => button.addEventListener('click', () => openDemo(button.dataset.open)));
  $('#dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    runToken++;
    currentDemo = '';
    document.body.classList.remove('modal-open', 'print-resume');
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-resume'));

  function openDemo(kind) {
    if (!titles[kind]) return;
    if (typeof dialog.showModal !== 'function') {
      toast('This browser cannot open the demo dialog. Try a browser with native dialog support.');
      return;
    }
    closeMenu();
    runToken++;
    currentDemo = kind;
    document.body.classList.remove('print-resume');
    $('#dialog-eyebrow').textContent = titles[kind][0];
    $('#dialog-title').textContent = titles[kind][1];
    content.replaceChildren();
    ({ smoke: renderSmoke, contract: renderContract, pipeline: renderPipeline, resume: renderResume, commands: renderCommands })[kind]();
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    dialog.scrollTop = 0;
    if (kind === 'commands') $('#command-search').focus();
    if (kind === 'smoke') runSmoke();
  }
  const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));

  function downloadText(filename, text, type = 'text/plain;charset=utf-8') {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function newResultRow(name, detail) {
    const row = document.createElement('li');
    row.className = 'test-row';
    const badge = document.createElement('span'); badge.className = 'test-badge'; badge.textContent = 'WAIT';
    const copy = document.createElement('div');
    const title = document.createElement('span'); title.className = 'test-name'; title.textContent = name;
    const description = document.createElement('span'); description.className = 'test-detail'; description.textContent = detail;
    const time = document.createElement('span'); time.className = 'test-time'; time.textContent = '\u2014';
    copy.append(title, description); row.append(badge, copy, time);
    return { row, badge, description, time };
  }
  function setRow(result, state, text, detail = null) {
    result.badge.className = `test-badge ${state}`;
    result.badge.textContent = text;
    if (detail !== null) result.description.textContent = detail;
  }

  const smokeChecks = [
    {
      name: 'The page introduces Shreyas',
      detail: 'Document title includes the portfolio owner\u2019s name.',
      check: () => ({ passed: document.title.includes('Shreyas K M'), detail: document.title })
    },
    {
      name: 'Mobile viewport is configured',
      detail: 'Viewport meta uses the device width.',
      check: () => {
        const viewport = $('meta[name="viewport"]');
        return { passed: !!viewport && /width\s*=\s*device-width/i.test(viewport.content), detail: viewport ? viewport.content : 'Viewport meta is missing.' };
      }
    },
    {
      name: 'There is one main heading',
      detail: 'One visible document-level h1.',
      check: () => {
        const count = $$('h1').length;
        return { passed: count === 1, detail: `${count} h1 element${count === 1 ? '' : 's'} found.` };
      }
    },
    {
      name: 'Internal links have destinations',
      detail: 'Hash links point to elements on this page.',
      check: () => {
        const anchors = $$('a[href^="#"]').filter(link => link.getAttribute('href').length > 1);
        const missing = anchors.filter(link => {
          try { return !document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))); }
          catch (_) { return true; }
        });
        return { passed: anchors.length > 0 && missing.length === 0, detail: missing.length ? `${missing.length} missing destination(s).` : `${anchors.length} internal links have matching targets.` };
      }
    },
    {
      name: 'Navigation has an accessible name',
      detail: 'The main navigation has a non-empty aria-label.',
      check: () => ({ passed: !!navigation.getAttribute('aria-label')?.trim(), detail: `Navigation label: ${navigation.getAttribute('aria-label') || '(missing)'}.` })
    },
    {
      name: 'The layout fits this viewport',
      detail: 'No document-level horizontal overflow right now.',
      check: () => {
        const width = root.clientWidth;
        const overflow = Math.max(root.scrollWidth, document.body.scrollWidth) - width;
        return { passed: overflow <= 1, detail: `${width}px viewport; ${Math.max(0, overflow)}px horizontal overflow.` };
      }
    }
  ];
  let latestReport = null;
  function renderSmoke() {
    content.innerHTML = `
      <p class="demo-description">These are real checks against this page in your browser. No recorded animation, external server, or invented performance numbers.</p>
      <div class="demo-toolbar"><button type="button" class="button button-primary" id="run-smoke">Run six checks <span aria-hidden="true">\u2197</span></button><span class="demo-run-state" id="smoke-summary" role="status" aria-live="polite">Ready to run.</span></div>
      <div class="progress-track" aria-hidden="true"><div class="progress-fill" id="smoke-progress"></div></div>
      <ol class="test-results" id="smoke-results" aria-label="Browser check results"></ol>
      <div class="demo-toolbar"><button type="button" class="small-button" id="download-report" disabled>Download report (.json)</button></div>
      <p class="demo-footnote"><strong>Scope:</strong> six small DOM checks, not a complete accessibility, usability, security, or cross-browser audit. Times measure only each local assertion.</p>`;
    $('#run-smoke').addEventListener('click', runSmoke);
    $('#download-report').addEventListener('click', () => {
      if (latestReport) downloadText('portfolio-smoke-report.json', JSON.stringify(latestReport, null, 2), 'application/json;charset=utf-8');
    });
  }
  async function runSmoke() {
    if (currentDemo !== 'smoke') return;
    const token = ++runToken;
    const runButton = $('#run-smoke');
    const reportButton = $('#download-report');
    const summary = $('#smoke-summary');
    const list = $('#smoke-results');
    const progress = $('#smoke-progress');
    list.replaceChildren();
    progress.style.width = '0%';
    runButton.disabled = true;
    reportButton.disabled = true;
    summary.textContent = 'Checking this page...';
    latestReport = null;
    const rows = smokeChecks.map(test => {
      const row = newResultRow(test.name, test.detail); list.appendChild(row.row); return row;
    });
    const results = [];
    for (let i = 0; i < smokeChecks.length; i++) {
      if (token !== runToken || !dialog.open) return;
      setRow(rows[i], 'running', 'RUN');
      await wait(root.dataset.motion === 'off' ? 60 : 160);
      if (token !== runToken || !dialog.open) return;
      const start = performance.now();
      let result;
      try { result = smokeChecks[i].check(); }
      catch (error) { result = { passed: false, detail: `Assertion error: ${error.message}` }; }
      const elapsed = performance.now() - start;
      setRow(rows[i], result.passed ? 'passed' : 'failed', result.passed ? 'PASS' : 'FAIL', result.detail);
      rows[i].time.textContent = elapsed < 0.1 ? '<0.1ms' : `${elapsed.toFixed(1)}ms`;
      results.push({ name: smokeChecks[i].name, passed: result.passed, detail: result.detail, assertionDurationMs: Number(elapsed.toFixed(3)) });
      progress.style.width = `${(i + 1) / smokeChecks.length * 100}%`;
    }
    const passed = results.filter(result => result.passed).length;
    summary.textContent = `${passed} / ${results.length} checks passed.`;
    summary.style.color = passed === results.length ? 'var(--success)' : 'var(--danger)';
    $('#core-text').textContent = passed === results.length ? 'OK' : '!';
    $('#core-status').textContent = `${passed} / ${results.length} LOCAL CHECKS PASSED`;
    runButton.disabled = false;
    runButton.textContent = 'Run again \u2197';
    reportButton.disabled = false;
    latestReport = { title: document.title, generatedAt: new Date().toISOString(), scope: 'Six local DOM assertions, not a comprehensive audit.', viewport: { width: root.clientWidth, height: root.clientHeight }, passed, total: results.length, results };
  }

  const validSample = { id: 42, name: 'Demo User', email: 'demo@example.com', active: true };
  const invalidSample = { id: 'forty-two', name: '', email: 'not-an-email', active: 'yes' };
  function renderContract() {
    content.innerHTML = `
      <p class="demo-description">Edit this sample response and validate its contract. Required fields: a positive integer <code>id</code>, non-empty <code>name</code>, basic email-shaped <code>email</code>, and boolean <code>active</code>. Extra fields are allowed.</p>
      <label class="editor-label" for="json-input">RESPONSE BODY <span>JSON / CLIENT-SIDE ONLY</span></label>
      <textarea class="json-input" id="json-input" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="json-help"></textarea>
      <div class="demo-toolbar"><button type="button" class="button button-primary" id="validate-json">Validate response <span aria-hidden="true">\u2197</span></button><div class="sample-buttons"><button type="button" class="small-button" id="load-valid">Load valid</button><button type="button" class="small-button" id="load-invalid">Load invalid</button></div></div>
      <div class="contract-summary" id="contract-summary" role="status" aria-live="polite">Make a change, then put it to the test.</div>
      <div class="contract-results" id="contract-results" aria-label="Contract validation results"></div>
      <p class="demo-footnote" id="json-help">Ctrl / Command + Enter validates. Nothing is sent anywhere. The email check tests basic formatting only, not deliverability or full standards compliance. This is not a network API test.</p>`;
    const input = $('#json-input');
    input.value = JSON.stringify(validSample, null, 2);
    $('#validate-json').addEventListener('click', validateContract);
    $('#load-valid').addEventListener('click', () => { input.value = JSON.stringify(validSample, null, 2); validateContract(); });
    $('#load-invalid').addEventListener('click', () => { input.value = JSON.stringify(invalidSample, null, 2); validateContract(); });
    input.addEventListener('input', () => {
      $('#contract-summary').className = 'contract-summary';
      $('#contract-summary').textContent = 'Response edited. Validate to update the results.';
      $('#contract-results').replaceChildren();
    });
    input.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); validateContract(); }
    });
  }
  function contractResult(passed, message) {
    const row = document.createElement('div'); row.className = 'contract-rule';
    const badge = document.createElement('span'); badge.className = passed ? 'passed' : 'failed'; badge.textContent = passed ? 'PASS' : 'FAIL';
    const detail = document.createElement('span'); detail.className = 'detail'; detail.textContent = message;
    row.append(badge, detail); $('#contract-results').appendChild(row);
  }
  function validateContract() {
    const summary = $('#contract-summary');
    $('#contract-results').replaceChildren();
    let data;
    try { data = JSON.parse($('#json-input').value); }
    catch (error) {
      summary.className = 'contract-summary error'; summary.textContent = 'Invalid JSON. The response could not be parsed.';
      contractResult(false, error.message); return;
    }
    const object = data !== null && typeof data === 'object' && !Array.isArray(data);
    if (!object) {
      summary.className = 'contract-summary error'; summary.textContent = 'The response must be a JSON object.';
      contractResult(false, 'Root: expected an object, not an array, null, or primitive.'); return;
    }
    const rules = [
      { pass: Number.isInteger(data.id) && data.id > 0, field: 'id', expected: 'a positive integer' },
      { pass: typeof data.name === 'string' && data.name.trim().length > 0, field: 'name', expected: 'a non-empty string' },
      { pass: typeof data.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email), field: 'email', expected: 'a basic email-shaped string' },
      { pass: typeof data.active === 'boolean', field: 'active', expected: 'a boolean (true or false)' }
    ];
    let passes = 0;
    rules.forEach(rule => {
      if (rule.pass) passes++;
      const missing = !Object.prototype.hasOwnProperty.call(data, rule.field);
      contractResult(rule.pass, `${rule.field}: ${rule.pass ? `matches ${rule.expected}.` : missing ? `missing required field; expected ${rule.expected}.` : `expected ${rule.expected}; received ${JSON.stringify(data[rule.field])}.`}`);
    });
    summary.className = `contract-summary ${passes === rules.length ? 'success' : 'error'}`;
    summary.textContent = `${passes} / ${rules.length} rules passed. ${passes === rules.length ? 'The contract matches.' : 'The response breaks the contract.'}`;
  }

  function renderPipeline() {
    content.innerHTML = `
      <p class="demo-description">Walk through a simplified delivery pipeline. Introduce a failing test to see how a quality gate blocks release while the report still runs.</p>
      <div class="demo-toolbar"><button type="button" class="button button-primary" id="run-pipeline">Run simulation <span aria-hidden="true">\u2197</span></button><label class="fail-switch"><input type="checkbox" id="simulate-failure"> Introduce a failing test</label></div>
      <div class="progress-track" aria-hidden="true"><div class="progress-fill" id="pipeline-progress"></div></div>
      <ol class="test-results" id="pipeline-results" aria-label="Simulated pipeline stages"></ol>
      <div class="demo-run-state" id="pipeline-summary" role="status" aria-live="polite" style="margin-top:18px">Ready. No actual build or deployment will run.</div>
      <pre class="pipeline-log" id="pipeline-log" aria-label="Simulation log">[simulation] Waiting for a run.</pre>
      <p class="demo-footnote"><strong>Simulation only.</strong> Stages use illustrative delays and sample outcomes. No repository, build server, external API, or deployment service is contacted. Changing the checkbox applies to your next run.</p>`;
    const stages = [
      ['Checkout', 'Get the example source revision.'],
      ['Build', 'Prepare the example application.'],
      ['Test', 'Evaluate a sample regression check.'],
      ['Report', 'Keep the results, even when a check fails.'],
      ['Release', 'Proceed only when the test gate is green.']
    ];
    const rows = stages.map(stage => { const row = newResultRow(...stage); $('#pipeline-results').appendChild(row.row); return row; });
    $('#run-pipeline').addEventListener('click', async () => {
      const token = ++runToken;
      const button = $('#run-pipeline');
      const failure = $('#simulate-failure');
      const shouldFail = failure.checked;
      const progress = $('#pipeline-progress');
      const summary = $('#pipeline-summary');
      const log = $('#pipeline-log');
      button.disabled = true; failure.disabled = true;
      progress.style.width = '0%'; progress.style.background = 'var(--accent)';
      summary.style.color = 'var(--muted)'; summary.textContent = 'Simulation running...';
      log.textContent = '[simulation] Starting the example pipeline.';
      rows.forEach((row, index) => { setRow(row, '', 'WAIT', stages[index][1]); row.time.textContent = '\u2014'; });
      for (let i = 0; i < rows.length; i++) {
        if (token !== runToken || !dialog.open) return;
        setRow(rows[i], 'running', 'RUN');
        await wait(root.dataset.motion === 'off' ? 180 : 430);
        if (token !== runToken || !dialog.open) return;
        if (i === 2 && shouldFail) {
          setRow(rows[i], 'failed', 'FAIL', 'Sample regression failed. The release gate is closed.');
          log.textContent += '\n[test] Sample assertion failed. Release blocked.';
        } else if (i === 4 && shouldFail) {
          setRow(rows[i], 'skipped', 'SKIP', 'Blocked by the failed test. Nothing was deployed.');
          log.textContent += '\n[release] Skipped: quality gate did not pass.';
        } else {
          setRow(rows[i], 'passed', 'PASS', i === 3 && shouldFail ? 'Failure details recorded in the sample report.' : stages[i][1]);
          log.textContent += `\n[${stages[i][0].toLowerCase()}] ${i === 3 && shouldFail ? 'Failure report preserved.' : 'Simulated stage passed.'}`;
        }
        rows[i].time.textContent = 'DEMO';
        progress.style.width = `${(i + 1) / rows.length * 100}%`;
        log.scrollTop = log.scrollHeight;
      }
      summary.textContent = shouldFail ? '1 failed / 1 skipped. The release was blocked.' : '5 / 5 simulated stages passed.';
      summary.style.color = shouldFail ? 'var(--danger)' : 'var(--success)';
      if (shouldFail) progress.style.background = 'var(--danger)';
      button.disabled = false; failure.disabled = false;
      button.textContent = 'Run again \u2197';
    });
  }

  function renderResume() {
    const resume = window.PORTFOLIO_RESUME;
    if (!resume || !Array.isArray(resume.projects)) {
      content.innerHTML = '<p class="demo-description">The resume overview could not load. Use the original Word document instead.</p><div class="demo-toolbar"><a class="button button-primary" data-resume-download>Download resume (.docx)</a></div>';
      configureResumeLinks(content);
      return;
    }
    content.innerHTML = `
      <div class="demo-toolbar resume-toolbar"><a class="button button-primary" data-resume-download>Download original (.docx) <span aria-hidden="true">\u2193</span></a><button type="button" class="small-button" id="print-resume">Print overview</button></div>
      <div class="resume-sheet"><div class="resume-notice">The professional content below comes from the submitted r\u00e9sum\u00e9. The download is the original, unmodified Word document.</div><h3>Shreyas K M</h3><p class="resume-role">Test Engineer \u00b7 Manual &amp; Automation Testing</p><div id="resume-details"></div></div>`;
    const details = $('#resume-details');
    const make = (tag, text, className) => {
      const node = document.createElement(tag);
      if (text !== undefined) node.textContent = text;
      if (className) node.className = className;
      return node;
    };
    function section(title) {
      const element = make('section', undefined, 'resume-section');
      element.appendChild(make('h4', title));
      details.appendChild(element);
      return element;
    }
    const skillsSection = section('Technical Skills');
    resume.skills.forEach(skill => {
      const row = make('p', undefined, 'resume-skills-row');
      row.append(make('strong', skill.category), make('span', skill.description));
      skillsSection.appendChild(row);
    });
    section('Professional Summary').appendChild(make('p', resume.summary));
    const projectsSection = section('Project Experience');
    resume.projects.forEach(project => {
      projectsSection.append(make('h5', project.name), make('p', project.duration, 'resume-project-period'), make('p', project.description));
      const list = make('ul');
      project.responsibilities.forEach(item => list.appendChild(make('li', item)));
      projectsSection.appendChild(list);
    });
    configureResumeLinks(content);
    $('#print-resume').addEventListener('click', () => {
      document.body.classList.add('print-resume');
      window.print();
    });
  }

  function renderCommands() {
    content.innerHTML = `<input class="command-search" id="command-search" type="search" placeholder="Search sections or demos..." aria-label="Search sections and demos" autocomplete="off"><div class="command-list" id="command-list" aria-label="Quick navigation results"></div><p class="demo-footnote">Type to filter. Press Enter to choose the first result, Tab to move through results, or Escape to close.</p>`;
    const commands = [
      { name: 'Back to the beginning', meta: 'HOME', target: 'home' },
      { name: 'Meet Shreyas', meta: 'ABOUT', target: 'about' },
      { name: 'Explore project experience', meta: 'PROJECTS', target: 'experience' },
      { name: 'Browse technical skills', meta: 'TOOLKIT', target: 'skills' },
      { name: 'Explore the interactive lab', meta: 'DEMOS', target: 'lab' },
      { name: 'The testing approach', meta: 'APPROACH', target: 'approach' },
      { name: 'Start a conversation', meta: 'CONTACT', target: 'contact' },
      { name: 'Run browser smoke checks', meta: 'LIVE CHECKS', demo: 'smoke' },
      { name: 'Validate a JSON response', meta: 'VALIDATOR', demo: 'contract' },
      { name: 'Walk the example pipeline', meta: 'SIMULATION', demo: 'pipeline' },
      { name: 'Read the resume and download the original', meta: 'RESUME', demo: 'resume' }
    ];
    const search = $('#command-search');
    const list = $('#command-list');
    function renderMatches() {
      const query = search.value.toLowerCase().trim();
      const matches = commands.filter(command => `${command.name} ${command.meta}`.toLowerCase().includes(query));
      list.replaceChildren();
      matches.forEach(command => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'command-item';
        const name = document.createElement('span'); name.textContent = command.name;
        const meta = document.createElement('span'); meta.textContent = command.meta;
        button.append(name, meta);
        button.addEventListener('click', () => {
          if (command.demo) openDemo(command.demo);
          else { dialog.close(); window.location.hash = command.target; }
        });
        list.appendChild(button);
      });
      if (!matches.length) { const empty = document.createElement('p'); empty.className = 'command-empty'; empty.textContent = 'No matches. Try "lab", "JSON", or "about".'; list.appendChild(empty); }
    }
    search.addEventListener('input', renderMatches);
    search.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); $('.command-item', list)?.click(); }
      if (event.key === 'ArrowDown') { event.preventDefault(); $('.command-item', list)?.focus(); }
    });
    renderMatches();
  }
})();
