(() => {
  'use strict';

  const topics = [
    { id: 'properties', step: '01', title: '물질을 구별하는 단서' },
    { id: 'density', step: '02', title: '밀도: 빽빽함의 정도' },
    { id: 'solubility', step: '03', title: '용해도: 녹을 수 있는 한계' },
    { id: 'phase-change', step: '04', title: '녹는점과 끓는점' },
    { id: 'separation', step: '05', title: '혼합물 분리 설계' },
    { id: 'quiz', step: 'GOAL', title: '단원 마스터 퀴즈' }
  ];

  const storageKey = 'matterLabProgressV1';
  const teacherKey = 'matterLabTeacherModeV1';
  let currentTopic = null;
  let progress = loadProgress();

  const homeView = document.getElementById('home');
  const learningView = document.getElementById('learningView');
  const lessonPanels = [...document.querySelectorAll('[data-topic-panel]')];
  const currentStep = document.getElementById('currentStep');
  const currentTitle = document.getElementById('currentTitle');
  const lessonNav = document.getElementById('lessonNav');
  const prevTopicButton = document.getElementById('prevTopic');
  const nextTopicButton = document.getElementById('nextTopic');
  const markCompleteTop = document.getElementById('markCompleteTop');
  const toast = document.getElementById('toast');

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return saved && typeof saved === 'object' ? saved : {};
    } catch (_) {
      return {};
    }
  }

  function saveProgress() {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    updateProgressUI();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => { toast.hidden = true; }, 2500);
  }

  function updateProgressUI() {
    const completeCount = topics.filter(topic => progress[topic.id]).length;
    const percent = Math.round((completeCount / topics.length) * 100);
    document.getElementById('headerProgress').textContent = `${percent}%`;
    document.getElementById('popoverProgressBar').style.width = `${percent}%`;
    document.getElementById('progressSummary').textContent = completeCount
      ? `${topics.length}개 중 ${completeCount}개 주제를 완료했어요.`
      : '아직 완료한 주제가 없어요.';

    document.querySelectorAll('[data-status-for]').forEach(chip => {
      const done = Boolean(progress[chip.dataset.statusFor]);
      chip.textContent = done ? '완료 ✓' : (chip.dataset.statusFor === 'quiz' ? '도전 전' : '시작 전');
      chip.classList.toggle('is-complete', done);
    });
    document.querySelectorAll('[data-complete-topic]').forEach(button => {
      const done = Boolean(progress[button.dataset.completeTopic]);
      button.classList.toggle('is-complete', done);
      if (done) button.innerHTML = '학습 완료됨 <span aria-hidden="true">✓</span>';
    });
    if (currentTopic) {
      markCompleteTop.textContent = progress[currentTopic] ? '완료됨 ✓' : '학습 완료 표시';
    }
  }

  function openTopic(id, pushHash = true) {
    const topicIndex = topics.findIndex(topic => topic.id === id);
    if (topicIndex < 0) return;
    currentTopic = id;
    homeView.hidden = true;
    homeView.classList.remove('is-active');
    learningView.hidden = false;
    lessonPanels.forEach(panel => { panel.hidden = panel.dataset.topicPanel !== id; });
    const topic = topics[topicIndex];
    currentStep.textContent = topic.step;
    currentTitle.textContent = topic.title;
    markCompleteTop.textContent = progress[id] ? '완료됨 ✓' : '학습 완료 표시';

    const previous = topics[topicIndex - 1];
    const next = topics[topicIndex + 1];
    prevTopicButton.hidden = !previous;
    nextTopicButton.hidden = !next;
    if (previous) {
      prevTopicButton.dataset.target = previous.id;
      prevTopicButton.querySelector('strong').textContent = previous.title;
    }
    if (next) {
      nextTopicButton.dataset.target = next.id;
      nextTopicButton.querySelector('strong').textContent = next.title;
    }
    lessonNav.hidden = id === 'quiz';
    if (pushHash) history.pushState(null, '', `#${id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'solubility') requestAnimationFrame(updateSolubilityLab);
    if (id === 'phase-change') requestAnimationFrame(updateHeatingLab);
  }

  function showHome(pushHash = true) {
    currentTopic = null;
    learningView.hidden = true;
    lessonPanels.forEach(panel => { panel.hidden = true; });
    homeView.hidden = false;
    homeView.classList.add('is-active');
    if (pushHash) history.pushState(null, '', '#home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-open-topic]').forEach(button => button.addEventListener('click', () => openTopic(button.dataset.openTopic)));
  document.getElementById('backHome').addEventListener('click', () => showHome());
  document.querySelector('.brand').addEventListener('click', event => { event.preventDefault(); showHome(); });
  prevTopicButton.addEventListener('click', () => openTopic(prevTopicButton.dataset.target));
  nextTopicButton.addEventListener('click', () => openTopic(nextTopicButton.dataset.target));

  function completeTopic(id) {
    progress[id] = true;
    saveProgress();
    showToast('학습 완료를 기록했어요!');
  }
  document.querySelectorAll('[data-complete-topic]').forEach(button => button.addEventListener('click', () => completeTopic(button.dataset.completeTopic)));
  markCompleteTop.addEventListener('click', () => { if (currentTopic) completeTopic(currentTopic); });

  window.addEventListener('popstate', () => routeFromHash(false));
  function routeFromHash(pushHash = false) {
    const id = location.hash.replace('#', '');
    if (topics.some(topic => topic.id === id)) openTopic(id, pushHash);
    else showHome(pushHash);
  }

  const progressButton = document.getElementById('progressButton');
  const progressPopover = document.getElementById('progressPopover');
  function closeProgress() {
    progressPopover.hidden = true;
    progressButton.setAttribute('aria-expanded', 'false');
  }
  progressButton.addEventListener('click', event => {
    event.stopPropagation();
    progressPopover.hidden = !progressPopover.hidden;
    progressButton.setAttribute('aria-expanded', String(!progressPopover.hidden));
  });
  document.getElementById('closeProgress').addEventListener('click', closeProgress);
  document.addEventListener('click', event => {
    if (!progressPopover.hidden && !progressPopover.contains(event.target) && event.target !== progressButton) closeProgress();
  });
  document.getElementById('resetProgress').addEventListener('click', () => {
    if (window.confirm('저장된 진도와 퀴즈 완료 기록을 모두 지울까요?')) {
      progress = {};
      saveProgress();
      showToast('진도 기록을 초기화했어요.');
    }
  });

  const teacherToggle = document.getElementById('teacherToggle');
  function setTeacherMode(on) {
    document.body.classList.toggle('teacher-mode', on);
    teacherToggle.setAttribute('aria-pressed', String(on));
    teacherToggle.querySelector('span:last-child').textContent = on ? '교사 모드 ON' : '교사 모드';
    localStorage.setItem(teacherKey, String(on));
  }
  teacherToggle.addEventListener('click', () => setTeacherMode(!document.body.classList.contains('teacher-mode')));
  setTeacherMode(localStorage.getItem(teacherKey) === 'true');

  const teacherDialog = document.getElementById('teacherDialog');
  function openGuide() {
    setTeacherMode(true);
    if (typeof teacherDialog.showModal === 'function') teacherDialog.showModal();
    else teacherDialog.setAttribute('open', '');
  }
  function closeGuide() { teacherDialog.close ? teacherDialog.close() : teacherDialog.removeAttribute('open'); }
  document.getElementById('openTeacherGuide').addEventListener('click', openGuide);
  document.querySelectorAll('[data-open-guide]').forEach(button => button.addEventListener('click', openGuide));
  document.getElementById('closeTeacherGuide').addEventListener('click', closeGuide);
  document.getElementById('closeTeacherGuideBottom').addEventListener('click', closeGuide);
  document.getElementById('printGuide').addEventListener('click', () => window.print());
  teacherDialog.addEventListener('click', event => { if (event.target === teacherDialog) closeGuide(); });

  // Topic 01: classification activity
  let selectedClassification = null;
  document.querySelectorAll('.classify-items button').forEach(button => button.addEventListener('click', () => {
    selectedClassification = { name: button.textContent, kind: button.dataset.kind, reason: button.dataset.reason };
    document.querySelectorAll('.classify-items button').forEach(item => item.classList.toggle('is-selected', item === button));
    document.getElementById('classifyTarget').textContent = selectedClassification.name;
    document.getElementById('classificationChoice').hidden = false;
    const feedback = document.getElementById('classificationFeedback');
    feedback.className = 'lab-feedback';
    feedback.textContent = '순물질 또는 혼합물을 선택하고 근거를 확인하세요.';
  }));
  document.querySelectorAll('[data-classify-answer]').forEach(button => button.addEventListener('click', () => {
    if (!selectedClassification) return;
    const correct = button.dataset.classifyAnswer === selectedClassification.kind;
    const feedback = document.getElementById('classificationFeedback');
    feedback.className = `lab-feedback ${correct ? 'correct' : 'wrong'}`;
    feedback.textContent = `${correct ? '정확해요!' : '다시 생각해 봐요.'} ${selectedClassification.reason}`;
  }));

  // Shared checkpoint behavior
  document.querySelectorAll('.checkpoint').forEach(checkpoint => {
    const buttons = [...checkpoint.querySelectorAll('.answer-row button')];
    const feedback = checkpoint.querySelector('.check-feedback');
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(option => {
        option.disabled = true;
        if (option.dataset.correct === 'true') option.classList.add('is-correct');
      });
      const correct = button.dataset.correct === 'true';
      if (!correct) button.classList.add('is-wrong');
      feedback.textContent = correct ? '정답입니다. 근거까지 말할 수 있다면 완벽해요!' : '정답을 확인하고, 왜 그런지 위의 핵심 개념과 연결해 보세요.';
    }));
  });

  // Topic 02: density lab
  const massRange = document.getElementById('massRange');
  const volumeRange = document.getElementById('volumeRange');
  const liquidSelect = document.getElementById('liquidSelect');
  let densityPrediction = null;
  function densityOutcome() {
    const density = Number(massRange.value) / Number(volumeRange.value);
    const liquidDensity = Number(liquidSelect.value);
    if (Math.abs(density - liquidDensity) < 0.04) return 'neutral';
    return density < liquidDensity ? 'float' : 'sink';
  }
  function updateDensityLab() {
    const density = Number(massRange.value) / Number(volumeRange.value);
    const liquidName = liquidSelect.options[liquidSelect.selectedIndex].text.split(' · ')[0];
    document.getElementById('massOutput').textContent = `${massRange.value} g`;
    document.getElementById('volumeOutput').textContent = `${volumeRange.value} cm³`;
    document.getElementById('densityValue').textContent = density.toFixed(2);
    document.getElementById('beakerLabel').textContent = liquidName;
    const block = document.getElementById('simBlock');
    block.className = 'sim-block';
    block.textContent = '?';
    document.getElementById('densityResult').textContent = '예상 버튼을 누르면 결과를 비교할 수 있어요.';
    densityPrediction = null;
    document.querySelectorAll('[data-density-predict]').forEach(button => button.classList.remove('is-selected'));
  }
  [massRange, volumeRange, liquidSelect].forEach(control => control.addEventListener('input', updateDensityLab));
  document.querySelectorAll('[data-density-predict]').forEach(button => button.addEventListener('click', () => {
    densityPrediction = button.dataset.densityPredict;
    const actual = densityOutcome();
    const labels = { float: '뜹니다', neutral: '중간에 머뭅니다', sink: '가라앉습니다' };
    const block = document.getElementById('simBlock');
    document.querySelectorAll('[data-density-predict]').forEach(item => item.classList.toggle('is-selected', item === button));
    block.className = `sim-block ${actual}`;
    block.textContent = actual === 'float' ? '↑' : actual === 'sink' ? '↓' : '—';
    const match = densityPrediction === actual;
    document.getElementById('densityResult').textContent = `${match ? '예상 적중!' : '예상과 달라요.'} 블록은 ${labels[actual]} 밀도값을 비교해 까닭을 설명해 보세요.`;
  }));
  updateDensityLab();

  // Topic 03: solubility lab
  const tempRange = document.getElementById('tempRange');
  const soluteRange = document.getElementById('soluteRange');
  function solubilityAt(temp) { return Math.round(20 + temp * 0.62); }
  function updateSolubilityLab() {
    const temp = Number(tempRange.value);
    const added = Number(soluteRange.value);
    const limit = solubilityAt(temp);
    const solid = Math.max(0, added - limit);
    document.getElementById('tempOutput').textContent = `${temp} ℃`;
    document.getElementById('soluteOutput').textContent = `${added} g`;
    document.getElementById('limitValue').textContent = limit;
    document.getElementById('solidValue').textContent = solid;
    document.getElementById('crystals').style.height = `${Math.min(56, solid * 1.2)}px`;
    document.getElementById('solubilityResult').textContent = solid > 0
      ? `${limit} g이 녹고 ${solid} g은 고체로 남아요.`
      : added === limit ? '용해 한계에 딱 도달한 포화 용액이에요.' : `${added} g이 모두 녹았어요. 아직 더 녹을 수 있어요.`;
    drawSolubilityChart(temp, added, limit);
  }
  function drawSolubilityChart(temp, added, limit) {
    const canvas = document.getElementById('solubilityChart');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const pad = { l: 58, r: 22, t: 24, b: 48 };
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = '18px sans-serif';
    for (let value = 0; value <= 100; value += 20) {
      const y = h - pad.b - (value / 100) * (h - pad.t - pad.b);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
      ctx.fillText(String(value), 16, y + 6);
    }
    for (let value = 0; value <= 80; value += 20) {
      const x = pad.l + (value / 80) * (w - pad.l - pad.r);
      ctx.fillText(String(value), x - 8, h - 15);
    }
    ctx.fillText('용해도(g)', 12, 18); ctx.fillText('온도(℃)', w - 85, h - 15);
    ctx.strokeStyle = '#f6cc54'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let t = 0; t <= 80; t += 2) {
      const x = pad.l + (t / 80) * (w - pad.l - pad.r);
      const y = h - pad.b - (solubilityAt(t) / 100) * (h - pad.t - pad.b);
      if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    const px = pad.l + (temp / 80) * (w - pad.l - pad.r);
    const py = h - pad.b - (Math.min(added, 100) / 100) * (h - pad.t - pad.b);
    ctx.fillStyle = added <= limit ? '#ffffff' : '#f36b3f';
    ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#102a43'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px sans-serif';
    ctx.fillText('물질 A 용해도 곡선', pad.l + 12, 28);
  }
  [tempRange, soluteRange].forEach(control => control.addEventListener('input', updateSolubilityLab));
  updateSolubilityLab();

  // Topic 04: heating curve lab
  let sampleType = 'pure';
  const heatTime = document.getElementById('heatTime');
  function pureTemperature(time) {
    if (time <= 4) return -20 + time * 5;
    if (time <= 7) return 0;
    if (time <= 14) return (time - 7) * (78 / 7);
    if (time <= 18) return 78;
    return 78 + (time - 18) * 8;
  }
  function mixtureTemperature(time) {
    if (time <= 4) return -20 + time * 5;
    if (time <= 7) return (time - 4) * 2.2;
    if (time <= 14) return 6.6 + (time - 7) * 9.5;
    if (time <= 18) return 73.1 + (time - 14) * 2.4;
    return 82.7 + (time - 18) * 7;
  }
  function sampleState(time) {
    if (sampleType === 'pure') {
      if (time < 4) return ['solid', '고체 상태 · 입자 운동이 점점 활발해집니다.'];
      if (time <= 7) return ['melting', '녹는 중 · 온도는 0 ℃로 일정하지만 상태가 변합니다.'];
      if (time < 14) return ['liquid', '액체 상태 · 온도가 다시 올라갑니다.'];
      if (time <= 18) return ['boiling', '끓는 중 · 온도는 78 ℃로 일정하고 기체가 생깁니다.'];
      return ['gas', '기체 상태 · 상태 변화가 끝나 온도가 다시 올라갑니다.'];
    }
    if (time < 4) return ['solid', '고체 상태 · 온도가 올라갑니다.'];
    if (time <= 7) return ['melting', '여러 온도에 걸쳐 서서히 녹습니다.'];
    if (time < 14) return ['liquid', '액체 상태 · 온도가 계속 올라갑니다.'];
    if (time <= 18) return ['boiling', '일정한 범위의 온도에서 끓습니다.'];
    return ['gas', '기체 상태 · 온도가 계속 올라갑니다.'];
  }
  function updateHeatingLab() {
    const time = Number(heatTime.value);
    const temp = sampleType === 'pure' ? pureTemperature(time) : mixtureTemperature(time);
    const [state, description] = sampleState(time);
    document.getElementById('heatTimeOutput').textContent = `${time}분`;
    document.getElementById('heatTemp').textContent = Math.round(temp);
    document.getElementById('heatState').textContent = description;
    drawHeatingChart(time);
    drawParticles(state);
  }
  function drawHeatingChart(currentTime) {
    const canvas = document.getElementById('heatingChart');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const pad = { l: 66, r: 24, t: 26, b: 52 };
    ctx.clearRect(0, 0, w, h);
    const mapX = t => pad.l + (t / 20) * (w - pad.l - pad.r);
    const mapY = temp => h - pad.b - ((temp + 20) / 120) * (h - pad.t - pad.b);
    ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.font = '18px sans-serif';
    [-20, 0, 20, 40, 60, 80, 100].forEach(value => {
      const y = mapY(value); ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke(); ctx.fillText(String(value), 18, y + 6);
    });
    [0, 5, 10, 15, 20].forEach(value => ctx.fillText(String(value), mapX(value) - 6, h - 16));
    ctx.fillText('온도(℃)', 13, 19); ctx.fillText('가열 시간(분)', w - 125, h - 16);
    ctx.strokeStyle = '#f6cc54'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let t = 0; t <= 20; t += .2) {
      const temp = sampleType === 'pure' ? pureTemperature(t) : mixtureTemperature(t);
      if (t === 0) ctx.moveTo(mapX(t), mapY(temp)); else ctx.lineTo(mapX(t), mapY(temp));
    }
    ctx.stroke();
    const currentTemp = sampleType === 'pure' ? pureTemperature(currentTime) : mixtureTemperature(currentTime);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(mapX(currentTime), mapY(currentTemp), 10, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#f36b3f'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 18px sans-serif'; ctx.fillText(sampleType === 'pure' ? '순물질 P' : '혼합물 M', pad.l + 12, 28);
  }
  function drawParticles(state) {
    const view = document.getElementById('particleView');
    const positions = [];
    const count = 20;
    for (let i = 0; i < count; i += 1) {
      let x, y;
      if (state === 'solid') { x = 10 + (i % 5) * 22; y = 16 + Math.floor(i / 5) * 13; }
      else if (state === 'melting') { x = 7 + (i % 5) * 23 + (i % 2) * 3; y = 12 + Math.floor(i / 5) * 14 + (i % 3) * 2; }
      else if (state === 'liquid') { x = 5 + ((i * 31) % 108); y = 28 + ((i * 17) % 30); }
      else if (state === 'boiling') { x = 5 + ((i * 37) % 108); y = 5 + ((i * 19) % 52); }
      else { x = 4 + ((i * 41) % 110); y = 3 + ((i * 29) % 55); }
      positions.push({ x, y });
    }
    view.innerHTML = positions.map(position => `<span class="particle" style="left:${position.x}px;top:${position.y}px"></span>`).join('');
  }
  document.querySelectorAll('[data-sample]').forEach(button => button.addEventListener('click', () => {
    sampleType = button.dataset.sample;
    document.querySelectorAll('[data-sample]').forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    updateHeatingLab();
  }));
  heatTime.addEventListener('input', updateHeatingLab);
  updateHeatingLab();

  // Topic 05: separation design challenge
  const separationCases = {
    oil: { label: '물 + 식용유', correct: 'density', methods: [['density','분별 깔때기'],['filter','거름 장치'],['distill','증류 장치'],['evaporate','증발 접시']], success: '두 액체가 섞이지 않고 밀도가 달라 층을 이룹니다. 분별 깔때기로 아래층부터 받아 냅니다.', fail: '두 액체가 만드는 층과 밀도 차이를 직접 이용하는 방법을 찾아보세요.' },
    salt: { label: '소금 + 물', correct: 'distill', methods: [['distill','증류 장치'],['filter','거름 장치'],['density','분별 깔때기'],['magnet','자석']], success: '물과 소금의 끓는점 차이를 이용합니다. 물을 기화한 뒤 다시 응축하면 물과 소금을 모두 얻을 수 있어요.', fail: '소금은 물에 녹아 거름종이를 통과합니다. 물도 회수하려면 기화한 물을 다시 모아야 해요.' },
    sand: { label: '모래 + 소금', correct: 'dissolve', methods: [['dissolve','녹이기 → 거르기 → 증발'],['density','분별 깔때기'],['distill','바로 증류'],['magnet','자석으로 분리']], success: '소금만 물에 녹는 용해도 차이를 이용해 모래를 거르고, 소금물의 물을 증발시켜 소금을 얻습니다.', fail: '두 고체 가운데 하나만 선택적으로 녹일 수 있는 용매를 이용해 보세요.' },
    alcohol: { label: '물 + 에탄올', correct: 'fractional', methods: [['fractional','끓는점 차를 이용한 증류'],['filter','거름 장치'],['density','분별 깔때기'],['evaporate','그대로 두기']], success: '서로 잘 섞이지만 끓는점이 다르므로, 끓는점 차이를 이용해 증류합니다.', fail: '서로 섞여 한 층을 이루는 액체입니다. 두 액체가 상태 변화하는 온도를 비교해 보세요.' }
  };
  let activeCase = 'oil';
  function renderSeparationCase() {
    const data = separationCases[activeCase];
    const visual = document.getElementById('caseVisual');
    visual.dataset.caseVisual = activeCase;
    document.getElementById('caseLabel').textContent = data.label;
    const methodOptions = document.getElementById('methodOptions');
    methodOptions.innerHTML = data.methods.map(([id, label]) => `<button type="button" data-method="${id}">${label}</button>`).join('');
    document.getElementById('methodFeedback').innerHTML = '<strong>방법을 선택하세요.</strong><p>선택한 방법이 어떤 특성 차이를 이용하는지 설명해 드려요.</p>';
    methodOptions.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      const correct = button.dataset.method === data.correct;
      methodOptions.querySelectorAll('button').forEach(item => { item.classList.remove('is-correct','is-wrong'); });
      button.classList.add(correct ? 'is-correct' : 'is-wrong');
      document.getElementById('methodFeedback').innerHTML = `<strong>${correct ? '좋은 설계입니다!' : '다른 특성을 찾아볼까요?'}</strong><p>${correct ? data.success : data.fail}</p>`;
    }));
  }
  document.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => {
    activeCase = button.dataset.case;
    document.querySelectorAll('[data-case]').forEach(item => item.classList.toggle('is-selected', item === button));
    renderSeparationCase();
  }));
  renderSeparationCase();

  // Final quiz
  const quizData = [
    { topic: '물질의 특성', q: '다음 중 물질의 양에 따라 달라지므로 물질을 구별하는 고유한 특성으로 보기 어려운 것은?', options: ['밀도', '질량', '끓는점', '용해도'], answer: 1, explanation: '질량은 물질의 양이 많아지면 커집니다. 밀도, 끓는점, 용해도는 같은 조건에서 물질의 양과 관계없이 일정한 값을 나타냅니다.' },
    { topic: '순물질과 혼합물', q: '다음 중 한 종류의 물질로만 이루어진 순물질은?', options: ['공기', '바닷물', '순수한 산소', '우유'], answer: 2, explanation: '순수한 산소는 한 종류의 물질로 이루어져 있습니다. 공기, 바닷물, 우유에는 여러 성분이 섞여 있습니다.' },
    { topic: '밀도', q: '질량이 120 g이고 부피가 50 cm³인 물체의 밀도는?', options: ['0.42 g/cm³', '2.4 g/cm³', '70 g/cm³', '170 g/cm³'], answer: 1, explanation: '밀도 = 질량 ÷ 부피이므로 120 g ÷ 50 cm³ = 2.4 g/cm³입니다.' },
    { topic: '밀도', q: '밀도 0.8 g/cm³인 물체를 밀도 1.0 g/mL인 물에 넣으면 어떻게 되는가?', options: ['뜬다', '가라앉는다', '밀도와 관계없다', '즉시 녹는다'], answer: 0, explanation: '물체의 밀도가 액체의 밀도보다 작으면 물체가 뜹니다.' },
    { topic: '용해도', q: '어떤 물질의 용해도가 60 ℃에서 물 100 g당 70 g이다. 물 100 g에 이 물질 85 g을 넣으면 녹지 않고 남는 양은?', options: ['15 g', '70 g', '85 g', '155 g'], answer: 0, explanation: '최대 70 g까지 녹으므로 85 - 70 = 15 g이 녹지 않고 남습니다.' },
    { topic: '용해도', q: '같은 온도에서 설탕이 물에 녹는 속도는 빠르게 하지만 용해도 자체를 바꾸지 않는 행동은?', options: ['물을 더 넣기', '온도를 바꾸기', '용매를 바꾸기', '용액 젓기'], answer: 3, explanation: '젓기는 용질과 용매의 접촉을 늘려 녹는 속도를 빠르게 하지만, 정해진 온도에서 최대로 녹는 양은 바꾸지 않습니다.' },
    { topic: '상태 변화 온도', q: '순물질의 가열 곡선에서 온도가 일정한 수평 구간이 나타나는 가장 알맞은 까닭은?', options: ['가열을 멈췄기 때문', '물질이 사라지기 때문', '공급한 열이 상태 변화에 쓰이기 때문', '온도계가 고장 났기 때문'], answer: 2, explanation: '상태 변화 중에는 공급한 열이 입자 사이 관계를 바꾸는 데 쓰여 온도가 일정하게 유지됩니다.' },
    { topic: '상태 변화 온도', q: '같은 외부 압력에서 순물질을 구별하는 단서로 이용할 수 있는 것은?', options: ['용기의 모양', '시료의 전체 질량', '시료의 전체 부피', '끓기 시작하는 온도'], answer: 3, explanation: '끓는점은 같은 외부 압력에서 물질마다 고유한 값을 나타낼 수 있어 구별의 단서가 됩니다.' },
    { topic: '혼합물 분리', q: '서로 섞이지 않고 두 층을 이루는 물과 기름을 분리할 때 주로 이용하는 특성 차이는?', options: ['밀도', '용해도', '녹는점', '색'], answer: 0, explanation: '물과 기름은 서로 섞이지 않고 밀도가 달라 층을 이루므로 분별 깔때기를 이용해 나눌 수 있습니다.' },
    { topic: '혼합물 분리', q: '소금물에서 물과 소금을 모두 얻기 위한 방법으로 가장 알맞은 것은?', options: ['거르기', '자석 이용하기', '증류하기', '분별 깔때기 이용하기'], answer: 2, explanation: '증류는 물과 소금의 끓는점 차이를 이용합니다. 기화한 물을 냉각해 모으고, 용기에 남은 소금도 얻을 수 있습니다.' }
  ];
  let quizIndex = 0, quizScore = 0, quizAnswered = false;
  let categoryScores = {};
  const quizStart = document.getElementById('quizStart');
  const quizPlayer = document.getElementById('quizPlayer');
  const quizResult = document.getElementById('quizResult');
  function startQuiz() {
    quizIndex = 0; quizScore = 0; quizAnswered = false; categoryScores = {};
    quizStart.hidden = true; quizResult.hidden = true; quizPlayer.hidden = false;
    renderQuestion();
  }
  function renderQuestion() {
    const item = quizData[quizIndex]; quizAnswered = false;
    document.getElementById('quizCount').textContent = `${String(quizIndex + 1).padStart(2,'0')} / ${quizData.length}`;
    document.getElementById('quizProgressBar').style.width = `${((quizIndex + 1) / quizData.length) * 100}%`;
    document.getElementById('quizScoreLive').textContent = `${quizScore}점`;
    document.getElementById('quizTopic').textContent = item.topic;
    document.getElementById('quizQuestion').textContent = item.q;
    const options = document.getElementById('quizOptions');
    options.innerHTML = item.options.map((option, index) => `<button type="button" data-index="${index}"><span>${String.fromCharCode(65 + index)}.</span> ${option}</button>`).join('');
    const explanation = document.getElementById('quizExplanation');
    explanation.hidden = true; explanation.textContent = '';
    document.getElementById('nextQuestion').hidden = true;
    options.querySelectorAll('button').forEach(button => button.addEventListener('click', () => answerQuiz(Number(button.dataset.index))));
  }
  function answerQuiz(index) {
    if (quizAnswered) return;
    quizAnswered = true;
    const item = quizData[quizIndex];
    const correct = index === item.answer;
    if (correct) quizScore += 1;
    if (!categoryScores[item.topic]) categoryScores[item.topic] = { correct: 0, total: 0 };
    categoryScores[item.topic].total += 1;
    if (correct) categoryScores[item.topic].correct += 1;
    document.querySelectorAll('#quizOptions button').forEach((button, optionIndex) => {
      button.disabled = true;
      if (optionIndex === item.answer) button.classList.add('is-correct');
      if (optionIndex === index && !correct) button.classList.add('is-wrong');
    });
    const explanation = document.getElementById('quizExplanation');
    explanation.hidden = false;
    explanation.innerHTML = `<strong>${correct ? '정답입니다!' : '정답을 확인해 보세요.'}</strong><br>${item.explanation}`;
    document.getElementById('quizScoreLive').textContent = `${quizScore}점`;
    const next = document.getElementById('nextQuestion');
    next.hidden = false;
    next.innerHTML = quizIndex === quizData.length - 1 ? '결과 확인 <span aria-hidden="true">→</span>' : '다음 문제 <span aria-hidden="true">→</span>';
  }
  function showQuizResult() {
    quizPlayer.hidden = true; quizResult.hidden = false;
    document.getElementById('finalScore').textContent = quizScore;
    const mastery = quizScore >= 8;
    document.getElementById('resultTitle').textContent = mastery ? '단원 마스터 달성!' : quizScore >= 6 ? '거의 다 왔어요!' : '핵심 카드를 다시 살펴봐요.';
    document.getElementById('resultMessage').textContent = mastery ? '개념을 상황에 적용하는 힘이 충분해요. 틀린 문항의 해설만 한 번 더 확인하세요.' : '틀린 주제의 카드를 다시 탐구한 뒤 재도전하면 점수가 크게 오를 거예요.';
    document.getElementById('resultBreakdown').innerHTML = Object.entries(categoryScores).map(([topic, score]) => `<div><strong>${score.correct}/${score.total}</strong><span>${topic}</span></div>`).join('');
    if (mastery) completeTopic('quiz');
  }
  document.getElementById('startQuiz').addEventListener('click', startQuiz);
  document.getElementById('retryQuiz').addEventListener('click', startQuiz);
  document.getElementById('nextQuestion').addEventListener('click', () => { if (quizIndex < quizData.length - 1) { quizIndex += 1; renderQuestion(); } else showQuizResult(); });
  document.getElementById('resultHome').addEventListener('click', () => showHome());

  updateProgressUI();
  routeFromHash(false);
})();
