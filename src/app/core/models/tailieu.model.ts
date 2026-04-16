import { LoaiTaiLieu } from './enums';

export interface TaiLieu {
  id: string;
  coSoId: string;
  loaiTaiLieu: LoaiTaiLieu;
  tenTaiLieu: string;
  soHieu?: string;
  ngayBanHanh?: string;
  ngayHetHan?: string;
  coQuanBanHanh?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  ghiChu?: string;
  createdAt: string;
}

export interface TaiLieuFile {
  id: string;
  blob: Blob;
}
