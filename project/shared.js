// ═════ Shared interactions for all Tabula pages ═════

// Practice switcher dropdown
document.querySelectorAll('.switcher').forEach(sw => {
  const trig = sw.querySelector('.switcher-trigger');
  if (!trig) return;
  trig.addEventListener('click', (e) => {
    e.stopPropagation();
    sw.classList.toggle('on');
  });
});
document.addEventListener('click', () => {
  document.querySelectorAll('.switcher.on').forEach(s => s.classList.remove('on'));
});

// Workflow stepper (auto-advance)
(function(){
  const steps   = document.querySelectorAll('.wf-step');
  const panels  = document.querySelectorAll('#wfPanel .panel');
  const bar     = document.getElementById('wfBar');
  const idxEl   = document.getElementById('wfIdx');
  if (!steps.length || !panels.length) return;

  let cur = 0, wfTimer = null;

  function setStep(i){
    cur = i;
    steps.forEach((s, k) => {
      s.classList.toggle('on',   k === i);
      s.classList.toggle('done', k <  i);
    });
    panels.forEach((p, k) => p.classList.toggle('on', k === i));
    if (bar)    bar.style.transform = `scaleX(${(i + 1) / steps.length})`;
    if (idxEl)  idxEl.textContent = String(i + 1).padStart(2, '0');
  }
  steps.forEach((s, k) => s.addEventListener('click', () => { setStep(k); restart(); }));

  function restart(){
    if (wfTimer) clearInterval(wfTimer);
    wfTimer = setInterval(() => setStep((cur + 1) % steps.length), 4200);
  }
  setStep(0); restart();

  document.querySelectorAll('.wf-tab').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.wf-tab').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
    });
  });
})();

// Docket timer + step progression
(function(){
  const dockTime = document.getElementById('docketTimer');
  const dockSteps = [...document.querySelectorAll('#docketSteps .dstep')];
  if (!dockTime || !dockSteps.length) return;

  const seed = parseInt(dockTime.dataset.seed || '767', 10);
  let secs = seed, dockTimer = null;
  window.__dockAnim = true;

  function fmt(s){
    const h = String(Math.floor(s / 3600)).padStart(2,'0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2,'0');
    const ss = String(s % 60).padStart(2,'0');
    return `${h}:${m}:${ss}`;
  }
  function tickDock(){
    secs++;
    dockTime.textContent = fmt(secs);
    if (secs % 45 === 0) {
      const active = dockSteps.findIndex(s => s.dataset.state === 'active');
      if (active >= 0 && active < dockSteps.length - 1) {
        dockSteps[active].dataset.state = 'done';
        dockSteps[active].querySelector('.dstep-state').textContent = '✓ done';
        dockSteps[active + 1].dataset.state = 'active';
        dockSteps[active + 1].querySelector('.dstep-state').textContent = '● running';
      }
    }
  }
  window.startDock = function(){ if (dockTimer) clearInterval(dockTimer); if (window.__dockAnim) dockTimer = setInterval(tickDock, 1000); };
  window.stopDock  = function(){ if (dockTimer) { clearInterval(dockTimer); dockTimer = null; } };
  window.startDock();
})();

// Tweaks panel (accent hue)
(function(){
  const panel = document.getElementById('tweaks');
  if (!panel) return;

  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === '__activate_edit_mode') panel.classList.add('on');
    if (d.type === '__deactivate_edit_mode') panel.classList.remove('on');
  });
  window.parent.postMessage({ type: '__edit_mode_available' }, '*');

  function setSeg(container, value){
    container.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === value));
  }
  function push(edits){
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
  }

  const hueRow = document.getElementById('tw-hue');
  if (hueRow) {
    hueRow.querySelectorAll('.tw-sw').forEach(sw => {
      sw.addEventListener('click', () => {
        const h = sw.dataset.h;
        document.documentElement.style.setProperty('--accent-h', h);
        hueRow.querySelectorAll('.tw-sw').forEach(x => x.classList.toggle('active', x === sw));
        push({ 'accent-h': Number(h) });
      });
    });
  }

  const density = document.getElementById('tw-density');
  if (density) {
    density.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => {
        const v = b.dataset.v;
        document.documentElement.style.setProperty('font-size', v === 'compact' ? '15px' : '16px');
        setSeg(density, v);
      });
    });
  }

  const anim = document.getElementById('tw-anim');
  if (anim) {
    anim.querySelectorAll('button').forEach(b => {
      b.addEventListener('click', () => {
        const v = b.dataset.v;
        window.__dockAnim = v === 'on';
        if (window.__dockAnim) window.startDock && window.startDock();
        else window.stopDock && window.stopDock();
        setSeg(anim, v);
      });
    });
  }
})();
