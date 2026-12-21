(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const isChinese = () => root.lang === 'zh-CN';
  const t = (en, zh) => isChinese() ? zh : en;

  // Portable pages use the same PDF and citation as the multi-file site.
  all('a[href^="DESA.pdf"]').forEach(a => {
    if (window.desaPdf) a.href = window.desaPdf + a.hash;
  });
  const bibLink = $('a[href="DESA.bib"]');
  if (window.desaBib) bibLink.href = window.desaBib;
  // On disk a browser can ignore the download attribute on sibling files.
  // An unpacked site's PDF is already saved locally alongside index.html.
  if (location.protocol === 'file:' && !window.desaPdf) {
    const localPaper = $('a[download="DESA.pdf"]');
    localPaper.removeAttribute('download');
    localPaper.target = '_blank';
    localPaper.rel = 'noopener';
    localPaper.querySelector('use').setAttribute('href','#i-external');
    localPaper.querySelector('span').textContent = 'Open PDF';
    localPaper.querySelector('span').dataset.zh = '打开论文 PDF';
    bibLink.href = URL.createObjectURL(new Blob([$('#bib-entry').textContent], {type:'application/x-bibtex'}));
  }

  const menu = $('#menu');
  const nav = $('#sections');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  const navLinks = all('#sections a');
  const sections = navLinks.map(link => $(link.hash));
  function currentIndex() {
    if (window.scrollY + window.innerHeight >= root.scrollHeight - 3) return sections.length - 1;
    const boundary = $('.masthead').offsetHeight + Math.min(120, innerHeight * .15);
    let i = 0;
    sections.forEach((s, j) => { if (s.getBoundingClientRect().top <= boundary) i = j; });
    return i;
  }
  let activeIndex = -1;
  function showActive() {
    const index = currentIndex();
    if (activeIndex === index) return;
    activeIndex = index;
    navLinks.forEach((a, i) => {
      if (index === i) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',showActive,{passive:true});
  window.addEventListener('resize',showActive,{passive:true});
  new ResizeObserver(showActive).observe(document.body);
  all('[data-pool-jump]').forEach(a => a.addEventListener('click', () =>
    comparisonTable.selectPool(a.dataset.poolJump)));

  const dialog = $('#abstract-modal');
  $('#read-abstract').addEventListener('click', () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  $('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  // These energies are a single illustrative tensor. The measured differences
  // in Figure 4 are separate, fixed experimental observations.
  const domains = [
    ['Tabular', '表格推理', '#3885ed'],
    ['Math', '数学', '#7756df'],
    ['Tool use', '工具调用', '#16a6bb'],
    ['Embodied', '具身控制', '#eb798c'],
    ['Medical', '医学', '#e89747']
  ];
  const energies = [6,25,5,40,24];
  const beta = $('#equalization'), floor = $('#floor');
  const presets = { tsv: [0,0], uniform: [1,0], desa: [1.5,.88] };
  const fraction = v => (v * 100).toFixed(1) + '%';
  function createAllocation() {
    $('#allocation-rows').innerHTML = domains.map(([en,zh,color],i) =>
      '<div class="alloc-row" style="--color:' + color + '">' +
      '<span>' + t(en,zh) + '</span><span class="original">' + energies[i] + '%</span>' +
      '<span class="meter" aria-hidden="true"><i></i><b style="left:' +
      (energies[i]*2) + '%"></b></span><strong></strong></div>').join('');
    updateAllocation();
  }
  function updateAllocation() {
    const b = Number(beta.value), f = Number(floor.value);
    const {target,bound} = allocateEnergy(energies,b,[0,0,0,f,0]);
    $('#beta-value').textContent = b.toFixed(2);
    $('#floor-value').textContent = f.toFixed(2);
    [beta,floor].forEach(el => el.style.setProperty('--progress', el.value/el.max*100+'%'));
    all('#allocation-rows .alloc-row').forEach((row,i) => {
      // Both the fixed marker and the bar use the same 0–50% display range.
      row.querySelector('.meter i').style.width = target[i]*200 + '%';
      row.querySelector('strong').textContent = fraction(target[i]);
    });
    all('[data-preset]').forEach(item => {
      const [pb,pf] = presets[item.dataset.preset];
      item.setAttribute('aria-pressed', b === pb && f === pf);
    });
    let msg;
    const minimum = fraction(f * energies[3] / 100);
    if (bound[3]) {
      msg = t('The floor reserves ' + minimum + ' for embodied control (' + (f*100).toFixed(0) +
        '% of its original 40%). Other experts split the rest.',
        '具身控制保留原有 40% 份额的 ' + (f*100).toFixed(0) + '%，即总能量的 ' + minimum + '。其他专家按比例分配余量。');
    } else if (b === 0) {
      msg = t('Each expert keeps its original TSV share. The split reflects the energy retained after truncation.',
        '每位专家都保留原有的 TSV 份额。此时份额由截断后保留的能量决定。');
    } else if (b === 1) {
      msg = t('Every expert receives 20% of the energy. No share needs to be raised to its floor.',
        '每位专家均分到 20% 的能量。此时所有专家的份额都满足下限约束。');
    } else if (f > 0) {
      msg = t('Embodied control receives ' + fraction(target[3]) + ', already at or above its ' +
        minimum + ' minimum. The floor leaves this split unchanged.',
        '具身控制分得 ' + fraction(target[3]) + '，已经达到或超过 ' + minimum + ' 的下限。下限不改变本次分配。');
    } else {
      msg = b > 1
        ? t('Above β = 1, experts with less retained energy receive a larger share. No floor is applied.',
          '当 β 大于 1 时，保留能量越少的专家获得的份额越大。当前未启用保留下限。')
        : t('Between β = 0 and β = 1, the experts move toward equal shares. No floor is applied.',
          '当 β 介于 0 和 1 之间时，各专家的份额趋于均衡。当前未启用保留下限。');
    }
    $('#allocation-note').textContent = msg;
  }
  [beta,floor].forEach(el => el.addEventListener('input',updateAllocation));
  all('[data-preset]').forEach(item => item.addEventListener('click', () => {
    [beta.value,floor.value] = presets[item.dataset.preset];
    updateAllocation();
  }));

  function drawShifts() {
    const measured = [[14.8,70.9,76.5],[-15.6,49.5,48.3],[19.5,55.5,58.4],[-4.5,90.3,94.0],[-14.2,66.5,65.6]];
    $('#shift-rows').innerHTML = measured.map(([change,from,to],i) => {
      const value = (change>0?'+':'−') + Math.abs(change).toFixed(1);
      return '<div class="shift-row ' + (change > 0 ? 'plus' : 'minus') + '">' +
        '<span>' + t(...domains[i]) + '</span>' +
        '<span class="diverging"><i style="width:' + Math.abs(change)*2.4 + '%"></i></span>' +
        '<strong>' + value + '</strong>' +
        '<span class="acc-pair">' + from.toFixed(1) + '<i>→</i><b>' + to.toFixed(1) + '</b></span></div>';
    }).join('');
  }

  const copyBtn = $('#copy-bib');
  let copyTimer;
  function resetCopy() {
    copyBtn.querySelector('span').textContent = t('Copy','复制');
    copyBtn.querySelector('use').setAttribute('href','#i-copy');
  }
  copyBtn.addEventListener('click', async () => {
    const bib = $('#bib-entry');
    let copied = false;
    try {
      await navigator.clipboard.writeText(bib.textContent);
      copied = true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(bib);
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) selection.removeAllRanges();
    }
    copyBtn.querySelector('span').textContent = copied ? t('Copied','已复制') : t('Selected · Copy manually','已选中，请手动复制');
    if (copied) copyBtn.querySelector('use').setAttribute('href','#i-check');
    clearTimeout(copyTimer);
    copyTimer = setTimeout(resetCopy,2400);
  });

  const strings = all('[data-zh]').map(el => [el, el.textContent, el.dataset.zh]);
  const attributes = ['aria-label','alt'].flatMap(attr => {
    const name = attr==='alt' ? 'data-alt-zh' : 'data-aria-zh';
    return all('[' + name + ']').map(el => [el,attr,el.getAttribute(attr),el.getAttribute(name)]);
  });
  const langButton = $('#language');
  function setLanguage(zh) {
    const section = sections[currentIndex()];
    const before = section.getBoundingClientRect().top;
    const atEnd = window.scrollY + innerHeight >= root.scrollHeight - 3;
    root.lang = zh ? 'zh-CN' : 'en';
    strings.forEach(([el,english,chinese]) => { el.textContent = t(english,chinese); });
    attributes.forEach(([el,attr,english,chinese]) => el.setAttribute(attr,t(english,chinese)));
    langButton.setAttribute('aria-label',t('切换至中文','Switch to English'));
    langButton.querySelector('span').textContent = t('中文','English');
    langButton.querySelector('span').lang = t('zh-CN','en');
    comparisonTable.render();
    resetCopy();
    createAllocation();
    drawShifts();
    if (atEnd) window.scrollTo({top:root.scrollHeight, behavior:'instant'});
    else window.scrollBy({top:section.getBoundingClientRect().top - before, behavior:'instant'});
    showActive();
  }
  langButton.addEventListener('click',() => {
    setLanguage(!isChinese());
    try { localStorage.setItem('desa-page-language',root.lang); } catch {}
  });
  let chinese = false;
  try { chinese = localStorage.getItem('desa-page-language') === 'zh-CN'; } catch {}
  const param = new URLSearchParams(location.search).get('lang');
  if (param) chinese = /^zh($|-)/i.test(param);
  if (chinese) setLanguage(true);
  else {createAllocation();drawShifts();showActive();}
})();
