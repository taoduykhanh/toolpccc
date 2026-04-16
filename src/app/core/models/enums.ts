export enum LoaiTaiLieu {
  GCN_THAM_DUYET = 'GCN_THAM_DUYET',
  VB_NGHIEM_THU = 'VB_NGHIEM_THU',
  GCN_BAO_HIEM = 'GCN_BAO_HIEM',
  BAN_VE_HOAN_CONG = 'BAN_VE_HOAN_CONG',
  TB_XAC_MINH_VU_CHAY = 'TB_XAC_MINH_VU_CHAY',
  BB_KIEM_TRA = 'BB_KIEM_TRA',
  BB_VI_PHAM = 'BB_VI_PHAM',
  KHAC = 'KHAC',
}

export const LoaiTaiLieuLabel: Record<LoaiTaiLieu, string> = {
  [LoaiTaiLieu.GCN_THAM_DUYET]:
    'GCN thẩm duyệt thiết kế / văn bản thẩm định về PCCC',
  [LoaiTaiLieu.VB_NGHIEM_THU]: 'Văn bản chấp thuận kết quả nghiệm thu về PCCC',
  [LoaiTaiLieu.GCN_BAO_HIEM]: 'GCN bảo hiểm cháy nổ bắt buộc',
  [LoaiTaiLieu.BAN_VE_HOAN_CONG]: 'Bản vẽ hoàn công hệ thống PCCC',
  [LoaiTaiLieu.TB_XAC_MINH_VU_CHAY]:
    'Thông báo kết quả xác minh, giải quyết vụ cháy',
  [LoaiTaiLieu.BB_KIEM_TRA]:
    'Biên bản kiểm tra PCCC (UBND xã / Công an / cơ quan XD)',
  [LoaiTaiLieu.BB_VI_PHAM]:
    'Biên bản / quyết định vi phạm HC, tạm đình chỉ, phục hồi hoạt động',
  [LoaiTaiLieu.KHAC]: 'Tài liệu khác',
};

export enum LoaiDoiPCCC {
  CO_SO = 'CO_SO',
  CHUYEN_NGANH = 'CHUYEN_NGANH',
  PHAN_CONG_CA_NHAN = 'PHAN_CONG_CA_NHAN',
}

export const LoaiDoiPCCCLabel: Record<LoaiDoiPCCC, string> = {
  [LoaiDoiPCCC.CO_SO]: 'Đội PCCC và CNCH cơ sở',
  [LoaiDoiPCCC.CHUYEN_NGANH]: 'Đội PCCC và CNCH chuyên ngành',
  [LoaiDoiPCCC.PHAN_CONG_CA_NHAN]:
    'Phân công cá nhân thực hiện nhiệm vụ PCCC (cơ sở chưa thành lập đội)',
};

export enum HangNguyHiem {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  E = 'E',
  KHONG_PHAN_LOAI = 'KHONG_PHAN_LOAI',
}

export const HangNguyHiemLabel: Record<HangNguyHiem, string> = {
  [HangNguyHiem.A]: 'Hạng A - Nguy hiểm cháy nổ rất cao',
  [HangNguyHiem.B]: 'Hạng B - Nguy hiểm cháy nổ cao',
  [HangNguyHiem.C]: 'Hạng C - Nguy hiểm cháy',
  [HangNguyHiem.D]: 'Hạng D - Ít nguy hiểm cháy',
  [HangNguyHiem.E]: 'Hạng E - Nguy hiểm cháy nổ thấp',
  [HangNguyHiem.KHONG_PHAN_LOAI]: 'Không phân loại',
};

export enum ViTriThanhVien {
  DOI_TRUONG = 'DOI_TRUONG',
  DOI_PHO = 'DOI_PHO',
  THANH_VIEN = 'THANH_VIEN',
}

export const ViTriThanhVienLabel: Record<ViTriThanhVien, string> = {
  [ViTriThanhVien.DOI_TRUONG]: 'Đội trưởng',
  [ViTriThanhVien.DOI_PHO]: 'Đội phó',
  [ViTriThanhVien.THANH_VIEN]: 'Thành viên',
};
