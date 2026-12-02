/**
 * Farm Stamp Tour - Admin PC App Controller (T1 ~ T5)
 */
(function () {
  const { FarmStore, FarmCharacters } = window;

  let activeTab = 'dashboard';
  let currentQRSpotId = null;

  const loginView = document.getElementById('admin-login-view');
  const appLayout = document.getElementById('admin-app-layout');

  const statusLabels = {
    in_progress: '진행 중',
    complete: '완료 (지급 대기)',
    redeemed: '지급 완료',
  };

  const iconNames = {
    chick: '병아리',
    rabbit: '아기 토끼',
    pig: '아기 돼지',
    calf: '송아지',
    sheep: '아기 양',
  };

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type !== 'info' ? 'toast-' + type : ''}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(ts) {
    if (!ts) return '-';
    return new Date(ts).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  }

  function checkAuth() {
    const admin = FarmStore.getAdminSession();
    if (!admin) {
      loginView.classList.remove('hidden');
      appLayout.classList.add('hidden');
      return false;
    }
    loginView.classList.add('hidden');
    appLayout.classList.remove('hidden');
    document.getElementById('admin-user-email').textContent = admin.email;
    return true;
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-section').forEach((sec) => {
      sec.classList.toggle('hidden', sec.id !== `tab-${tabName}`);
    });
    renderActiveTab();
  }

  function renderActiveTab() {
    if (!FarmStore.getAdminSession()) return;
    if (activeTab === 'dashboard') renderDashboard();
    else if (activeTab === 'visits') renderVisits();
    else if (activeTab === 'rewards') renderRewards();
    else if (activeTab === 'spots') renderSpots();
  }

  // T2: Dashboard
  function renderDashboard() {
    const dateInput = document.getElementById('dashboard-date');
    if (!dateInput.value) dateInput.value = FarmStore.getKSTDateString();

    const stats = FarmStore.getAdminDashboard(dateInput.value);
    document.getElementById('kpi-visits').textContent = stats.totalVisits;
    document.getElementById('kpi-completed').textContent = stats.completedCount;
    document.getElementById('kpi-redeemed').textContent = stats.redeemedCount;
    document.getElementById('kpi-stamps').textContent = stats.totalStamps;

    const chart = document.getElementById('spot-bar-chart');
    const maxCount = Math.max(1, ...stats.spotStats.map((s) => s.count));

    if (stats.spotStats.length === 0) {
      chart.innerHTML = '<p style="color:var(--admin-muted);">등록된 체험 장소가 없습니다.</p>';
      return;
    }

    chart.innerHTML = stats.spotStats
      .map((s) => {
        const widthPct = Math.round((s.count / maxCount) * 100);
        return `
        <div class="bar-row">
          <span class="bar-rank">${s.rank}위</span>
          <span class="bar-label">${escapeHtml(s.name)}</span>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${widthPct}%"></div>
          </div>
          <span class="bar-count">${s.count}회</span>
        </div>`;
      })
      .join('');
  }

  // T3: Family Visits
  function renderVisits() {
    const dateInput = document.getElementById('visits-date-filter');
    if (!dateInput.value) dateInput.value = FarmStore.getKSTDateString();
    const query = (document.getElementById('visits-search-input').value || '').trim().toLowerCase();

    let visits = FarmStore.getAdminVisits(dateInput.value);
    if (query) {
      visits = visits.filter((v) => v.familyName.toLowerCase().includes(query) || v.id.toLowerCase().includes(query));
    }

    const tbody = document.getElementById('visits-table-body');
    if (visits.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--admin-muted); padding:24px;">해당 날짜의 방문 기록이 없습니다.</td></tr>';
      return;
    }

    tbody.innerHTML = visits
      .map((v) => `
      <tr>
        <td><code style="font-size:0.82rem;">${escapeHtml(v.id)}</code></td>
        <td><strong>${escapeHtml(v.familyName)}</strong></td>
        <td>${formatTime(v.createdAt)}</td>
        <td>${v.earnedCount} / ${v.totalCount}</td>
        <td><span class="status-badge status-${v.status}">${statusLabels[v.status] || v.status}</span></td>
        <td><button type="button" class="btn btn-outline btn-sm view-visit-btn" data-visit-id="${escapeHtml(v.id)}">상세</button></td>
      </tr>`)
      .join('');
  }

  function openVisitDetailModal(visitId) {
    const visits = FarmStore.getAdminVisits();
    const v = visits.find((item) => item.id === visitId);
    if (!v) return;

    const stampsHtml =
      v.stamps.length > 0
        ? v.stamps
            .map((st) => `<li><strong>${escapeHtml(st.spotName)}</strong> (${formatTime(st.earnedAt)})</li>`)
            .join('')
        : '<li style="color:var(--admin-muted);">아직 획득한 스탬프가 없습니다.</li>';

    const rewardHtml = v.reward
      ? `<p><strong>선물 확인 코드:</strong> <code>${escapeHtml(v.reward.code)}</code> (${v.reward.status === 'redeemed' ? '지급 완료' : '미지급'})</p>`
      : '<p style="color:var(--admin-muted);">미완료 상태 (선물 코드 미발급)</p>';

    document.getElementById('visit-detail-content').innerHTML = `
      <div style="display:flex; flex-direction:column; gap:10px; font-size:0.95rem;">
        <p><strong>가족 이름:</strong> ${escapeHtml(v.familyName)}</p>
        <p><strong>방문 ID:</strong> <code>${escapeHtml(v.id)}</code></p>
        <p><strong>방문일:</strong> ${escapeHtml(v.visitDate)} (${formatTime(v.createdAt)})</p>
        <p><strong>진행률:</strong> ${v.earnedCount} / ${v.totalCount} (${statusLabels[v.status]})</p>
        <hr style="border:none; border-top:1px solid var(--admin-border); margin:4px 0;" />
        <p><strong>획득한 스탬프 목록</strong></p>
        <ul style="padding-left:20px; display:flex; flex-direction:column; gap:4px;">${stampsHtml}</ul>
        <hr style="border:none; border-top:1px solid var(--admin-border); margin:4px 0;" />
        ${rewardHtml}
      </div>`;

    document.getElementById('visit-detail-modal').classList.remove('hidden');
  }

  // T4: Rewards Management
  function renderRewards() {
    const visits = FarmStore.getAdminVisits().filter((v) => v.status === 'complete' || v.status === 'redeemed');
    const tbody = document.getElementById('rewards-table-body');

    if (visits.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--admin-muted); padding:24px;">투어를 완료한 가족이 아직 없습니다.</td></tr>';
      return;
    }

    tbody.innerHTML = visits
      .map((v) => {
        const code = v.reward ? v.reward.code : '-';
        const isRedeemed = v.status === 'redeemed';
        return `
        <tr>
          <td><strong>${escapeHtml(v.familyName)}</strong></td>
          <td><code style="font-size:0.82rem;">${escapeHtml(v.id)}</code></td>
          <td><code style="font-weight:700;">${escapeHtml(code)}</code></td>
          <td><span class="status-badge status-${v.status}">${isRedeemed ? '지급 완료' : '지급 가능'}</span></td>
          <td>
            ${
              isRedeemed
                ? `<span style="font-size:0.84rem; color:var(--admin-muted);">${formatTime(v.reward?.redeemedAt)} 지급됨</span>`
                : `<button type="button" class="btn btn-primary btn-sm redeem-btn" data-visit-id="${escapeHtml(v.id)}">선물 지급 승인</button>`
            }
          </td>
        </tr>`;
      })
      .join('');
  }

  // T5: Spots & QR Management
  function renderSpots() {
    const spots = FarmStore.getAllSpotsWithQR();
    const tbody = document.getElementById('spots-table-body');

    tbody.innerHTML = spots
      .map((s) => `
      <tr>
        <td>${s.sortOrder}</td>
        <td>
          <div style="display:flex; align-items:center; gap:8px;">
            ${FarmCharacters.getCharacterSVG(s.icon, 36)}
            <span>${iconNames[s.icon] || s.icon}</span>
          </div>
        </td>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td><span class="status-badge ${s.active ? 'status-redeemed' : 'status-inactive'}">${s.active ? '활성' : '비활성'}</span></td>
        <td><code style="font-size:0.8rem;">${s.activeToken ? escapeHtml(s.activeToken.token) : '없음'}</code></td>
        <td>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm edit-spot-btn" data-spot-id="${escapeHtml(s.id)}">수정</button>
            <button type="button" class="btn btn-primary btn-sm print-qr-btn" data-spot-id="${escapeHtml(s.id)}">QR 보기/인쇄</button>
          </div>
        </td>
      </tr>`)
      .join('');
  }

  function openSpotModal(spotId = null) {
    const modal = document.getElementById('spot-form-modal');
    const title = document.getElementById('spot-modal-title');
    if (spotId) {
      const spot = FarmStore.getAllSpotsWithQR().find((s) => s.id === spotId);
      if (!spot) return;
      title.textContent = '체험 장소 수정';
      document.getElementById('spot-edit-id').value = spot.id;
      document.getElementById('spot-edit-name').value = spot.name;
      document.getElementById('spot-edit-icon').value = spot.icon;
      document.getElementById('spot-edit-order').value = spot.sortOrder;
      document.getElementById('spot-edit-desc').value = spot.description || '';
      document.getElementById('spot-edit-active').checked = spot.active;
    } else {
      title.textContent = '새 체험 장소 등록';
      document.getElementById('spot-edit-id').value = '';
      document.getElementById('spot-edit-name').value = '';
      document.getElementById('spot-edit-icon').value = 'chick';
      document.getElementById('spot-edit-order').value = FarmStore.getAllSpotsWithQR().length + 1;
      document.getElementById('spot-edit-desc').value = '';
      document.getElementById('spot-edit-active').checked = true;
    }
    modal.classList.remove('hidden');
  }

  function openQRModal(spotId) {
    currentQRSpotId = spotId;
    const spot = FarmStore.getAllSpotsWithQR().find((s) => s.id === spotId);
    if (!spot) return;

    document.getElementById('qr-print-char').innerHTML = FarmCharacters.getCharacterSVG(spot.icon, 88);
    document.getElementById('qr-print-spot-name').textContent = spot.name;
    const tokenText = spot.activeToken ? spot.activeToken.token : '';
    document.getElementById('qr-print-token').textContent = tokenText;

    const qrContainer = document.getElementById('qr-code-render');
    qrContainer.innerHTML = '';
    if (typeof window.QRCode === 'function' && tokenText) {
      new window.QRCode(qrContainer, {
        text: tokenText,
        width: 180,
        height: 180,
      });
    } else {
      qrContainer.innerHTML = `<div style="padding:20px; border:1px solid #CBD5E1; border-radius:8px;">QR 토큰: <strong>${escapeHtml(tokenText)}</strong></div>`;
    }

    document.getElementById('qr-print-modal').classList.remove('hidden');
  }

  function bindEvents() {
    // T1 Login
    document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('admin-email').value;
      const pw = document.getElementById('admin-password').value;
      const res = await FarmStore.loginAdmin(email, pw);
      if (!res.ok) {
        showToast(res.message, 'error');
        return;
      }
      checkAuth();
      renderActiveTab();
      FarmStore.initCloudSync('admin', renderActiveTab);
      showToast('관리자로 로그인했습니다.', 'success');
    });

    document.getElementById('google-demo-login-btn').addEventListener('click', async () => {
      await FarmStore.loginAdmin('demo-google@farm.com', '');
      checkAuth();
      renderActiveTab();
      FarmStore.initCloudSync('admin', renderActiveTab);
      showToast('Google 데모 계정으로 로그인했습니다.', 'success');
    });

    document.getElementById('admin-logout-btn').addEventListener('click', async () => {
      await FarmStore.logoutAdmin();
      checkAuth();
    });

    // Sidebar Navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Dashboard controls
    document.getElementById('dashboard-date').addEventListener('change', renderDashboard);
    document.getElementById('dashboard-refresh-btn').addEventListener('click', () => {
      renderDashboard();
      showToast('통계를 새로고침했습니다.');
    });

    // F15 CSV Export
    document.getElementById('export-csv-btn').addEventListener('click', () => {
      const dateStr = document.getElementById('dashboard-date').value || FarmStore.getKSTDateString();
      const csv = FarmStore.exportStatsCSV(dateStr);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farm_stamp_stats_${dateStr}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('통계 CSV 파일을 내려받았습니다.', 'success');
    });

    // Visits controls
    document.getElementById('visits-date-filter').addEventListener('change', renderVisits);
    document.getElementById('visits-search-input').addEventListener('input', renderVisits);
    document.getElementById('visits-refresh-btn').addEventListener('click', renderVisits);

    document.getElementById('visits-table-body').addEventListener('click', (e) => {
      const btn = e.target.closest('.view-visit-btn');
      if (btn) openVisitDetailModal(btn.dataset.visitId);
    });

    // Rewards controls
    document.getElementById('rewards-refresh-btn').addEventListener('click', renderRewards);

    document.getElementById('quick-redeem-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const codeInput = document.getElementById('quick-redeem-code');
      const code = codeInput.value.trim().toUpperCase();
      const visits = FarmStore.getAdminVisits();
      const match = visits.find((v) => v.reward && v.reward.code === code);
      if (!match) {
        showToast('해당 확인 코드의 방문 기록을 찾을 수 없습니다.', 'error');
        return;
      }
      const res = await FarmStore.redeemReward(match.id, code);
      if (!res.ok) {
        showToast(res.message, 'error');
        return;
      }
      codeInput.value = '';
      renderRewards();
      showToast(`${match.familyName} 선물 지급을 승인했습니다!`, 'success');
    });

    document.getElementById('rewards-table-body').addEventListener('click', async (e) => {
      const btn = e.target.closest('.redeem-btn');
      if (!btn) return;
      const res = await FarmStore.redeemReward(btn.dataset.visitId);
      if (!res.ok) {
        showToast(res.message, 'error');
        return;
      }
      renderRewards();
      showToast('선물 지급이 완료되었습니다!', 'success');
    });

    // Spots controls
    document.getElementById('add-spot-btn').addEventListener('click', () => openSpotModal(null));

    document.getElementById('spots-table-body').addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-spot-btn');
      if (editBtn) openSpotModal(editBtn.dataset.spotId);
      const qrBtn = e.target.closest('.print-qr-btn');
      if (qrBtn) openQRModal(qrBtn.dataset.spotId);
    });

    document.getElementById('spot-edit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await FarmStore.saveSpot({
        id: document.getElementById('spot-edit-id').value || null,
        name: document.getElementById('spot-edit-name').value,
        icon: document.getElementById('spot-edit-icon').value,
        sortOrder: document.getElementById('spot-edit-order').value,
        description: document.getElementById('spot-edit-desc').value,
        active: document.getElementById('spot-edit-active').checked,
      });
      if (!res.ok) {
        showToast(res.message, 'error');
        return;
      }
      document.getElementById('spot-form-modal').classList.add('hidden');
      renderSpots();
      showToast('체험 장소가 저장되었습니다.', 'success');
    });

    document.getElementById('qr-reissue-btn').addEventListener('click', async () => {
      if (!currentQRSpotId) return;
      const res = await FarmStore.reissueSpotQR(currentQRSpotId);
      if (res.ok) {
        openQRModal(currentQRSpotId);
        renderSpots();
        showToast('새 QR 코드가 발급되었고 기존 QR은 폐기되었습니다.', 'success');
      }
    });

    document.getElementById('qr-print-btn').addEventListener('click', () => {
      window.print();
    });

    // Close modals
    document.querySelectorAll('.modal-close-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.closest('.modal-backdrop').classList.add('hidden');
      });
    });

    // Cross-tab live sync
    window.addEventListener('storage', (e) => {
      if (e.key === 'farm_stamp_tour_db_v1') {
        renderActiveTab();
      }
    });
  }

  function init() {
    bindEvents();
    if (checkAuth()) {
      renderActiveTab();
      FarmStore.initCloudSync('admin', renderActiveTab);
    }
  }

  init();
})();
