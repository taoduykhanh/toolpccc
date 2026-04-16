export interface LoaiCoSoMau {
  id: string;
  nhom: 'GIAO_DUC' | 'Y_TE' | 'THUONG_MAI' | 'AN_UONG' | 'LUU_TRU' | 'GIAI_TRI' | 'CONG_NGHIEP' | 'KHO_BAI' | 'CHUNG_CU' | 'VAN_PHONG' | 'GIAO_THONG' | 'KHAC';
  ten: string;
  moTa: string;
  nguongApDung: string;
  thamDuyet: boolean;
  baoHiem: boolean;
  thanhLapDoi: boolean;
  ghiChu?: string;
}

export const NHOM_LABEL: Record<LoaiCoSoMau['nhom'], string> = {
  GIAO_DUC: 'Giáo dục',
  Y_TE: 'Y tế',
  THUONG_MAI: 'Thương mại, dịch vụ',
  AN_UONG: 'Ăn uống',
  LUU_TRU: 'Lưu trú',
  GIAI_TRI: 'Vui chơi, giải trí',
  CONG_NGHIEP: 'Công nghiệp, sản xuất',
  KHO_BAI: 'Kho, bãi',
  CHUNG_CU: 'Nhà chung cư, nhà ở',
  VAN_PHONG: 'Văn phòng, công sở',
  GIAO_THONG: 'Giao thông, bến bãi',
  KHAC: 'Khác',
};

