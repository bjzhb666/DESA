const comparisonTable = (() => {
  const find = selector => document.querySelector(selector);
  const pools = document.querySelectorAll('#results [data-pool]');
  const metrics = document.querySelectorAll('#results [data-metric]');
  const expand = find('#expand-table');
  const domains = {
    lang: [
      ['Table', '表格', 'Tabular reasoning', '表格推理', 'WTQ, HiTab, TabMWP, TabMCQ, FeTaQA, TabFact, PubHealthTab'],
      ['Math', '数学', 'Mathematics', '数学', 'AIME, AMC, MATH-500, OlympiadBench'],
      ['Tool', '工具', 'Tool use', '工具调用', 'BFCL v3'],
      ['Embodied', '具身', 'Embodied control', '具身控制', 'ALFWorld'],
      ['Medical', '医学', 'Medical', '医学', 'MMLU-Pro-Health, MedMCQA, MedQA, PubMedQA']
    ],
    vl: [
      ['Spatial', '空间', 'Spatial reasoning', '空间推理', 'Maze, SPAR-Bench, MMSI-Bench'],
      ['Video', '视频', 'Video object localization', '视频目标定位', 'STVG, GOT-10k'],
      ['Temporal', '时序', 'Temporal grounding', '时序定位', 'ActivityNet, Charades, ANet-RTL'],
      ['Math', '数学', 'Multimodal mathematics', '多模态数学', 'Geometry3K']
    ]
  };
  let pool = 'lang', metric = 'recovery', expanded = false;
  const chosen = {lang: 0, vl: 0};
  const mean = row => row[metric].at(-1);
  const format = n => n.toFixed(2);

  function render() {
    const zh = document.documentElement.lang === 'zh-CN';
    const t = (en, cn) => zh ? cn : en;
    const vl = pool === 'vl';
    const columns = domains[pool];
    const rows = RESULTS[pool];
    const label = metric === 'recovery' ? t('Recovery', '恢复率') : t('Accuracy', '准确率');
    const [base, oracle, ...candidates] = rows;
    candidates.sort((a, b) => mean(b) - mean(a));
    const desa = candidates.find(r => r.name === 'DESA');
    const best = candidates.find(r => r.name !== 'DESA' && r.name !== 'Joint GRPO');
    const selected = new Set(['DESA', best.name, 'TSV', 'TIES', 'TA', 'Joint GRPO']);
    const methods = expanded ? candidates : candidates.filter(r => selected.has(r.name));
    const refs = expanded ? [base, oracle] : [];
    const max = Math.max(...methods.map(mean), ...refs.map(mean));

    pools.forEach(b => b.setAttribute('aria-pressed', b.dataset.pool === pool));
    metrics.forEach(b => b.setAttribute('aria-pressed', b.dataset.metric === metric));
    expand.setAttribute('aria-expanded', expanded);
    expand.querySelector('span').textContent = expanded ? t('Show fewer rows', '仅看主要方法')
      : t(`Show all ${rows.length} rows`, `查看全部 ${rows.length} 行`);
    const count = columns.reduce((n, d) => n + d[4].split(', ').length, 0);
    const model = vl ? 'OneThinker-SFT' : 'Qwen2.5-7B-Instruct';
    const info = t(`${columns.length} experts · ${count} benchmarks`, `${columns.length} 个专家 · ${count} 个基准`);
    find('#pool-info').textContent = `${model} · ${info} · ${label} (%)`;
    find('#benchmarks caption').textContent = find('#pool-info').textContent;
    find('#table-source').href = `${window.desaPdf || 'DESA.pdf'}#page=${vl ? 9 : 8}`;
    find('#table-source span').textContent = t('Table ', '表 ') + (vl ? 3 : 2);
    find('#bench-list').innerHTML = columns.map(([, , en, cn, list]) =>
      `<dt>${t(en, cn)}</dt><dd>${zh ? list.replaceAll(', ', '、') : list}</dd>`).join('');
    find('#benchmarks thead').innerHTML = `<tr><th scope="col">${t('Method', '方法')}</th>
      <th scope="col">${t('Mean', '均值')}</th>` + columns.map(([short, cn, full, title]) =>
      `<th scope="col" title="${t(full, title)}">${t(short, cn)}</th>`).join('') + '</tr>';

    function rowHTML(row) {
      const width = Math.max(0, mean(row)) / max * 100;
      const cells = row[metric].slice(0, -1).map(v => `<td>${format(v)}</td>`).join('');
      return `<tr${row === desa ? ' class="ours"' : ''}><th scope="row">${row.name}</th>
        <td class="mean"><span class="mean-value">${format(mean(row))}</span><span class="mini-bar" aria-hidden="true"><i style="width:${width.toFixed(3)}%"></i></span></td>${cells}</tr>`;
    }
    find('#methods').innerHTML = methods.map(rowHTML).join('');
    find('#references').innerHTML = refs.map(rowHTML).join('');
    // A narrow table has room for the mean and one selectable domain.
    const select = document.createElement('select');
    select.className = 'domain-choice';
    select.setAttribute('aria-label', t('Choose domain', '选择领域'));
    columns.forEach(([short, cn], i) =>
      select.add(new Option(t(short, cn), String(i), false, i === chosen[pool])));
    function chooseColumn() {
      chosen[pool] = select.selectedIndex;
      const index = chosen[pool] + 2;
      const rows = find('#benchmarks').rows;
      for (const row of rows) for (const cell of row.cells) {
        cell.classList.toggle('active-domain', cell.cellIndex === index);
      }
      rows[0].cells[index].append(select);
    }
    select.addEventListener('change', () => {
      chooseColumn();
      select.focus({preventScroll: true});
    });
    chooseColumn();
    const score = format(mean(desa));
    const delta = format(mean(desa) - mean(best));
    const baseline = `${best.name} (${format(mean(best))}%)`;
    find('#result-note').innerHTML = t(
      `DESA reaches <strong>${score}%</strong> mean ${label.toLowerCase()}, <strong>${delta} percentage points</strong> above ${baseline}.`,
      `DESA 的平均${label}为 <strong>${score}%</strong>，比 ${baseline} 高 <strong>${delta} 个百分点</strong>。`
    );
  }

  function selectPool(next, nextMetric = 'recovery') {
    pool = next;
    metric = nextMetric;
    expanded = false;
    find('#table-scroll').scrollLeft = 0;
    render();
  }

  function downloadCSV() {
    const labels = [...domains[pool].map(d => d[2]), 'Mean'];
    const header = ['Method', ...['Accuracy', 'Recovery'].flatMap(m => labels.map(d => `${m} - ${d} (%)`))];
    const rows = RESULTS[pool].map(r => [r.name, ...r.accuracy.map(format), ...r.recovery.map(format)]);
    const csv = [header, ...rows].map(row => row.join(',')).join('\r\n') + '\r\n';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    link.download = `DESA-${pool === 'vl' ? 'vision-language' : 'language'}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  pools.forEach(b => b.addEventListener('click', () => {
    pool = b.dataset.pool;
    find('#table-scroll').scrollLeft = 0;
    render();
  }));
  metrics.forEach(b => b.addEventListener('click', () => {
    metric = b.dataset.metric;
    render();
  }));
  expand.addEventListener('click', () => {
    expanded = !expanded;
    render();
    if (!expanded && find('#table-scroll').getBoundingClientRect().top < 0) {
      find('#results').scrollIntoView({block: 'start'});
    }
  });
  find('#csv').addEventListener('click', downloadCSV);
  render();
  return {render, selectPool};
})();
