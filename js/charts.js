const drawAreaChart = (xpData, container) => {
  container.innerHTML = '';
  if (!xpData || !xpData.length) { 
    container.innerHTML = '<span style="color:var(--text-muted)">Нет данных об XP</span>'; 
    return; 
  }

  const grouped = {};
  let totalXP = 0;
  
  xpData.forEach(item => {
    const month = item.createdAt.substring(0, 7);
    totalXP += item.amount;
    grouped[month] = totalXP;
  });
  
  const labels = Object.keys(grouped).sort();
  const values = labels.map(k => grouped[k]);

  const width = 500, height = 250;
  const pL = 50, pR = 20, pT = 20, pB = 30;
  const innerW = width - pL - pR;
  const innerH = height - pT - pB;

  const maxVal = Math.max(...values) * 1.1 || 1000;
  
  const getX = idx => pL + (idx / Math.max(1, labels.length - 1)) * innerW;
  const getY = val => pT + innerH - (val / maxVal) * innerH;

  // Формируем плавную линию (для простоты используем прямые с градиентом, выглядит чисто)
  const points = values.map((v, i) => `${getX(i)},${getY(v)}`).join(' L ');
  const linePath = `M ${points}`;
  const areaPath = `M ${getX(0)},${getY(0)} L ${points} L ${getX(values.length-1)},${getY(0)} Z`;

  let gridHtml = '';
  for (let i = 0; i <= 4; i++) {
    const y = getY(maxVal * (i / 4));
    const label = maxVal * (i / 4);
    const text = label >= 1000000 ? (label/1000000).toFixed(1)+'M' : label >= 1000 ? Math.round(label/1000)+'K' : Math.round(label);
    gridHtml += `<line x1="${pL}" y1="${y}" x2="${width-pR}" y2="${y}" stroke="var(--border-light)" stroke-dasharray="4 4" />`;
    gridHtml += `<text x="${pL-10}" y="${y+4}" fill="var(--text-muted)" font-size="11" text-anchor="end">${text}</text>`;
  }

  let labelsHtml = '';
  const step = Math.ceil(labels.length / 6);
  labels.forEach((lbl, i) => {
    if (i % step === 0 || i === labels.length - 1) {
      labelsHtml += `<text x="${getX(i)}" y="${height - 5}" fill="var(--text-muted)" font-size="11" text-anchor="middle">${lbl}</text>`;
    }
  });

  requestAnimationFrame(() => {
    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" style="width:100%;height:auto;overflow:visible;">
        <defs>
          <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent-1)" stop-opacity="0.4"/>
            <stop offset="100%" stop-color="var(--accent-1)" stop-opacity="0"/>
          </linearGradient>
        </defs>
        ${gridHtml}
        <path d="${areaPath}" fill="url(#areaGlow)" />
        <path d="${linePath}" fill="none" stroke="var(--accent-1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
        ${labelsHtml}
      </svg>
    `;
  });
};

const drawDonutChart = (passCount, failCount, container) => {
  container.innerHTML = '';
  const total = passCount + failCount;
  if (!total) { 
    container.innerHTML = '<span style="color:var(--text-muted)">Нет завершенных проектов</span>'; 
    return; 
  }

  const size = 220;
  const cx = size / 2, cy = size / 2;
  const radius = 80;
  const strokeWidth = 25;
  const circumference = 2 * Math.PI * radius;

  const passPct = passCount / total;
  const passDash = passPct * circumference;
  const failDash = circumference - passDash;

  // Смещение для анимации (сверху)
  const offset = circumference / 4;

  const passP = Math.round(passPct * 100);

  requestAnimationFrame(() => {
    container.innerHTML = `
      <div style="display:flex; align-items:center; gap: 40px; justify-content: center;">
        <div style="position:relative; width:${size}px; height:${size}px;">
          <svg viewBox="0 0 ${size} ${size}" style="transform: rotate(-90deg);">
            <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="rgba(244, 63, 94, 0.2)" stroke-width="${strokeWidth}" />
            <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="var(--success)" stroke-width="${strokeWidth}" 
                    stroke-dasharray="${passDash} ${failDash}" stroke-linecap="round" />
          </svg>
          <div style="position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <span style="font-size:32px; font-weight:700; color:var(--text-main);">${passP}%</span>
            <span style="font-size:12px; color:var(--text-muted);">Успех</span>
          </div>
        </div>
        
        <div style="display:flex; flex-direction:column; gap: 15px;">
          <div style="display:flex; align-items:center; gap: 10px;">
            <div style="width:12px; height:12px; border-radius:50%; background:var(--success);"></div>
            <div>
              <div style="font-size:14px; color:var(--text-main);">Сдано</div>
              <div style="font-size:12px; color:var(--text-muted);">${passCount} проектов</div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap: 10px;">
            <div style="width:12px; height:12px; border-radius:50%; background:rgba(244, 63, 94, 0.5);"></div>
            <div>
              <div style="font-size:14px; color:var(--text-main);">Завалено</div>
              <div style="font-size:12px; color:var(--text-muted);">${failCount} проектов</div>
            </div>
          </div>
        </div>
      </div>
    `;
  });
};

window.renderDashboardCharts = (xpList, tasksList) => {
  let passed = 0, failed = 0;
  tasksList.forEach(t => t.grade >= 1 ? passed++ : failed++);
  
  drawAreaChart(xpList, document.getElementById('xp-chart'));
  drawDonutChart(passed, failed, document.getElementById('pie-chart'));
};