/**
 * Farm Stamp Tour - Family Mobile App Controller (A1 ~ A6)
 */
(function () {
  const { FarmStore, FarmCharacters, FarmSound } = window;

  let currentVisit = null;
  let viewMode = 'map'; // 'map' | 'list'
  let cameraStream = null;
  let scanRafId = null;
  let isScanning = false;
  let lastPendingResult = null;
  let startRequestId = null;

  const screens = {
    start: document.getElementById('screen-start'),
    map: document.getElementById('screen-map'),
    scan: document.getElementById('screen-scan'),
    earned: document.getElementById('screen-earned'),
    complete: document.getElementById('screen-complete'),
    redeemed: document.getElementById('screen-redeemed'),
  };

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type !== 'info' ? 'toast-' + type : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2800);
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('hidden', key !== name);
    });
    if (name !== 'scan') {
      stopCamera();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function initStaticCharacters() {
    document.getElementById('start-scenery').innerHTML = FarmCharacters.getFarmScenerySVG();
    document.getElementById('start-guide-character').innerHTML = FarmCharacters.getCharacterSVG('guide', 150);
    document.getElementById('map-mini-guide').innerHTML = FarmCharacters.getCharacterSVG('guide', 54);
    document.getElementById('scan-mini-guide').innerHTML = FarmCharacters.getCharacterSVG('guide', 52);
    document.getElementById('complete-gift-box').innerHTML = FarmCharacters.getGiftBoxSVG(104);
    document.getElementById('redeemed-guide-char').innerHTML = FarmCharacters.getCharacterSVG('guide', 150);
  }

  function updateSoundButton() {
    const btn = document.getElementById('toggle-sound-btn');
    btn.textContent = FarmSound.isMuted() ? '🔇 음소거' : '🔊 소리';
  }

  function renderMapScreen() {
    if (!currentVisit) return;
    currentVisit = FarmStore.getVisitById(currentVisit.id);
    if (!currentVisit) return;

    const spots = FarmStore.getVisitSpots(currentVisit);
    const stamps = FarmStore.getVisitStamps(currentVisit.id);
    const earnedSet = new Set(stamps.map((s) => s.spotId));

    document.getElementById('map-family-name').textContent = currentVisit.familyName;
    document.getElementById('map-visit-date').textContent = `${currentVisit.visitDate} · 즐거운 농장 탐험`;

    const total = spots.length;
    const earned = stamps.length;
    const pct = total > 0 ? Math.round((earned / total) * 100) : 0;

    document.getElementById('progress-count-text').textContent = `${earned} / ${total}`;
    const fill = document.getElementById('progress-fill');
    fill.style.width = `${pct}%`;
    fill.parentElement.setAttribute('aria-valuemax', String(total));
    fill.parentElement.setAttribute('aria-valuenow', String(earned));

    const guideMsg = document.getElementById('map-guide-message');
    if (earned === 0) {
      guideMsg.textContent = '순서 상관없이 가까운 체험 장소부터 찾아가 보세요!';
    } else if (earned < total) {
      guideMsg.textContent = `와! ${total - earned}개만 더 모으면 선물을 받을 수 있어요!`;
    } else {
      guideMsg.textContent = '모든 스탬프를 다 모았어요! 아래 선물 버튼을 눌러주세요!';
    }

    // Render Trail Map (A2)
    const trailBoard = document.getElementById('trail-board');
    trailBoard.innerHTML = spots
      .map((spot, idx) => {
        const isEarned = earnedSet.has(spot.id);
        return `
        <div class="spot-node ${isEarned ? 'earned' : 'unearned'}" data-spot-id="${spot.id}">
          <div class="stamp-circle">
            ${FarmCharacters.getCharacterSVG(spot.icon, 66)}
            ${isEarned ? '<span class="stamp-check-badge" aria-label="획득 완료">✓</span>' : ''}
          </div>
          <div class="spot-info">
            <span class="spot-order-tag">${idx + 1}번째 장소 · ${isEarned ? '획득 완료' : '미획득'}</span>
            <div class="spot-name">${escapeHtml(spot.name)}</div>
            <div class="spot-desc">${escapeHtml(spot.description || '')}</div>
          </div>
        </div>`;
      })
      .join('');

    // Render Accessible List View
    const listView = document.getElementById('spot-list-view');
    listView.innerHTML = spots
      .map((spot, idx) => {
        const isEarned = earnedSet.has(spot.id);
        return `
        <div class="spot-list-item ${isEarned ? 'earned' : 'unearned'}">
          <div style="flex-shrink:0;">${FarmCharacters.getCharacterSVG(spot.icon, 52)}</div>
          <div style="flex:1; min-width:0;">
            <div style="font-weight:700; font-size:1.05rem;">${idx + 1}. ${escapeHtml(spot.name)}</div>
            <div style="font-size:0.84rem; color:var(--text-muted);">${escapeHtml(spot.description || '')}</div>
          </div>
          <span class="spot-list-status">${isEarned ? '✓ 완료' : '미획득'}</span>
        </div>`;
      })
      .join('');

    // Toggle Map vs List visibility
    document.getElementById('trail-map-view').classList.toggle('hidden', viewMode !== 'map');
    document.getElementById('spot-list-view').classList.toggle('hidden', viewMode !== 'list');
    document.getElementById('toggle-view-btn').textContent = viewMode === 'map' ? '📋 목록' : '🗺️ 지도';

    // Bottom CTA button
    const scanBtn = document.getElementById('open-scan-btn');
    if (currentVisit.status === 'complete' || currentVisit.status === 'redeemed') {
      scanBtn.innerHTML = '<span>🎁 선물 확인 코드 보기</span>';
    } else {
      scanBtn.innerHTML = '<span>📷 QR 찍기</span>';
    }
  }

  function renderCompleteScreen(withConfetti = true) {
    if (!currentVisit) return;
    currentVisit = FarmStore.getVisitById(currentVisit.id);
    if (!currentVisit) return;

    if (currentVisit.status === 'in_progress') {
      showToast('아직 모든 스탬프를 모으지 않았어요!', 'warn');
      showScreen('map');
      return;
    }
    if (currentVisit.status === 'redeemed') {
      renderRedeemedScreen();
      showScreen('redeemed');
      return;
    }

    const reward = FarmStore.getVisitReward(currentVisit.id);
    const spots = FarmStore.getVisitSpots(currentVisit);

    document.getElementById('reward-code-value').textContent = reward ? reward.code : '확인 중';
    document.getElementById('complete-visit-id').textContent = currentVisit.id;

    // Friends parade
    const parade = document.getElementById('complete-friends-parade');
    parade.innerHTML = spots
      .slice(0, 5)
      .map((s) => FarmCharacters.getCharacterSVG(s.icon, 48))
      .join('');

    // Mini stamp board
    const board = document.getElementById('complete-stamp-board');
    board.innerHTML = spots
      .map((s) => `<span class="mini-stamp-chip">✓ ${escapeHtml(s.name)}</span>`)
      .join('');

    // Confetti (respects prefers-reduced-motion)
    const confettiLayer = document.getElementById('confetti-layer');
    confettiLayer.innerHTML = '';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (withConfetti && !reduceMotion) {
      const colors = ['#FFE794', '#77CE92', '#FF9B85', '#7AB8E8', '#F6C343'];
      for (let i = 0; i < 26; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = colors[i % colors.length];
        piece.style.animationDelay = `${Math.random() * 0.4}s`;
        confettiLayer.appendChild(piece);
      }
      setTimeout(() => {
        confettiLayer.innerHTML = '';
      }, 2000);
    }
  }

  function renderRedeemedScreen() {
    if (!currentVisit) return;
    const reward = FarmStore.getVisitReward(currentVisit.id);
    document.getElementById('redeemed-family-msg').textContent =
      `${currentVisit.familyName}의 농장 탐험 선물 지급이 완료되었어요!`;
    if (reward && reward.redeemedAt) {
      const dt = new Date(reward.redeemedAt);
      document.getElementById('redeemed-time-msg').textContent =
        `지급 시각: ${dt.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      document.getElementById('redeemed-time-msg').textContent = '';
    }
  }

  // Camera & QR Scanning (A3)
  function renderDemoQRButtons() {
    const container = document.getElementById('demo-qr-buttons');
    const spotsWithQR = FarmStore.getAllSpotsWithQR().filter((s) => s.active);
    const btns = spotsWithQR.map((s) => {
      const token = s.activeToken ? s.activeToken.token : '';
      return `<button type="button" class="demo-qr-btn" data-qr="${escapeHtml(token)}">${escapeHtml(s.name)}</button>`;
    });
    btns.push(`<button type="button" class="demo-qr-btn invalid" data-qr="INVALID_QR_123">잘못된 QR 테스트</button>`);
    container.innerHTML = btns.join('');
  }

  async function startCamera() {
    const video = document.getElementById('qr-video');
    const canvas = document.getElementById('qr-canvas');
    const fallback = document.getElementById('camera-fallback-msg');

    video.classList.add('hidden');
    fallback.classList.remove('hidden');
    fallback.innerHTML = '카메라를 연결하고 있어요...';

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      fallback.innerHTML =
        '이 브라우저에서는 카메라를 사용할 수 없어요.<br/>HTTPS 환경에서 접속하거나 아래 테스트 버튼을 이용해 주세요.';
      return;
    }

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      video.srcObject = cameraStream;
      await video.play();
      video.classList.remove('hidden');
      fallback.classList.add('hidden');
      isScanning = true;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      const tick = () => {
        if (!isScanning) return;
        if (video.readyState === video.HAVE_ENOUGH_DATA && typeof window.jsQR === 'function') {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = window.jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code && code.data) {
            isScanning = false;
            handleScannedQR(code.data);
            return;
          }
        }
        scanRafId = requestAnimationFrame(tick);
      };
      scanRafId = requestAnimationFrame(tick);
    } catch (err) {
      fallback.innerHTML =
        '카메라 권한이 거부되었거나 장치를 찾을 수 없어요.<br/>브라우저 설정에서 카메라를 허용하거나, 현장 직원에게 도움을 요청해 주세요.<br/><small>(PC 테스트 시 아래 시뮬레이션 버튼을 사용할 수 있어요)</small>';
    }
  }

  function stopCamera() {
    isScanning = false;
    if (scanRafId) {
      cancelAnimationFrame(scanRafId);
      scanRafId = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
  }

  async function handleScannedQR(qrData) {
    if (!currentVisit) return;
    const res = await FarmStore.scanQR(currentVisit.id, qrData);

    if (!res.ok) {
      FarmSound.playError();
      if (res.error === 'DUPLICATE_STAMP') {
        showToast(res.message, 'warn');
        // Resume scanning after brief pause if camera is active
        if (cameraStream) {
          setTimeout(() => {
            if (!screens.scan.classList.contains('hidden')) {
              isScanning = true;
              startCamera();
            }
          }, 1200);
        }
      } else {
        showToast(res.message, 'error');
        if (cameraStream) {
          setTimeout(() => {
            if (!screens.scan.classList.contains('hidden')) {
              isScanning = true;
            }
          }, 1200);
        }
      }
      return;
    }

    // Success! Show A4 Earned Screen
    lastPendingResult = res;
    currentVisit = FarmStore.getVisitById(currentVisit.id);
    FarmSound.playStamp();

    document.getElementById('earned-stamp-circle').innerHTML = FarmCharacters.getCharacterSVG(res.spot.icon, 128);
    document.getElementById('earned-spot-name').textContent = res.spot.name;
    document.getElementById('earned-progress-msg').textContent =
      `지금까지 ${res.earnedCount} / ${res.totalCount} 개의 스탬프를 모았어요!`;

    const continueBtn = document.getElementById('earned-continue-btn');
    continueBtn.textContent = res.justCompleted ? '🎉 축하 화면으로 가기 →' : '다음 장소 찾아가기 →';

    showScreen('earned');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Event Listeners
  function bindEvents() {
    // A1 Start Form
    document.getElementById('start-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('family-name-input');
      const btn = document.getElementById('start-submit-btn');
      if (btn.disabled) return;

      if (!startRequestId) {
        startRequestId = 'req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      }

      btn.disabled = true;
      const res = await FarmStore.startVisit(input.value, startRequestId);
      btn.disabled = false;

      if (!res.ok) {
        showToast(res.message, 'error');
        input.focus();
        return;
      }

      startRequestId = null;
      currentVisit = res.visit;
      input.value = '';
      renderMapScreen();
      showScreen('map');
    });

    // A2 Map Controls
    document.getElementById('toggle-view-btn').addEventListener('click', () => {
      viewMode = viewMode === 'map' ? 'list' : 'map';
      renderMapScreen();
    });

    document.getElementById('toggle-sound-btn').addEventListener('click', () => {
      const muted = FarmSound.toggleMute();
      updateSoundButton();
      showToast(muted ? '효과음을 껐어요.' : '효과음을 켰어요.');
    });

    document.getElementById('open-scan-btn').addEventListener('click', () => {
      if (!currentVisit) return;
      currentVisit = FarmStore.getVisitById(currentVisit.id);
      if (currentVisit.status === 'complete') {
        renderCompleteScreen(false);
        showScreen('complete');
        return;
      }
      if (currentVisit.status === 'redeemed') {
        renderRedeemedScreen();
        showScreen('redeemed');
        return;
      }
      renderDemoQRButtons();
      showScreen('scan');
      startCamera();
    });

    // A3 Scan Controls
    document.getElementById('close-scan-btn').addEventListener('click', () => {
      renderMapScreen();
      showScreen('map');
    });

    document.getElementById('demo-qr-buttons').addEventListener('click', (e) => {
      const btn = e.target.closest('.demo-qr-btn');
      if (!btn) return;
      const qr = btn.getAttribute('data-qr');
      handleScannedQR(qr);
    });

    // A4 Earned Continue
    document.getElementById('earned-continue-btn').addEventListener('click', () => {
      if (lastPendingResult && lastPendingResult.justCompleted) {
        FarmSound.playComplete();
        renderCompleteScreen(true);
        showScreen('complete');
      } else {
        renderMapScreen();
        showScreen('map');
      }
    });

    // A5 Complete Controls
    document.getElementById('check-redeem-btn').addEventListener('click', () => {
      if (!currentVisit) return;
      currentVisit = FarmStore.getVisitById(currentVisit.id);
      if (currentVisit && currentVisit.status === 'redeemed') {
        renderRedeemedScreen();
        showScreen('redeemed');
      } else {
        showToast('아직 직원 승인 대기 중이에요. 확인 코드를 보여주세요!', 'warn');
      }
    });

    document.getElementById('back-to-map-btn').addEventListener('click', () => {
      renderMapScreen();
      showScreen('map');
    });

    // A6 New Tour
    document.getElementById('new-tour-btn').addEventListener('click', () => {
      FarmStore.clearFamilyVisit();
      currentVisit = null;
      showScreen('start');
    });

    // Cross-tab sync (e.g., Admin redeems reward in another tab)
    window.addEventListener('storage', (e) => {
      if (e.key === 'farm_stamp_tour_db_v1' && currentVisit) {
        const updated = FarmStore.getVisitById(currentVisit.id);
        if (updated) {
          currentVisit = updated;
          if (!screens.complete.classList.contains('hidden') && updated.status === 'redeemed') {
            renderRedeemedScreen();
            showScreen('redeemed');
            showToast('선물 지급이 확인되었어요!', 'success');
          } else if (!screens.map.classList.contains('hidden')) {
            renderMapScreen();
          }
        }
      }
    });
  }

  // Init & Session Recovery (F8)
  function restoreOrStart() {
    const savedVisit = FarmStore.getCurrentFamilyVisit();
    if (savedVisit) {
      currentVisit = savedVisit;
      if (savedVisit.status === 'redeemed') {
        renderRedeemedScreen();
        showScreen('redeemed');
      } else if (savedVisit.status === 'complete') {
        renderCompleteScreen(false);
        showScreen('complete');
      } else {
        renderMapScreen();
        showScreen('map');
      }
    } else {
      showScreen('start');
    }
  }

  function init() {
    initStaticCharacters();
    updateSoundButton();
    bindEvents();
    restoreOrStart();

    FarmStore.initCloudSync('family', () => {
      if (currentVisit) {
        const updated = FarmStore.getVisitById(currentVisit.id);
        if (updated) {
          currentVisit = updated;
          if (!screens.complete.classList.contains('hidden') && updated.status === 'redeemed') {
            renderRedeemedScreen();
            showScreen('redeemed');
            showToast('선물 지급이 확인되었어요!', 'success');
          } else if (!screens.map.classList.contains('hidden')) {
            renderMapScreen();
          }
        }
      }
    });
  }

  init();
})();