export const LOAI_CO_SO_CATALOG: LoaiCoSoMau[] = [
  // Giáo dục
  { id: 'mam-non', nhom: 'GIAO_DUC', ten: 'Trường mầm non / nhà trẻ', moTa: 'Cơ sở giáo dục mầm non', nguongApDung: 'Phụ lục I NĐ 105: tất cả cơ sở giáo dục', thamDuyet: true, baoHiem: true, thanhLapDoi: true, ghiChu: 'Áp dụng cho mọi quy mô' },
  { id: 'tieu-hoc-thcs-thpt', nhom: 'GIAO_DUC', ten: 'Trường tiểu học / THCS / THPT', moTa: 'Trường phổ thông', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'dai-hoc', nhom: 'GIAO_DUC', ten: 'Trường đại học, cao đẳng, trung cấp', moTa: 'Cơ sở giáo dục đại học, chuyên nghiệp', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'trung-tam-dao-tao', nhom: 'GIAO_DUC', ten: 'Trung tâm đào tạo / ngoại ngữ / kỹ năng', moTa: 'Trung tâm dạy thêm, ngoại ngữ, tin học...', nguongApDung: '≥ 50m² hoặc ≥ 2 tầng', thamDuyet: true, baoHiem: false, thanhLapDoi: true, ghiChu: 'Thường không bắt buộc bảo hiểm nếu không kinh doanh lưu trú' },

  // Y tế
  { id: 'benh-vien', nhom: 'Y_TE', ten: 'Bệnh viện', moTa: 'Bệnh viện các tuyến', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'phong-kham', nhom: 'Y_TE', ten: 'Phòng khám đa khoa / chuyên khoa', moTa: 'Phòng khám ngoài công lập', nguongApDung: '≥ 50m² hoặc ≥ 2 tầng', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'nha-thuoc', nhom: 'Y_TE', ten: 'Nhà thuốc / quầy thuốc', moTa: 'Cơ sở kinh doanh dược', nguongApDung: '≥ 100m² hoặc trong tòa nhà nhiều tầng', thamDuyet: false, baoHiem: false, thanhLapDoi: false, ghiChu: 'Quy mô nhỏ thường chỉ cần tự PCCC, xem thêm địa phương' },

  // Thương mại
  { id: 'sieu-thi', nhom: 'THUONG_MAI', ten: 'Siêu thị', moTa: 'Siêu thị tổng hợp hoặc chuyên doanh', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'trung-tam-thuong-mai', nhom: 'THUONG_MAI', ten: 'Trung tâm thương mại', moTa: 'TTTM, mall, shophouse tổng hợp', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'cho', nhom: 'THUONG_MAI', ten: 'Chợ', moTa: 'Chợ truyền thống có kiến trúc cố định', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'cua-hang-tien-loi', nhom: 'THUONG_MAI', ten: 'Cửa hàng tiện lợi / tạp hóa', moTa: 'Kinh doanh bán lẻ', nguongApDung: '≥ 100m² hoặc có tầng hầm', thamDuyet: false, baoHiem: false, thanhLapDoi: false, ghiChu: 'Quy mô nhỏ thường dưới ngưỡng thẩm duyệt' },
  { id: 'cay-xang', nhom: 'THUONG_MAI', ten: 'Cây xăng dầu / trạm xăng', moTa: 'Kinh doanh xăng dầu', nguongApDung: 'Phụ lục I NĐ 105 (mọi quy mô)', thamDuyet: true, baoHiem: true, thanhLapDoi: true, ghiChu: 'Hạng A/B - nguy hiểm cháy nổ cao' },
  { id: 'cua-hang-gas', nhom: 'THUONG_MAI', ten: 'Cửa hàng gas / khí hóa lỏng', moTa: 'Kinh doanh LPG', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },

  // Ăn uống
  { id: 'nha-hang', nhom: 'AN_UONG', ten: 'Nhà hàng / quán ăn lớn', moTa: 'Dịch vụ ăn uống có bếp', nguongApDung: '≥ 100m² hoặc ≥ 80 chỗ', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'quan-cafe', nhom: 'AN_UONG', ten: 'Quán cafe / trà sữa', moTa: 'Cơ sở kinh doanh đồ uống', nguongApDung: '≥ 100m² hoặc có tầng hầm', thamDuyet: false, baoHiem: false, thanhLapDoi: false, ghiChu: 'Dưới 100m² thường không bắt buộc' },

  // Lưu trú
  { id: 'khach-san', nhom: 'LUU_TRU', ten: 'Khách sạn', moTa: 'Cơ sở lưu trú du lịch', nguongApDung: '≥ 50m² (2 tầng trở lên)', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'nha-nghi', nhom: 'LUU_TRU', ten: 'Nhà nghỉ / nhà trọ', moTa: 'Cơ sở lưu trú bình dân', nguongApDung: '≥ 50m² (2 tầng trở lên)', thamDuyet: true, baoHiem: true, thanhLapDoi: false, ghiChu: 'Quy mô nhỏ không cần đội nhưng cần người phân công' },
  { id: 'homestay', nhom: 'LUU_TRU', ten: 'Homestay / villa cho thuê', moTa: 'Lưu trú dạng nhà ở', nguongApDung: '≥ 2 tầng hoặc ≥ 10 phòng', thamDuyet: true, baoHiem: true, thanhLapDoi: false },

  // Giải trí
  { id: 'karaoke', nhom: 'GIAI_TRI', ten: 'Karaoke', moTa: 'Cơ sở kinh doanh karaoke', nguongApDung: '≥ 50m² (mọi quy mô thực tế)', thamDuyet: true, baoHiem: true, thanhLapDoi: true, ghiChu: 'Ngành nghề có điều kiện nghiêm ngặt về PCCC' },
  { id: 'vu-truong', nhom: 'GIAI_TRI', ten: 'Vũ trường / bar / pub', moTa: 'Kinh doanh dịch vụ vũ trường', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'rap-chieu-phim', nhom: 'GIAI_TRI', ten: 'Rạp chiếu phim / nhà hát', moTa: 'Cơ sở biểu diễn, chiếu phim', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'phong-gym', nhom: 'GIAI_TRI', ten: 'Phòng gym / yoga / thẩm mỹ', moTa: 'Dịch vụ thể thao, làm đẹp', nguongApDung: '≥ 100m² hoặc ≥ 2 tầng', thamDuyet: true, baoHiem: false, thanhLapDoi: false },
  { id: 'trung-tam-hoi-nghi', nhom: 'GIAI_TRI', ten: 'Trung tâm hội nghị / tiệc cưới', moTa: 'Sự kiện, cưới hỏi', nguongApDung: '≥ 100 chỗ', thamDuyet: true, baoHiem: true, thanhLapDoi: true },

  // Công nghiệp
  { id: 'nha-xuong-hang-a-b', nhom: 'CONG_NGHIEP', ten: 'Nhà xưởng sản xuất hạng A, B', moTa: 'Cơ sở SX có nguy cơ cháy nổ rất cao / cao', nguongApDung: 'Mọi quy mô', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'nha-xuong-hang-c', nhom: 'CONG_NGHIEP', ten: 'Nhà xưởng sản xuất hạng C', moTa: 'SX có nguy cơ cháy', nguongApDung: '≥ 2.500m³ khối tích', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'nha-xuong-hang-d-e', nhom: 'CONG_NGHIEP', ten: 'Nhà xưởng sản xuất hạng D, E', moTa: 'SX ít nguy cơ cháy', nguongApDung: '≥ 5.000m³ khối tích', thamDuyet: false, baoHiem: false, thanhLapDoi: true, ghiChu: 'Quy mô nhỏ thường không cần thẩm duyệt nhưng nên có đội' },
  { id: 'xuong-co-khi', nhom: 'CONG_NGHIEP', ten: 'Xưởng cơ khí / hàn / gia công', moTa: 'Ngành có lửa trần', nguongApDung: '≥ 2.500m³', thamDuyet: true, baoHiem: true, thanhLapDoi: true },

  // Kho bãi
  { id: 'kho-hang-thong-thuong', nhom: 'KHO_BAI', ten: 'Kho hàng thông thường', moTa: 'Kho hàng không nguy hiểm', nguongApDung: '≥ 500m² (hạng D, E)', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'kho-hang-nguy-hiem', nhom: 'KHO_BAI', ten: 'Kho hàng nguy hiểm cháy nổ', moTa: 'Kho hóa chất, vật liệu nổ', nguongApDung: 'Mọi quy mô', thamDuyet: true, baoHiem: true, thanhLapDoi: true },

  // Chung cư
  { id: 'chung-cu', nhom: 'CHUNG_CU', ten: 'Chung cư / nhà tập thể', moTa: 'Nhà ở nhiều tầng, nhiều hộ', nguongApDung: 'Mọi chung cư cao ≥ 5 tầng hoặc khối tích ≥ 5.000m³', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'nha-pho-ket-hop-kinh-doanh', nhom: 'CHUNG_CU', ten: 'Nhà ở kết hợp kinh doanh', moTa: 'Nhà phố vừa ở vừa kinh doanh', nguongApDung: '≥ 5 tầng hoặc khối tích lớn', thamDuyet: true, baoHiem: false, thanhLapDoi: false, ghiChu: 'Thường không đủ quy mô' },

  // Văn phòng
  { id: 'toa-nha-van-phong', nhom: 'VAN_PHONG', ten: 'Tòa nhà văn phòng', moTa: 'Văn phòng cho thuê', nguongApDung: '≥ 5 tầng hoặc khối tích ≥ 5.000m³', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'van-phong-thue', nhom: 'VAN_PHONG', ten: 'Văn phòng thuê trong tòa nhà', moTa: 'Đơn vị thuê mặt bằng', nguongApDung: 'Theo tòa nhà', thamDuyet: false, baoHiem: false, thanhLapDoi: false, ghiChu: 'Sử dụng hệ thống PCCC chung của tòa nhà' },

  // Giao thông
  { id: 'ga-san-bay', nhom: 'GIAO_THONG', ten: 'Nhà ga sân bay / cảng', moTa: 'Công trình giao thông lớn', nguongApDung: 'Mọi quy mô', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'ben-xe', nhom: 'GIAO_THONG', ten: 'Bến xe / bến tàu', moTa: 'Bến giao thông công cộng', nguongApDung: 'Phụ lục I NĐ 105', thamDuyet: true, baoHiem: true, thanhLapDoi: true },
  { id: 'gara-oto', nhom: 'GIAO_THONG', ten: 'Gara / bãi giữ xe', moTa: 'Nhà xe, gara sửa chữa', nguongApDung: '≥ 100m²', thamDuyet: true, baoHiem: false, thanhLapDoi: false },

  { id: 'khac', nhom: 'KHAC', ten: 'Khác (tự khai)', moTa: 'Không thuộc các nhóm trên', nguongApDung: '', thamDuyet: false, baoHiem: false, thanhLapDoi: false },
];

export function findLoaiCoSo(id?: string): LoaiCoSoMau | undefined {
  if (!id) return undefined;
  return LOAI_CO_SO_CATALOG.find(x => x.id === id);
}
