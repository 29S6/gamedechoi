/* Tài khoản dùng chung cho menu và cả ba game. Nạp sau cau-hinh.js.
   Menu là nơi duy nhất đăng nhập. Game chỉ đọc TK, chưa chọn kiểu chơi thì bị đưa về menu.
   Trên mạng mỗi người một tài liệu quan/{uid}, mỗi game một ngăn: data.tiemannhabap, data.giuvuon, data.khogame. */
(function () {
  var CFG = window.CAU_HINH_FIREBASE || {}, SDK = 'https://www.gstatic.com/firebasejs/10.14.1/', O = 'nhabap:tk';
  var goc = new URL('./', document.currentScript.src).href, may = null, ref = null;
  function doc(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function viet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var TK = window.TK = {
    che: '', uid: '', ten: '', anh: '', goc: goc, sanSang: false,
    /* các ô lưu của Kho Game, tính theo từng tài khoản */
    KHO: ['sugarpop_v2_progress', 'off_blocks_best', 'off_flow_level', 'off_flow_max', 'off_nuts_level', 'off_nuts_max', 'off_onet_level', 'off_onet_max', 'off_shikaku_level', 'off_shikaku_max', 'off_tapmatch_level', 'off_tapmatch_max'],
    /* tối thiểu bao lâu mới ghi lên mạng một lần, để vừa gói Firebase miễn phí */
    GIAN: 45000,
    cho: function (luc) { return Math.max(1500, TK.GIAN - (Date.now() - luc)); }
  };
  function doi(o) { TK.che = o.che; TK.uid = o.uid || ''; TK.ten = o.ten || ''; TK.anh = o.anh || ''; ref = null; }
  try { var o = JSON.parse(doc(O) || 'null'); if (o && (o.che === 'khach' || o.che === 'google' && /^[\w-]{6,128}$/.test(o.uid))) doi(o); } catch (e) {}
  function luu(o) { doi(o); viet(O, JSON.stringify(o)); }

  function nap(f) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = SDK + f; e.onload = ok; e.onerror = function () { e.remove(); no(new Error('không tải được Firebase')); }; document.head.appendChild(e); }); }
  /* nạp Firebase, trả về người đang đăng nhập (hoặc null) */
  TK.san = function () {
    return may || (may = nap('firebase-app-compat.js').then(function () { return Promise.all([nap('firebase-auth-compat.js'), nap('firebase-firestore-compat.js')]); }).then(function () {
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      return new Promise(function (ok) { var bo = firebase.auth().onAuthStateChanged(function (u) { setTimeout(function () { bo(); }); ok(u); }); });
    }).then(function (u) { TK.sanSang = true; return u; }, function (e) { may = null; throw e; }));
  };
  /* tài liệu của người đang chơi */
  TK.taiLieu = function () {
    if (ref) return Promise.resolve(ref);
    return TK.san().then(function () { var u = firebase.auth().currentUser; if (TK.che !== 'google' || !u || u.uid !== TK.uid) { TK.het = true; throw new Error('hết phiên đăng nhập'); } return (ref = firebase.firestore().collection('quan').doc(u.uid)); });
  };
  function nhan(u) { luu({ che: 'google', uid: u.uid, ten: (u.displayName || (u.email || '').split('@')[0] || 'bạn').slice(0, 24), anh: u.photoURL || '' }); TK.het = false; return TK; }
  /* phải gọi ngay trong cú bấm, không thì trình duyệt chặn cửa sổ Google. Nghe cả tin báo của Firebase, vì có máy cửa sổ đăng nhập không trả lời về */
  TK.vao = function () {
    var g = new firebase.auth.GoogleAuthProvider(), A = firebase.auth(), bo; g.setCustomParameters({ prompt: 'select_account' });
    var nghe = new Promise(function (ok) { var dau = A.currentUser && A.currentUser.uid; bo = A.onAuthStateChanged(function (u) { if (u && u.uid !== dau) ok(u); }); });
    return Promise.race([A.signInWithPopup(g).then(function (r) { return r.user; }), nghe]).then(function (u) { bo(); return nhan(u); }, function (e) { bo(); throw e; });
  };
  TK.khach = function () { luu({ che: 'khach' }); };
  /* đăng xuất: tiến trình của tài khoản vẫn nằm trên mạng và trong ô riêng của máy này */
  TK.ra = function () { function xoa() { doi({ che: '' }); try { localStorage.removeItem(O); } catch (e) {} } return TK.san().then(function () { return firebase.auth().signOut(); }).then(xoa, xoa); };

  /* Về menu. day(): đẩy nốt phần chưa lưu, ban(): còn đang ghi không. Chờ tối đa 2,5 giây; ghi không kịp thì lần sau mở game trên máy này sẽ ghi tiếp */
  TK.veMenu = function (day, ban) {
    var han = Date.now() + 2500; if (TK.uid && navigator.onLine && day) day();
    /* vào từ menu thì lùi lịch sử về đúng menu, để nút Back không nhảy ngược lại game. Có nấc giả (mq, gamesGuard) thì lùi hai nấc */
    function di() { window.__taiLai = 1; var r = document.referrer, s = history.state; if (r !== goc && r !== goc + 'index.html') return location.replace(goc + 'index.html'); setTimeout(function () { location.replace(goc + 'index.html'); }, 900); history.go(s && (s.mq || s.gamesGuard) ? -2 : -1); }
    (function xem() { if (TK.uid && ban && ban() && Date.now() < han) return setTimeout(xem, 80); di(); })();
  };
  /* game gọi lúc mở: chưa chọn khách hay Google thì về menu */
  TK.canVao = function () { if (TK.che) return true; window.__taiLai = 1; location.replace(goc + 'index.html'); return false; };
})();
