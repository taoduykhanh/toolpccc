export interface BaoCaoPC04 {
  id: string;
  coSoId: string;
  kyBaoCao: 'SAU_THANG_DAU' | 'SAU_THANG_CUOI' | 'NAM';
  nam: number;
  tuNgay?: string;
  denNgay?: string;

  // Tình hình hoạt động PCCC
  soLuotKiemTraNoiBo?: number;
  soLuotHuanLuyen?: number;
  soNguoiDuocHuanLuyen?: number;
  soLuotDienTap?: number;

  // Sự cố
  soVuChay?: number;
  thietHaiNguoi?: string;
  thietHaiTaiSan?: string;

  // Trang thiết bị
  soBinhChuaChay?: number;
  soHongHoc?: number;
  soDaBaoDuong?: number;

  // Kết luận / kiến nghị
  danhGiaChung?: string;
  khoKhan?: string;
  kienNghi?: string;
  ngayLapBaoCao?: string;
  nguoiLapBaoCao?: string;
  createdAt: string;
  updatedAt: string;
}
