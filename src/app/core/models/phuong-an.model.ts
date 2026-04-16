export interface ThietBiPCCC {
  ten: string;
  soLuong: string;
  viTri?: string;
  tinhTrang?: string;
}

export interface TinhHuongGiaDinh {
  tenTinhHuong: string;
  thoiGian: string;
  moTaTinhHuong: string;
  phuongPhapBaoDong: string;
  phuongPhapChuaChay: string;
  phanCongLucLuong: string;
  huyDongBenNgoai?: string;
  chuYAnToan?: string;
}

export interface SoDienThoaiKhanCap {
  donVi: string;
  sdt: string;
}

export interface PhuongAnChuaChay {
  id: string;
  coSoId: string;
  soPhuongAn?: string;
  ngayBanHanh?: string;

  // A. Đặc điểm cơ sở
  viTriDiaLy?: string;
  giaoThongTiepCan?: string;
  nguonNuocChuaChay?: string;
  dacDiemKetCau?: string;
  tinhChatNguyHiem?: string;
  soNguoiThuongXuyen?: number;
  soNguoiCaNgay?: number;
  soNguoiCaDem?: number;

  // Lực lượng và thiết bị PCCC hiện có
  luongPCCCCoSo?: string;
  trangThietBi: ThietBiPCCC[];

  // B. Các tình huống giả định
  tinhHuongGiaDinh: TinhHuongGiaDinh[];

  // Các số điện thoại cần thông báo
  soDienThoaiKhanCap: SoDienThoaiKhanCap[];

  // Thực tập
  lichThucTap?: string;

  // Người ký
  nguoiBanHanh?: string;
  chucVuNguoiBanHanh?: string;

  createdAt: string;
  updatedAt: string;
}

export const TINH_HUONG_MAU: TinhHuongGiaDinh[] = [
  {
    tenTinhHuong: 'Tình huống cháy xảy ra trong giờ làm việc',
    thoiGian: 'Trong giờ làm việc (có đông người, đầy đủ lực lượng PCCC cơ sở)',
    moTaTinhHuong:
      'Giả định cháy xảy ra tại khu vực có nguy hiểm cháy nổ cao nhất của cơ sở, đám cháy phát triển nhanh do có nhiều chất cháy, khói lan rộng gây khó khăn cho việc thoát nạn.',
    phuongPhapBaoDong:
      'Người phát hiện hô hoán báo động, bấm nút báo cháy, gọi báo cho đội trưởng đội PCCC cơ sở. Đội trưởng báo động toàn cơ sở và gọi 114 cho lực lượng Cảnh sát PCCC và CNCH.',
    phuongPhapChuaChay:
      'Sử dụng bình chữa cháy tại chỗ dập đám cháy ngay từ khi mới phát sinh. Nếu đám cháy lớn, sử dụng hệ thống vòi chữa cháy vách tường, hệ thống chữa cháy tự động (nếu có). Đồng thời cắt nguồn điện khu vực cháy.',
    phanCongLucLuong:
      'Đội trưởng chỉ huy chung. Tổ chữa cháy trực tiếp dập lửa. Tổ hướng dẫn thoát nạn đưa người ra khỏi vùng nguy hiểm theo lối thoát đã được chỉ dẫn. Tổ bảo vệ chốt giữ tài sản và hướng dẫn xe chữa cháy tiếp cận.',
    huyDongBenNgoai:
      'Gọi 114 ngay khi phát hiện cháy. Phối hợp với lực lượng Cảnh sát PCCC khi đến hiện trường, báo cáo tình hình đám cháy, sơ đồ cơ sở, nguồn nước chữa cháy lân cận.',
    chuYAnToan:
      'Đảm bảo an toàn cho lực lượng chữa cháy (trang bị phương tiện cá nhân, không chữa cháy một mình khi đám cháy đã lan rộng). Ưu tiên cứu người trước khi cứu tài sản.',
  },
  {
    tenTinhHuong: 'Tình huống cháy xảy ra ngoài giờ làm việc',
    thoiGian: 'Ngoài giờ (buổi tối, nghỉ lễ - cơ sở chỉ có bảo vệ trực)',
    moTaTinhHuong:
      'Giả định cháy xảy ra khi cơ sở đang đóng cửa, chỉ có lực lượng bảo vệ trực. Đám cháy có khả năng phát triển nhanh do không được phát hiện sớm.',
    phuongPhapBaoDong:
      'Nhân viên bảo vệ phát hiện (qua đi tuần, hệ thống báo cháy tự động, camera giám sát) lập tức gọi 114, báo cho người đứng đầu cơ sở và đội trưởng đội PCCC cơ sở.',
    phuongPhapChuaChay:
      'Bảo vệ sử dụng bình chữa cháy tại chỗ nếu đám cháy mới phát sinh và trong khả năng xử lý. Nếu đám cháy lớn, ưu tiên gọi 114 và di tản ra khu vực an toàn, chờ lực lượng chữa cháy chuyên nghiệp.',
    phanCongLucLuong:
      'Bảo vệ trực tiếp xử lý ban đầu. Các thành viên đội PCCC cơ sở khi nhận tin nhanh chóng đến hiện trường hỗ trợ.',
    huyDongBenNgoai:
      'Gọi 114 là ưu tiên số một. Liên hệ công an khu vực, điện lực để cắt điện khu vực cháy.',
    chuYAnToan:
      'Bảo vệ không được chữa cháy một mình nếu đám cháy đã lan rộng. Ưu tiên báo động và an toàn cá nhân.',
  },
];

export const SDT_KHAN_CAP_MAU: SoDienThoaiKhanCap[] = [
  { donVi: 'Cảnh sát PCCC và CNCH', sdt: '114' },
  { donVi: 'Cảnh sát phản ứng nhanh', sdt: '113' },
  { donVi: 'Cấp cứu y tế', sdt: '115' },
  { donVi: 'Điện lực (cắt điện sự cố)', sdt: '' },
  { donVi: 'Công an phường/xã', sdt: '' },
  { donVi: 'UBND phường/xã', sdt: '' },
];

export const THIET_BI_MAU: ThietBiPCCC[] = [
  { ten: 'Bình chữa cháy bột ABC (MFZ4 / MFZL4)', soLuong: '', viTri: 'Bố trí theo từng khu vực' },
  { ten: 'Bình chữa cháy CO₂ (MT3 / MT5)', soLuong: '', viTri: 'Khu vực tủ điện, máy móc' },
  { ten: 'Họng chữa cháy vách tường (vòi + lăng)', soLuong: '', viTri: 'Trên các tầng, hành lang' },
  { ten: 'Hệ thống báo cháy tự động', soLuong: '1 hệ', viTri: 'Toàn cơ sở' },
  { ten: 'Đèn chiếu sáng sự cố', soLuong: '', viTri: 'Lối thoát nạn, cầu thang' },
  { ten: 'Biển chỉ dẫn thoát nạn (EXIT)', soLuong: '', viTri: 'Các lối thoát nạn' },
];
