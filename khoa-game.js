/* Khóa game dùng chung: vuốt lùi, nút Back, kéo tải lại, đóng thẻ đều không văng ra ngay, mà hỏi "Thoát game à?" trước.
   Nạp sau tai-khoan.js rồi gọi KHOA.dat({ ... }), mục nào cũng bỏ trống được:
     nut: true        tự thêm nút thoát nổi ở góc trên bên trái (game chưa có nút thoát riêng)
     lui: hàm         game tự xử lý nút Back (đóng bảng đang mở...), trả về true nếu đã xử lý
     tam: hàm         dừng game lại khi bảng hỏi hiện lên
     loi: hàm         câu nhắc trong bảng hỏi, ví dụ ván đang chơi sẽ mất
     day, dangGhi     đẩy nốt phần chưa lưu, và cho biết còn đang ghi không
     xoay: hàm        trả về true khi game đang tự xoay ngang trên máy cầm dọc
   Tiệm Ăn Nhà Bắp có khóa và bảng hỏi riêng vẽ trong game, không dùng file này. */
(function () {
  var o = {}, roi = false, bang = null, truoc = null;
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

  function dong() { if (!bang) return; bang.remove(); bang = null; if (truoc && truoc.focus) truoc.focus(); }
  function thoat() { roi = true; TK.veMenu(o.day, o.dangGhi); }
  var KHOA = window.KHOA = {
    dat: function (x) {
      o = x || {}; if (!o.nut) return; var b = document.createElement('button'); b.id = 'nut-thoat'; b.setAttribute('aria-label', 'Thoát game'); b.onclick = KHOA.hoi;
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
