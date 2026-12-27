/* File dùng chung cho menu và các game, gồm 4 phần: cấu hình Firebase, danh sách game, tài khoản, khóa thoát game. */

/* Cấu hình Firebase của web (dự án gamedechoi). Để công khai được, dữ liệu do firestore.rules bảo vệ. */
window.CAU_HINH_FIREBASE = {
  apiKey: 'AIzaSyDaJB5c4gL25uxYV6uT9-t6f0nSNW8zNIE',
  authDomain: 'gamedechoi.firebaseapp.com',
  projectId: 'gamedechoi',
  appId: '1:769140289421:web:c7b457f464ea487b1717c4'
};

/* Danh sách game trên menu, mỗi game một hòn đảo. Thêm game mới KHÔNG phải sửa trang đăng nhập (đọc HUONG-DAN.md):
   1. Bỏ game vào một thư mục riêng, ví dụ co-ca-ngua/index.html
   2. Thêm một dòng bên dưới: ten, loi (giới thiệu ngắn), url, hinh (tranh trên đảo, bỏ trống thì đảo cắm cờ). Ví dụ:
      { ten: 'Cờ Cá Ngựa', loi: 'Đổ xí ngầu về chuồng', url: 'co-ca-ngua/index.html', hinh: ['..nn..', '.nnnn.', 'nnknn.', '..nnn.', '.nnnnn'] }
      Mỗi chữ là một ô màu: t trắng, k đen, g xám, d đỏ, c cam, v vàng, x xanh lá, b xanh biển, m tím, h hồng, n nâu, a màu da. Dấu chấm là trống
   3. Trong game mới, ngay sau thẻ <body>, dán đoạn này để có tài khoản, nút thoát và khóa vuốt:
      <script src="../chung.js"></script><script>TK.canVao(); KHOA.dat({ nut: true });</script>
   Quá 3 game thì menu tự chia trang. */
window.DANH_SACH_GAME = [
  { ten: 'Tiệm Ăn Nhà Bắp', loi: 'Từ quán cóc lên nhà lầu', url: 'quan-an/index.html', dao: 'quan' },
  { ten: 'Ma Làng Phá Vườn', loi: 'Trồng cây chặn ma làng', url: 'giu-vuon/index.html', dao: 'vuon' },
  { ten: 'Kho Game', loi: '8 trò giải trí', url: 'kho-game/index.html', dao: 'khoi' }
];

/* Tài khoản dùng chung cho menu và cả ba game.
   Menu là nơi duy nhất đăng nhập. Game chỉ đọc TK, chưa chọn kiểu chơi thì bị đưa về menu.
   Trên mạng mỗi người một tài liệu quan/{uid}, mỗi game một ngăn: data.tiemannhabap, data.giuvuon, data.khogame. */
