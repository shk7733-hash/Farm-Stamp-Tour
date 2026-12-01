/**
 * Farm Stamp Tour - Shared Data Store (localStorage-backed)
 * Mirrors the Firestore schema in PRD Section 6:
 * spots, qr_tokens, visits, stamps, rewards, admins
 */
(function (global) {
  const STORAGE_KEY = 'farm_stamp_tour_db_v1';
  const SESSION_KEY = 'farm_stamp_tour_family_session_v1';
  const ADMIN_SESSION_KEY = 'farm_stamp_tour_admin_session_v1';

  function getKSTDateString(date = new Date()) {
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const kst = new Date(utc + 9 * 3600000);
    const y = kst.getFullYear();
    const m = String(kst.getMonth() + 1).padStart(2, '0');
    const d = String(kst.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function generateId(prefix) {
    const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}_${Date.now().toString(36)}_${rand}`;
  }

  function generateToken(spotId) {
    const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
    return `FARMQR:${spotId}:${rand}`;
  }

  function generateRewardCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `FARM-${code}`;
  }

  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return 'h_' + Math.abs(hash).toString(16);
  }

  function createSeedDatabase() {
    const today = getKSTDateString();
    const now = Date.now();

    const spots = [
      { id: 's01', name: '환영존', icon: 'chick', active: true, sortOrder: 1, description: '노란 병아리가 반겨주는 농장 입구 꽃밭', createdAt: now - 86400000 * 5 },
      { id: 's02', name: '토끼 체험장', icon: 'rabbit', active: true, sortOrder: 2, description: '아기 토끼에게 당근을 주는 포근한 우리', createdAt: now - 86400000 * 5 },
      { id: 's03', name: '채소 밭', icon: 'pig', active: true, sortOrder: 3, description: '아기 돼지와 싱싱한 채소를 구경하는 밭', createdAt: now - 86400000 * 5 },
      { id: 's04', name: '과일 정원', icon: 'calf', active: true, sortOrder: 4, description: '송아지와 달콤한 사과를 만나는 정원', createdAt: now - 86400000 * 5 },
      { id: 's05', name: '포토존', icon: 'sheep', active: true, sortOrder: 5, description: '아기 양과 추억 사진을 남기는 언덕', createdAt: now - 86400000 * 5 },
    ];

    const qr_tokens = spots.map((s) => {
      const token = `FARMQR:${s.id}:DEMO2026`;
      return {
        id: generateId('qt'),
        spotId: s.id,
        token,
        tokenHash: simpleHash(token),
        active: true,
        expiresAt: null,
        createdAt: now - 86400000 * 5,
      };
    });

    // Sample visits for today so Admin Dashboard shows meaningful initial stats
    const visits = [
      {
        id: 'v_demo_1',
        familyName: '햇살 가족',
        ownerUid: 'uid_demo_1',
        visitDate: today,
        requiredSpotIds: ['s01', 's02', 's03', 's04', 's05'],
        status: 'redeemed',
        createdAt: now - 3600000 * 3,
        completedAt: now - 3600000 * 2,
        requestId: 'req_demo_1',
      },
      {
        id: 'v_demo_2',
        familyName: '도토리 가족',
        ownerUid: 'uid_demo_2',
        visitDate: today,
        requiredSpotIds: ['s01', 's02', 's03', 's04', 's05'],
        status: 'complete',
        createdAt: now - 3600000 * 2,
        completedAt: now - 1800000,
        requestId: 'req_demo_2',
      },
      {
        id: 'v_demo_3',
        familyName: '행복 가족',
        ownerUid: 'uid_demo_3',
        visitDate: today,
        requiredSpotIds: ['s01', 's02', 's03', 's04', 's05'],
        status: 'in_progress',
        createdAt: now - 2400000,
        completedAt: null,
        requestId: 'req_demo_3',
      },
    ];

    const stamps = [
      // v_demo_1: all 5
      ...spots.map((s, idx) => ({
        id: `v_demo_1_${s.id}`,
        visitId: 'v_demo_1',
        spotId: s.id,
        spotName: s.name,
        ownerUid: 'uid_demo_1',
        earnedDate: today,
        earnedAt: now - 3600000 * 3 + idx * 600000,
      })),
      // v_demo_2: all 5
      ...spots.map((s, idx) => ({
        id: `v_demo_2_${s.id}`,
        visitId: 'v_demo_2',
        spotId: s.id,
        spotName: s.name,
        ownerUid: 'uid_demo_2',
        earnedDate: today,
        earnedAt: now - 3600000 * 2 + idx * 300000,
      })),
      // v_demo_3: 3 spots
      ...spots.slice(0, 3).map((s, idx) => ({
        id: `v_demo_3_${s.id}`,
        visitId: 'v_demo_3',
        spotId: s.id,
        spotName: s.name,
        ownerUid: 'uid_demo_3',
        earnedDate: today,
        earnedAt: now - 2400000 + idx * 400000,
      })),
    ];

    const rewards = [
      {
        visitId: 'v_demo_1',
        code: 'FARM-SUN101',
        codeHash: simpleHash('FARM-SUN101'),
        status: 'redeemed',
        issuedAt: now - 3600000 * 2,
        redeemedAt: now - 3600000 * 1.5,
        redeemedBy: 'admin@farm.com',
      },
      {
        visitId: 'v_demo_2',
        code: 'FARM-ACORN2',
        codeHash: simpleHash('FARM-ACORN2'),
        status: 'eligible',
        issuedAt: now - 1800000,
        redeemedAt: null,
        redeemedBy: null,
      },
    ];

    return { spots, qr_tokens, visits, stamps, rewards };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedDatabase();
        saveDB(seed);
        return seed;
      }
      return JSON.parse(raw);
    } catch (e) {
      const seed = createSeedDatabase();
      saveDB(seed);
      return seed;
    }
  }

  function saveDB(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  // Family Session
  function getFamilySession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setFamilySession(session) {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  // Admin Session
  function getAdminSession() {
    try {
      const raw = localStorage.getItem(ADMIN_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setAdminSession(session) {
    if (session) {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  }

  // API Methods
  const Store = {
    getKSTDateString,

    getSpots(includeInactive = false) {
      const db = loadDB();
      return db.spots
        .filter((s) => includeInactive || s.active)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    },

    getVisitById(visitId) {
      const db = loadDB();
      return db.visits.find((v) => v.id === visitId) || null;
    },

    getCurrentFamilyVisit() {
      const session = getFamilySession();
      if (!session || !session.visitId) return null;
      const visit = this.getVisitById(session.visitId);
      if (!visit || visit.ownerUid !== session.uid) return null;
      return visit;
    },

    getVisitStamps(visitId) {
      const db = loadDB();
      return db.stamps.filter((st) => st.visitId === visitId);
    },

    getVisitReward(visitId) {
      const db = loadDB();
      return db.rewards.find((r) => r.visitId === visitId) || null;
    },

    getVisitSpots(visit) {
      const db = loadDB();
      const map = new Map(db.spots.map((s) => [s.id, s]));
      return (visit.requiredSpotIds || [])
        .map((id) => map.get(id))
        .filter(Boolean)
        .sort((a, b) => a.sortOrder - b.sortOrder);
    },

    startVisit(rawFamilyName, requestId) {
      const name = (rawFamilyName || '').trim();
      if (name.length < 1 || name.length > 20) {
        return { ok: false, error: 'INVALID_NAME', message: '가족 이름을 1~20자로 입력해 주세요.' };
      }

      const db = loadDB();
      // Prevent duplicate creation from rapid double-clicks with same requestId
      if (requestId) {
        const existing = db.visits.find((v) => v.requestId === requestId);
        if (existing) {
          return { ok: true, visit: existing };
        }
      }

      const activeSpots = db.spots.filter((s) => s.active).sort((a, b) => a.sortOrder - b.sortOrder);
      if (activeSpots.length === 0) {
        return { ok: false, error: 'NO_SPOTS', message: '현재 운영 중인 체험 장소가 없습니다.' };
      }

      const session = getFamilySession();
      const uid = session && session.uid ? session.uid : generateId('uid');
      const visitId = generateId('v');
      const visit = {
        id: visitId,
        familyName: name,
        ownerUid: uid,
        visitDate: getKSTDateString(),
        requiredSpotIds: activeSpots.map((s) => s.id),
        status: 'in_progress',
        createdAt: Date.now(),
        completedAt: null,
        requestId: requestId || generateId('req'),
      };

      db.visits.push(visit);
      saveDB(db);
      setFamilySession({ uid, visitId });
      return { ok: true, visit };
    },

    clearFamilyVisit() {
      const session = getFamilySession();
      if (session && session.uid) {
        setFamilySession({ uid: session.uid, visitId: null });
      } else {
        setFamilySession(null);
      }
    },

    scanQR(visitId, qrText) {
      const db = loadDB();
      const session = getFamilySession();
      const visit = db.visits.find((v) => v.id === visitId);
      if (!visit || !session || visit.ownerUid !== session.uid) {
        return { ok: false, error: 'UNAUTHORIZED', message: '방문 정보를 확인할 수 없어요.' };
      }

      const cleaned = (qrText || '').trim();
      const tokenHash = simpleHash(cleaned);
      const tokenObj = db.qr_tokens.find((t) => t.tokenHash === tokenHash && t.active);

      if (!tokenObj) {
        return { ok: false, error: 'INVALID_QR', message: '우리 농장의 유효한 QR인지 확인해 주세요!' };
      }

      if (tokenObj.expiresAt && Date.now() > tokenObj.expiresAt) {
        return { ok: false, error: 'EXPIRED_QR', message: '만료된 QR 코드예요. 직원에게 문의해 주세요.' };
      }

      if (!visit.requiredSpotIds.includes(tokenObj.spotId)) {
        return { ok: false, error: 'NOT_REQUIRED_SPOT', message: '이번 투어에 포함된 장소가 아니에요.' };
      }

      const spot = db.spots.find((s) => s.id === tokenObj.spotId);
      if (!spot) {
        return { ok: false, error: 'SPOT_NOT_FOUND', message: '장소 정보를 찾을 수 없어요.' };
      }

      const stampId = `${visit.id}_${spot.id}`;
      const existingStamp = db.stamps.find((st) => st.id === stampId);
      if (existingStamp) {
        return { ok: false, error: 'DUPLICATE_STAMP', spot, message: `${spot.name} 스탬프는 이미 모았어요!` };
      }

      const newStamp = {
        id: stampId,
        visitId: visit.id,
        spotId: spot.id,
        spotName: spot.name,
        ownerUid: visit.ownerUid,
        earnedDate: getKSTDateString(),
        earnedAt: Date.now(),
      };
      db.stamps.push(newStamp);

      const visitStamps = db.stamps.filter((st) => st.visitId === visit.id);
      let justCompleted = false;
      let reward = db.rewards.find((r) => r.visitId === visit.id) || null;

      if (visitStamps.length >= visit.requiredSpotIds.length && visit.status === 'in_progress') {
        visit.status = 'complete';
        visit.completedAt = Date.now();
        justCompleted = true;

        if (!reward) {
          const code = generateRewardCode();
          reward = {
            visitId: visit.id,
            code,
            codeHash: simpleHash(code),
            status: 'eligible',
            issuedAt: Date.now(),
            redeemedAt: null,
            redeemedBy: null,
          };
          db.rewards.push(reward);
        }
      }

      saveDB(db);
      return {
        ok: true,
        stamp: newStamp,
        spot,
        earnedCount: visitStamps.length,
        totalCount: visit.requiredSpotIds.length,
        justCompleted,
        reward,
      };
    },

    // Admin Auth
    loginAdmin(email, password) {
      const e = (email || '').trim().toLowerCase();
      const p = password || '';
      if ((e === 'admin@farm.com' && p === 'farm1234') || e === 'demo-google@farm.com') {
        const session = { uid: 'admin_1', email: e, role: 'admin', loggedInAt: Date.now() };
        setAdminSession(session);
        return { ok: true, admin: session };
      }
      return { ok: false, message: '관리자 계정 정보가 올바르지 않습니다. (예: admin@farm.com / farm1234)' };
    },

    logoutAdmin() {
      setAdminSession(null);
    },

    getAdminSession,

    // Admin Dashboard & Queries
    getAdminDashboard(dateStr) {
      const db = loadDB();
      const targetDate = dateStr || getKSTDateString();
      const visits = db.visits.filter((v) => v.visitDate === targetDate);
      const visitIds = new Set(visits.map((v) => v.id));

      const completedCount = visits.filter((v) => v.status === 'complete' || v.status === 'redeemed').length;
      const redeemedCount = visits.filter((v) => v.status === 'redeemed').length;

      const stampsForDate = db.stamps.filter((st) => visitIds.has(st.visitId));
      const spotCounts = new Map();
      db.spots.forEach((s) => spotCounts.set(s.id, { spotId: s.id, name: s.name, icon: s.icon, count: 0 }));

      stampsForDate.forEach((st) => {
        if (!spotCounts.has(st.spotId)) {
          spotCounts.set(st.spotId, { spotId: st.spotId, name: st.spotName, icon: 'chick', count: 0 });
        }
        spotCounts.get(st.spotId).count += 1;
      });

      const spotStats = Array.from(spotCounts.values()).sort((a, b) => b.count - a.count);
      // Assign shared ranks for ties
      let currentRank = 1;
      spotStats.forEach((item, idx) => {
        if (idx > 0 && item.count < spotStats[idx - 1].count) {
          currentRank = idx + 1;
        }
        item.rank = currentRank;
      });

      return {
        date: targetDate,
        totalVisits: visits.length,
        completedCount,
        redeemedCount,
        totalStamps: stampsForDate.length,
        spotStats,
      };
    },

    getAdminVisits(dateStr) {
      const db = loadDB();
      const visits = dateStr ? db.visits.filter((v) => v.visitDate === dateStr) : db.visits;
      return visits
        .map((v) => {
          const stamps = db.stamps.filter((st) => st.visitId === v.id);
          const reward = db.rewards.find((r) => r.visitId === v.id) || null;
          return {
            ...v,
            earnedCount: stamps.length,
            totalCount: v.requiredSpotIds.length,
            stamps,
            reward,
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt);
    },

    redeemReward(visitId, inputCode) {
      const admin = getAdminSession();
      if (!admin) {
        return { ok: false, message: '관리자 인증이 필요합니다.' };
      }
      const db = loadDB();
      const visit = db.visits.find((v) => v.id === visitId);
      if (!visit) {
        return { ok: false, message: '방문 기록을 찾을 수 없습니다.' };
      }
      if (visit.status === 'in_progress') {
        return { ok: false, message: '아직 모든 스탬프를 모으지 않은 가족입니다.' };
      }
      if (visit.status === 'redeemed') {
        return { ok: false, message: '이미 선물이 지급된 방문입니다. (중복 지급 차단)' };
      }
      const reward = db.rewards.find((r) => r.visitId === visitId);
      if (!reward || reward.status === 'redeemed') {
        return { ok: false, message: '이미 선물이 지급되었거나 지급 자격이 없습니다.' };
      }
      if (inputCode !== undefined && inputCode !== null && inputCode.trim() !== '') {
        if (simpleHash(inputCode.trim().toUpperCase()) !== reward.codeHash) {
          return { ok: false, message: '선물 확인 코드가 일치하지 않습니다.' };
        }
      }

      reward.status = 'redeemed';
      reward.redeemedAt = Date.now();
      reward.redeemedBy = admin.email;
      visit.status = 'redeemed';
      saveDB(db);
      return { ok: true, reward, visit };
    },

    // Spot & QR Management
    getAllSpotsWithQR() {
      const db = loadDB();
      return db.spots
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((s) => {
          const activeToken = db.qr_tokens.find((t) => t.spotId === s.id && t.active) || null;
          return { ...s, activeToken };
        });
    },

    saveSpot({ id, name, icon, sortOrder, active, description }) {
      const admin = getAdminSession();
      if (!admin) return { ok: false, message: '관리자 인증이 필요합니다.' };
      const trimmed = (name || '').trim();
      if (!trimmed) return { ok: false, message: '장소명을 입력해 주세요.' };

      const db = loadDB();
      if (id) {
        const spot = db.spots.find((s) => s.id === id);
        if (!spot) return { ok: false, message: '장소를 찾을 수 없습니다.' };
        spot.name = trimmed;
        spot.icon = icon || spot.icon;
        spot.sortOrder = Number(sortOrder) || spot.sortOrder;
        spot.active = Boolean(active);
        spot.description = (description || '').trim();
        saveDB(db);
        return { ok: true, spot };
      } else {
        const newId = 's' + String(db.spots.length + 1).padStart(2, '0') + '_' + Math.random().toString(36).slice(2, 5);
        const spot = {
          id: newId,
          name: trimmed,
          icon: icon || 'chick',
          active: active !== undefined ? Boolean(active) : true,
          sortOrder: Number(sortOrder) || db.spots.length + 1,
          description: (description || '').trim() || '즐거운 농장 체험 장소',
          createdAt: Date.now(),
        };
        db.spots.push(spot);
        const token = generateToken(newId);
        db.qr_tokens.push({
          id: generateId('qt'),
          spotId: newId,
          token,
          tokenHash: simpleHash(token),
          active: true,
          expiresAt: null,
          createdAt: Date.now(),
        });
        saveDB(db);
        return { ok: true, spot };
      }
    },

    reissueSpotQR(spotId) {
      const admin = getAdminSession();
      if (!admin) return { ok: false, message: '관리자 인증이 필요합니다.' };
      const db = loadDB();
      const spot = db.spots.find((s) => s.id === spotId);
      if (!spot) return { ok: false, message: '장소를 찾을 수 없습니다.' };

      // Deactivate old tokens
      db.qr_tokens.forEach((t) => {
        if (t.spotId === spotId && t.active) {
          t.active = false;
        }
      });

      const token = generateToken(spotId);
      const newToken = {
        id: generateId('qt'),
        spotId,
        token,
        tokenHash: simpleHash(token),
        active: true,
        expiresAt: null,
        createdAt: Date.now(),
      };
      db.qr_tokens.push(newToken);
      saveDB(db);
      return { ok: true, token: newToken };
    },

    exportStatsCSV(dateStr) {
      const stats = this.getAdminDashboard(dateStr);
      const rows = [
        ['날짜', '방문 가족 수', '완료 가족 수', '선물 지급 수', '총 스탬프 수'],
        [stats.date, stats.totalVisits, stats.completedCount, stats.redeemedCount, stats.totalStamps],
        [],
        ['순위', '체험 장소', '획득 스탬프 수'],
        ...stats.spotStats.map((s) => [s.rank, s.name, s.count]),
      ];
      return '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    },
  };

  global.FarmStore = Store;
})(window);
