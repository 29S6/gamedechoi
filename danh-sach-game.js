/* Danh sách game trên menu. Thêm game mới:
   1. Bỏ game vào một thư mục riêng, ví dụ co-ca-ngua/index.html
   2. Bỏ ảnh bìa ngang (16:9, khoảng 640 x 360) vào thư mục anh/
   3. Chép một dòng bên dưới, sửa lại tên, lời giới thiệu, đường dẫn, ảnh, màu
   4. Trong game mới, ngay sau thẻ <body>, dán đoạn này để có tài khoản, nút thoát và khóa vuốt:
      <script src="../cau-hinh.js"></script><script src="../tai-khoan.js"></script><script src="../khoa-game.js"></script><script>TK.canVao(); KHOA.dat({ nut: true });</script>
   Muốn game mới lưu tiến trình lên Google thì còn phải nối phần lưu của riêng game đó. */
window.DANH_SACH_GAME = [
  { ten: 'Tiệm Ăn Nhà Bắp', loi: 'Từ quán cóc lên nhà lầu, tự nấu rồi làm ông chủ.', url: 'quan-an/index.html', anh: 'anh/quan-an.webp', mau: '#f2553d' },
  { ten: 'Ma Làng Phá Vườn', loi: 'Trồng cây giữ vườn, chặn đám ma làng.', url: 'giu-vuon/index.html', anh: 'anh/giu-vuon.webp', mau: '#2b9a5e' },
  { ten: 'Kho Game', loi: '8 trò giải trí: nối màu, xếp khối, ghép kẹo...', url: 'kho-game/index.html', anh: 'anh/kho-game.webp', mau: '#3d6fe8' }
];
