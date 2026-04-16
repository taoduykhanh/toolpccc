export interface NoiQuyPCCC {
  id: string;
  coSoId: string;
  tieuDe: string;
  dieuKhoan: string[];
  nguoiBanHanh?: string;
  chucVuNguoiBanHanh?: string;
  ngayBanHanh?: string;
  diaDiemBanHanh?: string;
  createdAt: string;
  updatedAt: string;
}

export const NOI_QUY_MAU_MAC_DINH: string[] = [
  'Phòng cháy, chữa cháy, cứu nạn, cứu hộ là trách nhiệm của toàn thể cán bộ, công nhân viên và khách ra vào cơ sở.',
  'Nghiêm cấm sử dụng lửa, hút thuốc tại các khu vực có biển cấm và khu vực nguy hiểm cháy nổ.',
  'Không câu, mắc, đấu nối, sử dụng dây dẫn điện, thiết bị điện không đúng tiêu chuẩn. Khi phát hiện sự cố điện phải báo ngay cho bộ phận kỹ thuật.',
  'Hàng hóa, vật tư phải sắp xếp gọn gàng, bảo đảm khoảng cách an toàn PCCC, lối thoát nạn, lối tiếp cận phương tiện chữa cháy.',
  'Phương tiện, thiết bị PCCC phải để ở nơi dễ thấy, dễ lấy, không được sử dụng vào mục đích khác; định kỳ kiểm tra, bảo dưỡng.',
  'Mọi người khi phát hiện cháy phải nhanh chóng báo động, cúp điện, sử dụng phương tiện chữa cháy tại chỗ để dập tắt đám cháy và báo ngay cho lực lượng Cảnh sát PCCC và CNCH theo số 114.',
  'Tổ chức, cá nhân vi phạm nội quy này tùy theo mức độ sẽ bị xử lý theo quy định của pháp luật và nội quy lao động của cơ sở.',
];
