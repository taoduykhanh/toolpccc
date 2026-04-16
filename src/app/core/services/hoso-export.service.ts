import { Injectable, inject } from '@angular/core';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { DbService } from '../db/db.service';
import { DocxService } from './docx.service';
import { CoSo } from '../models/coso.model';
import { LoaiTaiLieu, LoaiTaiLieuLabel } from '../models/enums';

const LOAI_TO_FOLDER: Record<LoaiTaiLieu, string> = {
  [LoaiTaiLieu.GCN_THAM_DUYET]: '03-GCN-tham-duyet',
  [LoaiTaiLieu.VB_NGHIEM_THU]: '03-VB-nghiem-thu',
  [LoaiTaiLieu.GCN_BAO_HIEM]: '06-GCN-bao-hiem-chay-no',
  [LoaiTaiLieu.BAN_VE_HOAN_CONG]: '07-Ban-ve-hoan-cong',
  [LoaiTaiLieu.TB_XAC_MINH_VU_CHAY]: '08-Thong-bao-xac-minh',
  [LoaiTaiLieu.BB_KIEM_TRA]: '09-Bien-ban-kiem-tra',
  [LoaiTaiLieu.BB_VI_PHAM]: '10-Bien-ban-vi-pham',
  [LoaiTaiLieu.KHAC]: '99-Tai-lieu-khac',
};

@Injectable({ providedIn: 'root' })
export class HoSoExportService {
  private db = inject(DbService);
  private docx = inject(DocxService);

