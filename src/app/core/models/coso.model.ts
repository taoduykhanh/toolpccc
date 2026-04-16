import { HangNguyHiem } from './enums';

export interface CoSo {
  id: string;
  tenCoSo: string;
  tenVietTat?: string;
  maSoThue?: string;
  maSoCoSo?: string;

  diaChi: string;
  xaPhuong?: string;
  quanHuyen?: string;
  tinhThanh?: string;

  loaiHinhHoatDong?: string;
  nganhNghe?: string;
  dienTichXayDung?: number;
  dienTichSan?: number;
  soTang?: number;
  soTangHam?: number;
  chieuCaoCongTrinh?: number;
  soNguoiThuongXuyen?: number;
  soNguoiToiDa?: number;
  namXayDung?: number;
  namBatDauHoatDong?: number;

  hangNguyHiem?: HangNguyHiem;
  nhomCoSo?: string;
  loaiCoSoId?: string;
  thuocDienThamDuyet: boolean;
  thuocDienBaoHiemChayNo: boolean;
  thuocDienThanhLapDoi: boolean;

  nguoiDaiDien: string;
  chucVuNguoiDaiDien?: string;
  sdtNguoiDaiDien?: string;
  emailLienHe?: string;
  cccdNguoiDaiDien?: string;

  nguoiPhuTrachPCCC?: string;
  chucVuNguoiPhuTrach?: string;
  sdtNguoiPhuTrach?: string;
  quyetDinhPhanCongSo?: string;
  quyetDinhPhanCongNgay?: string;

  tenDoanhNghiep?: string;
  giayPhepKinhDoanhSo?: string;
  giayPhepKinhDoanhNgay?: string;

  ghiChu?: string;
  createdAt: string;
  updatedAt: string;
}

export function createEmptyCoSo(): CoSo {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    tenCoSo: '',
    diaChi: '',
    nguoiDaiDien: '',
    thuocDienThamDuyet: false,
    thuocDienBaoHiemChayNo: false,
    thuocDienThanhLapDoi: false,
    createdAt: now,
    updatedAt: now,
  };
}