(function () {
  var CFG = window.CAU_HINH_FIREBASE || {}, SDK = 'https://www.gstatic.com/firebasejs/10.14.1/', O = 'nhabap:tk';
  var goc = new URL('./', document.currentScript.src).href, may = null, ref = null;
  /* cất game vào máy để mất mạng vẫn mở được, xem sw.js */
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(goc + 'sw.js').catch(function () {});
  function doc(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function viet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var TK = window.TK = {
    che: '', uid: '', ten: '', anh: '', goc: goc, sanSang: false,
    /* các ô lưu của Kho Game, tính theo từng tài khoản */
    KHO: ['sugarpop_v2_progress', 'off_blocks_best', 'off_flow_level', 'off_flow_max', 'off_nuts_level', 'off_nuts_max', 'off_onet_level', 'off_onet_max', 'off_shikaku_level', 'off_shikaku_max', 'off_tapmatch_level', 'off_tapmatch_max'],
    /* tối thiểu bao lâu mới ghi lên mạng một lần, để vừa gói Firebase miễn phí */
    GIAN: 20000,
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

/* Khóa game dùng chung: vuốt lùi, nút Back, kéo tải lại, đóng thẻ đều không văng ra ngay, mà hỏi "Thoát game à?" trước.
   Game gọi KHOA.dat({ ... }), mục nào cũng bỏ trống được:
     nut: true        tự thêm nút thoát nổi ở góc trên bên trái (game chưa có nút thoát riêng)
     lui: hàm         game tự xử lý nút Back (đóng bảng đang mở...), trả về true nếu đã xử lý
     tam: hàm         dừng game lại khi bảng hỏi hiện lên
     loi: hàm         câu nhắc trong bảng hỏi, ví dụ ván đang chơi sẽ mất
     day, dangGhi     đẩy nốt phần chưa lưu, và cho biết còn đang ghi không
     xoay: hàm        trả về true khi game đang tự xoay ngang trên máy cầm dọc
   Tiệm Ăn Nhà Bắp có khóa và bảng hỏi riêng vẽ trong game, không gọi phần này. */
(function () {
  var o = {}, roi = false, bang = null, truoc = null;
  /* Menu và Tiệm Ăn cũng nạp file này mà không gọi KHOA.dat, nên chỉ gắn khóa khi được gọi */
  function gan() {
  if (gan.roi) return; gan.roi = true;
  /* Chèn một nấc giả vào lịch sử trang: vuốt lùi chỉ rơi về nấc dưới, vẫn đứng trong game */
  function chen() { if (roi || history.state && history.state.mq) return; try { history.pushState({ mq: 1 }, ''); } catch (e) {} }
  addEventListener('pointerup', chen, true); addEventListener('keydown', chen, true);
  addEventListener('popstate', function (e) { if (roi || e.state && e.state.mq) return; chen(); if (bang) return; if (!(o.lui && o.lui())) KHOA.hoi(); });
  addEventListener('beforeunload', function (e) { if (roi || window.__taiLai) return; e.preventDefault(); e.returnValue = ''; });
  /* iPhone: chặn vuốt từ mép màn hình */
  document.addEventListener('touchstart', function (e) { var x = e.touches[0] && e.touches[0].clientX, t = e.target; if (e.cancelable && (x < 20 || x > innerWidth - 20) && !(t.closest && t.closest('button,a,input'))) e.preventDefault(); }, { passive: false });

  /* khung giấy, nút xanh đỏ viền đen kiểu pixel, giống menu và các game */
  var css = document.createElement('style'); css.textContent = '@import url("https://fonts.googleapis.com/css2?family=Noto+Sans:wght@800&display=swap");html,body{overscroll-behavior:none}' +
    '#khoa{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:#10183c99;font:800 16px/1.45 "Noto Sans",system-ui,sans-serif;color:#4a2434;touch-action:none}' +
    '#khoa>div{width:min(360px,calc(100vmin - 32px));box-sizing:border-box;padding:20px;background:#f4dcac;border:3px solid #1e1228;box-shadow:inset 0 4px #fff0c8,inset 0 -5px #c08058}#khoa.xoay>div{transform:rotate(90deg)}' +
    '#khoa b{display:block;font-size:24px;line-height:1.25;margin-bottom:6px;text-align:center;color:#a82440}#khoa p{margin:0 0 18px;text-align:center}#khoa span{display:flex;gap:12px}' +
    '#khoa button,#nut-thoat{border:3px solid #1e1228;border-radius:0;color:#fff;background:#d03c44;box-shadow:inset 0 3px #f89088,inset 0 -5px #8c2438;cursor:pointer}' +
    '#khoa button{flex:1;min-height:50px;font:inherit;font-size:17px;text-shadow:2px 0 #1e1228,-2px 0 #1e1228,0 2px #1e1228,0 -2px #1e1228,1px 1px #1e1228,-1px -1px #1e1228,1px -1px #1e1228,-1px 1px #1e1228}#khoa button.o{background:#48a848;box-shadow:inset 0 3px #a8e878,inset 0 -5px #207050}' +
    '#khoa button:active,#nut-thoat:active{transform:translateY(2px)}#khoa button:focus-visible,#nut-thoat:focus-visible{outline:3px solid #fff;outline-offset:0}' +
    '#nut-thoat{position:fixed;z-index:9999;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));width:44px;height:44px;padding:0;display:grid;place-items:center}';
  document.head.appendChild(css);
  }

  function dong() { if (!bang) return; bang.remove(); bang = null; if (truoc && truoc.focus) truoc.focus(); }
  function thoat() { roi = true; TK.veMenu(o.day, o.dangGhi); }
  var KHOA = window.KHOA = {
    dat: function (x) {
      o = x || {}; gan(); if (!o.nut) return; var b = document.createElement('button'); b.id = 'nut-thoat'; b.setAttribute('aria-label', 'Thoát game'); b.onclick = KHOA.hoi;
      b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M10 4H4v16h6M9 12h10M14 6.500l5.500 5.500-5.500 5.500"/></svg>'; document.body.appendChild(b);
    },
    hoi: function () {
      if (bang || roi) return; if (o.tam) o.tam(); truoc = document.activeElement; bang = document.createElement('div'); bang.id = 'khoa'; if (o.xoay && o.xoay()) bang.className = 'xoay';
      bang.innerHTML = '<div role="alertdialog" aria-modal="true" aria-labelledby="khoa-t" aria-describedby="khoa-p"><b id="khoa-t">Thoát game à?</b><p id="khoa-p"></p><span><button>Thoát</button><button class="o">Ở lại chơi</button></span></div>';
      bang.querySelector('p').textContent = o.loi && o.loi() || 'Bạn sẽ về menu chính để chọn game.'; var n = bang.querySelectorAll('button'); n[0].onclick = function () { n[0].textContent = 'Đang lưu...'; n[0].disabled = n[1].disabled = true; thoat(); }; n[1].onclick = dong;
      /* phím và cú chạm trong bảng không lọt xuống game */
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click'].forEach(function (k) { bang.addEventListener(k, function (e) { e.stopPropagation(); }); });
      bang.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape' && !roi) dong(); if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === n[1] ? n[0] : n[1]).focus(); } });
      document.body.appendChild(bang); n[1].focus();
    },
    thoat: thoat
  };
})();