  async exportFullHoSo(cs: CoSo): Promise<void> {
    const zip = new JSZip();
    const root = zip.folder(`HoSoPCCC_${slug(cs.tenCoSo)}`)!;

    // README / checklist
    root.file('00-README.txt', this.buildReadme(cs));
    root.file(
      '00-Checklist-ho-so-PCCC.docx',
      await this.docx.genChecklistHoSo(cs),
    );

    // 1. PC01
    root.file('01-Phieu-thong-tin-co-so-PC01.docx', await this.docx.genPhieuThongTinCoSo_PC01(cs));

    // 2. Nội quy
    const nqList = await this.db.listNoiQuy(cs.id);
    root.file('02-Noi-quy-PCCC.docx', await this.docx.genNoiQuyPCCC(cs, nqList[0]));

    // 4. QĐ đội PCCC / phân công
    const doiList = await this.db.listDoi(cs.id);
    if (doiList.length > 0) {
      const doiFolder = root.folder('04-Quyet-dinh-doi-PCCC')!;
      for (const [i, doi] of doiList.entries()) {
        const name = `QD-${String(i + 1).padStart(2, '0')}-${slug(doi.tenDoi)}.docx`;
        doiFolder.file(name, await this.docx.genQuyetDinhDoiPCCC(cs, doi));
      }
    } else {
      root.file(
        '04-Quyet-dinh-doi-PCCC.txt',
        'Chưa có dữ liệu. Vui lòng tạo Quyết định / văn bản phân công tại mục "Đội PCCC" trong tool.',
      );
    }

    // 5. Báo cáo PC04
    const pc04List = await this.db.listPC04(cs.id);
    if (pc04List.length > 0) {
      const pc04Folder = root.folder('05-Bao-cao-PC04')!;
      for (const bc of pc04List) {
        const name = `PC04-${bc.nam}-${bc.kyBaoCao}.docx`;
        pc04Folder.file(name, await this.docx.genBaoCaoPC04(cs, bc));
      }
    } else {
      root.file('05-Bao-cao-PC04.txt', 'Chưa có dữ liệu báo cáo PC04.');
    }

    // Phương án chữa cháy PC06
    const paList = await this.db.listPhuongAn(cs.id);
    if (paList.length > 0) {
      const paFolder = root.folder('11-Phuong-an-chua-chay-PC06')!;
      for (const [i, pa] of paList.entries()) {
        const name = `PA-${String(i + 1).padStart(2, '0')}${pa.soPhuongAn ? '-' + slug(pa.soPhuongAn) : ''}.docx`;
        paFolder.file(name, await this.docx.genPhuongAnChuaChay(cs, pa));
      }
    } else {
      root.file('11-Phuong-an-chua-chay-PC06.txt', 'Chưa có phương án chữa cháy. Tạo tại tab "Phương án chữa cháy" trong tool.');
    }

    // 3, 6, 7, 8, 9, 10: Tài liệu đính kèm
    const tlList = await this.db.listTaiLieu(cs.id);
    for (const tl of tlList) {
      const folder = LOAI_TO_FOLDER[tl.loaiTaiLieu] || '99-Tai-lieu-khac';
      const sub = root.folder(folder)!;
      const blob = await this.db.getTaiLieuFile(tl.id);
      if (blob) {
        const ext = guessExt(tl.fileName, tl.mimeType);
        const base = slug(`${tl.soHieu || ''}_${tl.tenTaiLieu}`).slice(0, 100);
        sub.file(`${base}${ext}`, blob);
      }
      sub.file(
        `${slug(tl.tenTaiLieu).slice(0, 80)}.meta.txt`,
        buildTaiLieuMeta(tl),
      );
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const ts = new Date().toISOString().slice(0, 10);
    saveAs(blob, `HoSoPCCC_${slug(cs.tenCoSo)}_${ts}.zip`);
  }

  private buildReadme(cs: CoSo): string {
    return `HỒ SƠ PHÒNG CHÁY, CHỮA CHÁY, CỨU NẠN, CỨU HỘ
Theo Khoản 1 Điều 4 Nghị định 105/2025/NĐ-CP

Cơ sở: ${cs.tenCoSo}
Địa chỉ: ${[cs.diaChi, cs.xaPhuong, cs.quanHuyen, cs.tinhThanh].filter(Boolean).join(', ')}
Người đại diện: ${cs.nguoiDaiDien}
Ngày xuất: ${new Date().toLocaleString('vi-VN')}

Cấu trúc hồ sơ:
  00-README.txt                       - File này
  00-Checklist-ho-so-PCCC.docx        - Danh mục kiểm tra
  01-Phieu-thong-tin-co-so-PC01.docx
  02-Noi-quy-PCCC.docx
  03-GCN-tham-duyet/                  - GCN thẩm duyệt / văn bản nghiệm thu PCCC
  04-Quyet-dinh-doi-PCCC/             - QĐ thành lập đội / phân công cá nhân
  05-Bao-cao-PC04/                    - Báo cáo công tác PCCC định kỳ
  06-GCN-bao-hiem-chay-no/
  07-Ban-ve-hoan-cong/
  08-Thong-bao-xac-minh/              - (nếu có) Thông báo xác minh vụ cháy
  09-Bien-ban-kiem-tra/               - Biên bản kiểm tra của UBND xã / Công an / XD
  10-Bien-ban-vi-pham/                - (nếu có) Biên bản / QĐ xử phạt HC
  11-Phuong-an-chua-chay-PC06/        - Phương án chữa cháy cơ sở (Mẫu PC06)

Các file .docx có thể chỉnh sửa, in, ký và đóng dấu trước khi nộp/trình.
Các file đính kèm scan lưu theo đúng thư mục tương ứng.

Lưu ý:
- Kiểm tra lại thông tin trước khi in.
- Các mục số 3, 6, 7 chỉ bắt buộc khi cơ sở thuộc diện thẩm duyệt / bảo hiểm.
- Các mục số 8, 9, 10 chỉ cần lưu khi có phát sinh.
`;
  }
}

function buildTaiLieuMeta(tl: { tenTaiLieu: string; loaiTaiLieu: LoaiTaiLieu; soHieu?: string; ngayBanHanh?: string; ngayHetHan?: string; coQuanBanHanh?: string; ghiChu?: string }): string {
  return `Tên tài liệu: ${tl.tenTaiLieu}
Loại: ${LoaiTaiLieuLabel[tl.loaiTaiLieu]}
Số hiệu: ${tl.soHieu || ''}
Ngày ban hành: ${tl.ngayBanHanh || ''}
Ngày hết hạn: ${tl.ngayHetHan || ''}
Cơ quan ban hành: ${tl.coQuanBanHanh || ''}
Ghi chú: ${tl.ghiChu || ''}
`;
}

function guessExt(fileName?: string, mime?: string): string {
  if (fileName) {
    const dot = fileName.lastIndexOf('.');
    if (dot > -1) return fileName.slice(dot);
  }
  if (mime) {
    if (mime.includes('pdf')) return '.pdf';
    if (mime.includes('jpeg') || mime.includes('jpg')) return '.jpg';
    if (mime.includes('png')) return '.png';
    if (mime.includes('word')) return '.docx';
  }
  return '';
}

function slug(s: string): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
