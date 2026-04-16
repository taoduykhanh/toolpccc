import { LoaiDoiPCCC, ViTriThanhVien } from './enums';

export interface ThanhVienDoi {
  hoTen: string;
  namSinh?: number;
  chucVuTrongCoSo?: string;
  viTri: ViTriThanhVien;
  sdt?: string;
  cccd?: string;
  daTapHuan?: boolean;
  ngayTapHuan?: string;
}

export interface DoiPCCC {
  id: string;
  coSoId: string;
  loaiDoi: LoaiDoiPCCC;
  tenDoi: string;
  soQuyetDinh?: string;
  ngayQuyetDinh?: string;
  nguoiKyQD?: string;
  chucVuNguoiKy?: string;
  diaDiemKy?: string;
  thanhVien: ThanhVienDoi[];
  createdAt: string;
  updatedAt: string;
}
