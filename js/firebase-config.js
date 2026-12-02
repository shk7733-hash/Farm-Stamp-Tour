/**
 * Firebase Initialization (Compat SDK for static HTML/JS hosting)
 */
(function (global) {
  const firebaseConfig = {
    apiKey: "AIzaSyAmvRyguj1NXQlH370ohwJUYyI-JCW79hw",
    authDomain: "farm-stamp-tour.firebaseapp.com",
    projectId: "farm-stamp-tour",
    storageBucket: "farm-stamp-tour.firebasestorage.app",
    messagingSenderId: "538402054322",
    appId: "1:538402054322:web:24db840c2d7f1958caa9ab"
  };

  let app = null;
  let auth = null;
  let db = null;

  if (typeof global.firebase !== 'undefined') {
    try {
      app = global.firebase.apps.length
        ? global.firebase.app()
        : global.firebase.initializeApp(firebaseConfig);
      auth = global.firebase.auth();
      db = global.firebase.firestore();
    } catch (err) {
      console.warn('[Firebase] 초기화 실패, 로컬 저장소 모드로 동작합니다:', err);
    }
  }

  global.FarmFirebase = {
    app,
    auth,
    db,
    isAvailable: Boolean(app && auth && db),
  };
})(window);
