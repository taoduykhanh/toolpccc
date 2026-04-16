import { Injectable } from '@angular/core';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  LevelFormat,
  convertInchesToTwip,
} from 'docx';
import { CoSo } from '../models/coso.model';
import { BaoCaoPC04 } from '../models/pc04.model';
import { NoiQuyPCCC, NOI_QUY_MAU_MAC_DINH } from '../models/noi-quy.model';
import { DoiPCCC } from '../models/doi-pccc.model';
import { LoaiDoiPCCC, ViTriThanhVienLabel } from '../models/enums';
import { PhuongAnChuaChay } from '../models/phuong-an.model';

const FONT = 'Times New Roman';
const SIZE_NORMAL = 26; // 13pt (half-points)
const SIZE_TITLE = 32; // 16pt
const SIZE_HEADER = 24; // 12pt

function dateVn(iso?: string): string {
  if (!iso) return '........';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function dateFullVn(iso?: string): string {
  if (!iso) return '........, ngày ...... tháng ...... năm ......';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return `Ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`;
}

function textRun(text: string, opts: Partial<{ bold: boolean; italic: boolean; size: number; underline: boolean }> = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? SIZE_NORMAL,
    bold: opts.bold,
    italics: opts.italic,
    underline: opts.underline ? {} : undefined,
  });
}

function para(text: string, opts: Partial<{ bold: boolean; italic: boolean; size: number; align: (typeof AlignmentType)[keyof typeof AlignmentType]; spacingAfter: number; indent: number }> = {}) {
  return new Paragraph({
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    spacing: { after: opts.spacingAfter ?? 120 },
    indent: opts.indent ? { firstLine: opts.indent } : undefined,
    children: [textRun(text, opts)],
  });
}

function blankLine() {
  return new Paragraph({ children: [new TextRun('')], spacing: { after: 100 } });
}

function headerQuocHieu(): Paragraph[] {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [textRun('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { bold: true, size: SIZE_NORMAL })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [textRun('Độc lập - Tự do - Hạnh phúc', { bold: true, size: SIZE_NORMAL })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [textRun('─────────────', { size: SIZE_NORMAL })],
    }),
  ];
}

function infoRow(label: string, value: string): TableRow {
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 38, type: WidthType.PERCENTAGE },
        children: [para(label, { align: AlignmentType.LEFT, spacingAfter: 0 })],
      }),
      new TableCell({
        width: { size: 62, type: WidthType.PERCENTAGE },
        children: [para(value || '', { align: AlignmentType.LEFT, spacingAfter: 0 })],
      }),
    ],
  });
}

function borderNone() {
  const b = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  return { top: b, bottom: b, left: b, right: b, insideHorizontal: b, insideVertical: b };
}

function defaultPage() {
  return {
    page: {
      margin: {
        top: convertInchesToTwip(0.8),
        bottom: convertInchesToTwip(0.8),
        left: convertInchesToTwip(1.2),
        right: convertInchesToTwip(0.8),
      },
    },
  };
}

@Injectable({ providedIn: 'root' })
export class DocxService {
  async genPhieuThongTinCoSo_PC01(cs: CoSo): Promise<Blob> {
    const diaChiFull = [cs.diaChi, cs.xaPhuong, cs.quanHuyen, cs.tinhThanh]
      .filter(Boolean)
      .join(', ');

    const infoTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: borderNone(),
      rows: [
        infoRow('1. Tên cơ sở:', cs.tenCoSo),
        infoRow('Tên viết tắt (nếu có):', cs.tenVietTat || ''),
        infoRow('Mã số thuế:', cs.maSoThue || ''),
        infoRow('2. Địa chỉ:', diaChiFull),
        infoRow('3. Người đại diện theo pháp luật:', cs.nguoiDaiDien),
        infoRow('   Chức vụ:', cs.chucVuNguoiDaiDien || ''),
        infoRow('   Số điện thoại:', cs.sdtNguoiDaiDien || ''),
        infoRow('   Email:', cs.emailLienHe || ''),
        infoRow('4. Người phụ trách PCCC tại cơ sở:', cs.nguoiPhuTrachPCCC || ''),
        infoRow('   Chức vụ:', cs.chucVuNguoiPhuTrach || ''),
        infoRow('   Số điện thoại:', cs.sdtNguoiPhuTrach || ''),
        infoRow('5. Loại hình hoạt động / Ngành nghề:', [cs.loaiHinhHoatDong, cs.nganhNghe].filter(Boolean).join(' - ')),
        infoRow('6. Năm xây dựng:', cs.namXayDung?.toString() || ''),
        infoRow('   Năm bắt đầu hoạt động:', cs.namBatDauHoatDong?.toString() || ''),
        infoRow('7. Diện tích xây dựng (m²):', cs.dienTichXayDung?.toString() || ''),
        infoRow('   Tổng diện tích sàn (m²):', cs.dienTichSan?.toString() || ''),
        infoRow('   Số tầng cao / tầng hầm:', `${cs.soTang ?? ''} / ${cs.soTangHam ?? ''}`),
        infoRow('   Chiều cao công trình (m):', cs.chieuCaoCongTrinh?.toString() || ''),
        infoRow('8. Số người thường xuyên:', cs.soNguoiThuongXuyen?.toString() || ''),
        infoRow('   Số người tối đa:', cs.soNguoiToiDa?.toString() || ''),
        infoRow('9. Hạng nguy hiểm cháy nổ:', cs.hangNguyHiem || ''),
        infoRow('   Nhóm cơ sở (Phụ lục III NĐ 105/2025):', cs.nhomCoSo || ''),
        infoRow('10. Thuộc diện thẩm duyệt thiết kế PCCC:', cs.thuocDienThamDuyet ? 'Có' : 'Không'),
        infoRow('   Thuộc diện bảo hiểm cháy nổ bắt buộc:', cs.thuocDienBaoHiemChayNo ? 'Có' : 'Không'),
        infoRow('   Thuộc diện thành lập Đội PCCC cơ sở:', cs.thuocDienThanhLapDoi ? 'Có' : 'Không'),
      ],
    });

    const doc = new Document({
      creator: 'toolpccc',
      title: 'Phiếu thông tin cơ sở - Mẫu PC01',
      styles: {
        default: {
          document: { run: { font: FONT, size: SIZE_NORMAL } },
        },
      },
      sections: [
        {
          properties: defaultPage(),
          children: [
            ...headerQuocHieu(),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('Mẫu số PC01', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ban hành kèm theo Nghị định số 105/2025/NĐ-CP)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('PHIẾU THÔNG TIN CƠ SỞ', { bold: true, size: SIZE_TITLE })],
              spacing: { after: 360 },
            }),
            infoTable,
            blankLine(),
            para(`${cs.tinhThanh || '.................'}, ${dateFullVn(new Date().toISOString()).toLowerCase()}`, { align: AlignmentType.RIGHT, italic: true }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('NGƯỜI ĐẠI DIỆN THEO PHÁP LUẬT', { bold: true })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ký, ghi rõ họ tên, đóng dấu)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 720 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun(cs.nguoiDaiDien, { bold: true })],
            }),
          ],
        },
      ],
    });

    return Packer.toBlob(doc);
  }

  async genNoiQuyPCCC(cs: CoSo, nq?: NoiQuyPCCC): Promise<Blob> {
    const dieuKhoan = nq?.dieuKhoan?.length ? nq.dieuKhoan : NOI_QUY_MAU_MAC_DINH;
    const tieuDe = nq?.tieuDe || 'NỘI QUY PHÒNG CHÁY, CHỮA CHÁY, CỨU NẠN, CỨU HỘ';
    const ngay = nq?.ngayBanHanh || new Date().toISOString();
    const nguoiBanHanh = nq?.nguoiBanHanh || cs.nguoiDaiDien;
    const chucVu = nq?.chucVuNguoiBanHanh || cs.chucVuNguoiDaiDien || 'Giám đốc';

    const dieuKhoanParas = dieuKhoan.map(
      (d, i) =>
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120 },
          indent: { firstLine: 420 },
          children: [textRun(`Điều ${i + 1}. ${d}`)],
        }),
    );

    const doc = new Document({
      creator: 'toolpccc',
      title: 'Nội quy PCCC',
      styles: {
        default: { document: { run: { font: FONT, size: SIZE_NORMAL } } },
      },
      sections: [
        {
          properties: defaultPage(),
          children: [
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [textRun((cs.tenDoanhNghiep || cs.tenCoSo).toUpperCase(), { bold: true, size: SIZE_HEADER })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [textRun('─────────', { size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            ...headerQuocHieu(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun(tieuDe, { bold: true, size: SIZE_TITLE })],
              spacing: { after: 120 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun(`(Áp dụng tại: ${cs.tenCoSo})`, { italic: true })],
              spacing: { after: 240 },
            }),
            para(
              `Căn cứ Luật Phòng cháy, chữa cháy và cứu nạn, cứu hộ số 55/2024/QH15; Nghị định số 105/2025/NĐ-CP ngày 15/5/2025 của Chính phủ quy định chi tiết một số điều và biện pháp thi hành Luật Phòng cháy, chữa cháy và cứu nạn, cứu hộ;`,
              { italic: true, indent: 420 },
            ),
            para(`Căn cứ tình hình thực tế tại ${cs.tenCoSo};`, { italic: true, indent: 420, spacingAfter: 240 }),
            para(`${cs.tenDoanhNghiep || cs.tenCoSo} ban hành Nội quy phòng cháy, chữa cháy, cứu nạn, cứu hộ như sau:`, { spacingAfter: 240, indent: 420 }),
            ...dieuKhoanParas,
            blankLine(),
            para(`${nq?.diaDiemBanHanh || cs.tinhThanh || '.................'}, ${dateFullVn(ngay).toLowerCase()}`, { align: AlignmentType.RIGHT, italic: true }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun(chucVu.toUpperCase(), { bold: true })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ký, ghi rõ họ tên, đóng dấu)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 720 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun(nguoiBanHanh, { bold: true })],
            }),
          ],
        },
      ],
    });

    return Packer.toBlob(doc);
  }

  async genQuyetDinhDoiPCCC(cs: CoSo, doi: DoiPCCC): Promise<Blob> {
    const isTeam = doi.loaiDoi !== LoaiDoiPCCC.PHAN_CONG_CA_NHAN;
    const tieuDe = isTeam
      ? `QUYẾT ĐỊNH\nVề việc thành lập ${doi.tenDoi}`
      : `QUYẾT ĐỊNH\nVề việc phân công người thực hiện nhiệm vụ PCCC, CNCH`;

    const headerRows = [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 8, type: WidthType.PERCENTAGE },
            children: [para('STT', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })],
          }),
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            children: [para('Họ và tên', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })],
          }),
          new TableCell({
            width: { size: 12, type: WidthType.PERCENTAGE },
            children: [para('Năm sinh', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })],
          }),
          new TableCell({
            width: { size: 22, type: WidthType.PERCENTAGE },
            children: [para('Chức vụ / đơn vị', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })],
          }),
          new TableCell({
            width: { size: 15, type: WidthType.PERCENTAGE },
            children: [para('Nhiệm vụ', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })],
          }),
          new TableCell({
            width: { size: 15, type: WidthType.PERCENTAGE },
            children: [para('Số điện thoại', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })],
          }),
        ],
      }),
    ];
    const memberRows = doi.thanhVien.map(
      (tv, i) =>
        new TableRow({
          children: [
            new TableCell({ children: [para(String(i + 1), { align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ children: [para(tv.hoTen, { spacingAfter: 0 })] }),
            new TableCell({ children: [para(tv.namSinh?.toString() || '', { align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ children: [para(tv.chucVuTrongCoSo || '', { spacingAfter: 0 })] }),
            new TableCell({ children: [para(ViTriThanhVienLabel[tv.viTri], { spacingAfter: 0 })] }),
            new TableCell({ children: [para(tv.sdt || '', { spacingAfter: 0 })] }),
          ],
        }),
    );
    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [...headerRows, ...memberRows],
    });

    const doc = new Document({
      creator: 'toolpccc',
      title: 'Quyết định thành lập Đội PCCC',
      styles: { default: { document: { run: { font: FONT, size: SIZE_NORMAL } } } },
      sections: [
        {
          properties: defaultPage(),
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun((cs.tenDoanhNghiep || cs.tenCoSo).toUpperCase(), { bold: true, size: SIZE_HEADER })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun(`Số: ${doi.soQuyetDinh || '...../QĐ-'}....`, { size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            ...headerQuocHieu(),
            ...tieuDe.split('\n').map(
              (line, i) =>
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [textRun(line, { bold: true, size: i === 0 ? SIZE_TITLE : SIZE_NORMAL })],
                  spacing: { after: i === 0 ? 120 : 240 },
                }),
            ),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun(`${(cs.chucVuNguoiDaiDien || 'GIÁM ĐỐC').toUpperCase()}`, { bold: true })],
              spacing: { after: 240 },
            }),
            para('Căn cứ Luật Phòng cháy, chữa cháy và cứu nạn, cứu hộ số 55/2024/QH15;', { italic: true, indent: 420 }),
            para('Căn cứ Nghị định số 105/2025/NĐ-CP ngày 15/5/2025 của Chính phủ quy định chi tiết một số điều và biện pháp thi hành Luật Phòng cháy, chữa cháy và cứu nạn, cứu hộ;', { italic: true, indent: 420 }),
            para(`Căn cứ tình hình thực tế tại ${cs.tenCoSo};`, { italic: true, indent: 420 }),
            para('Xét đề nghị của bộ phận có liên quan,', { italic: true, indent: 420, spacingAfter: 240 }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('QUYẾT ĐỊNH:', { bold: true })],
              spacing: { after: 240 },
            }),
            para(
              isTeam
                ? `Điều 1. Thành lập ${doi.tenDoi} tại ${cs.tenCoSo} gồm các ông/bà có tên dưới đây:`
                : `Điều 1. Phân công các ông/bà có tên dưới đây thực hiện nhiệm vụ phòng cháy, chữa cháy, cứu nạn, cứu hộ tại ${cs.tenCoSo}:`,
              { indent: 420 },
            ),
            table,
            blankLine(),
            para(
              `Điều 2. ${isTeam ? doi.tenDoi : 'Các cá nhân được phân công'} có trách nhiệm thực hiện nhiệm vụ phòng cháy, chữa cháy, cứu nạn, cứu hộ theo quy định của pháp luật và nội quy của cơ sở; tham gia các lớp huấn luyện nghiệp vụ PCCC theo kế hoạch.`,
              { indent: 420 },
            ),
            para(
              `Điều 3. Quyết định này có hiệu lực kể từ ngày ký. Các bộ phận có liên quan và các ông/bà có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.`,
              { indent: 420, spacingAfter: 240 },
            ),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: borderNone(),
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({ children: [textRun('Nơi nhận:', { bold: true, italic: true, size: SIZE_HEADER })] }),
                        new Paragraph({ children: [textRun('- Như Điều 3;', { italic: true, size: SIZE_HEADER })] }),
                        new Paragraph({ children: [textRun('- Lưu: VT.', { italic: true, size: SIZE_HEADER })] }),
                      ],
                    }),
                    new TableCell({
                      width: { size: 50, type: WidthType.PERCENTAGE },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [textRun((doi.chucVuNguoiKy || cs.chucVuNguoiDaiDien || 'GIÁM ĐỐC').toUpperCase(), { bold: true })],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [textRun('(Ký, ghi rõ họ tên, đóng dấu)', { italic: true, size: SIZE_HEADER })],
                          spacing: { after: 720 },
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [textRun(doi.nguoiKyQD || cs.nguoiDaiDien, { bold: true })],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        },
      ],
    });

    return Packer.toBlob(doc);
  }

  async genBaoCaoPC04(cs: CoSo, bc: BaoCaoPC04): Promise<Blob> {
    const kyLabel: Record<string, string> = {
      SAU_THANG_DAU: '6 tháng đầu năm',
      SAU_THANG_CUOI: '6 tháng cuối năm',
      NAM: 'cả năm',
    };
    const kyText = `${kyLabel[bc.kyBaoCao]} ${bc.nam}`;

    const rows = (pairs: [string, string | number | undefined][]) =>
      pairs.map(([k, v]) => infoRow(k, (v ?? '').toString()));

    const doc = new Document({
      creator: 'toolpccc',
      title: 'Báo cáo PC04',
      styles: { default: { document: { run: { font: FONT, size: SIZE_NORMAL } } } },
      sections: [
        {
          properties: defaultPage(),
          children: [
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [textRun((cs.tenDoanhNghiep || cs.tenCoSo).toUpperCase(), { bold: true, size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            ...headerQuocHieu(),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('Mẫu số PC04', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ban hành kèm theo Nghị định số 105/2025/NĐ-CP)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('BÁO CÁO', { bold: true, size: SIZE_TITLE })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('Kết quả công tác phòng cháy, chữa cháy, cứu nạn, cứu hộ', { bold: true, size: SIZE_NORMAL })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun(`(Kỳ báo cáo: ${kyText})`, { italic: true })],
              spacing: { after: 360 },
            }),
            para('I. THÔNG TIN CHUNG', { bold: true, align: AlignmentType.LEFT, spacingAfter: 120 }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: borderNone(),
              rows: rows([
                ['Tên cơ sở:', cs.tenCoSo],
                ['Địa chỉ:', [cs.diaChi, cs.xaPhuong, cs.quanHuyen, cs.tinhThanh].filter(Boolean).join(', ')],
                ['Người đại diện / chức vụ:', `${cs.nguoiDaiDien} - ${cs.chucVuNguoiDaiDien || ''}`],
                ['Người phụ trách PCCC:', `${cs.nguoiPhuTrachPCCC || ''} - ${cs.sdtNguoiPhuTrach || ''}`],
                ['Kỳ báo cáo:', kyText],
                ['Thời gian báo cáo:', `Từ ${dateVn(bc.tuNgay)} đến ${dateVn(bc.denNgay)}`],
              ]),
            }),
            blankLine(),
            para('II. KẾT QUẢ CÔNG TÁC PCCC, CNCH', { bold: true, align: AlignmentType.LEFT, spacingAfter: 120 }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              borders: borderNone(),
              rows: rows([
                ['1. Số lượt tự kiểm tra nội bộ:', bc.soLuotKiemTraNoiBo],
                ['2. Số lượt huấn luyện nghiệp vụ:', bc.soLuotHuanLuyen],
                ['   Số người được huấn luyện:', bc.soNguoiDuocHuanLuyen],
                ['3. Số lượt thực tập phương án chữa cháy:', bc.soLuotDienTap],
                ['4. Số vụ cháy, nổ, sự cố xảy ra:', bc.soVuChay],
                ['   Thiệt hại về người:', bc.thietHaiNguoi],
                ['   Thiệt hại tài sản:', bc.thietHaiTaiSan],
                ['5. Số bình/phương tiện chữa cháy hiện có:', bc.soBinhChuaChay],
                ['   Số phương tiện hỏng hóc:', bc.soHongHoc],
                ['   Số phương tiện đã bảo dưỡng:', bc.soDaBaoDuong],
              ]),
            }),
            blankLine(),
            para('III. ĐÁNH GIÁ CHUNG', { bold: true, align: AlignmentType.LEFT, spacingAfter: 120 }),
            para(bc.danhGiaChung || '........................................................................', { indent: 420 }),
            blankLine(),
            para('IV. KHÓ KHĂN, VƯỚNG MẮC', { bold: true, align: AlignmentType.LEFT, spacingAfter: 120 }),
            para(bc.khoKhan || '........................................................................', { indent: 420 }),
            blankLine(),
            para('V. KIẾN NGHỊ, ĐỀ XUẤT', { bold: true, align: AlignmentType.LEFT, spacingAfter: 120 }),
            para(bc.kienNghi || '........................................................................', { indent: 420 }),
            blankLine(),
            para(`${cs.tinhThanh || '.................'}, ${dateFullVn(bc.ngayLapBaoCao || new Date().toISOString()).toLowerCase()}`, { align: AlignmentType.RIGHT, italic: true }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('NGƯỜI LẬP BÁO CÁO', { bold: true })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ký, ghi rõ họ tên)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 720 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun(bc.nguoiLapBaoCao || cs.nguoiPhuTrachPCCC || cs.nguoiDaiDien, { bold: true })],
            }),
          ],
        },
      ],
    });
    return Packer.toBlob(doc);
  }

  async genPhuongAnChuaChay(cs: CoSo, pa: PhuongAnChuaChay): Promise<Blob> {
    const diaChiFull = [cs.diaChi, cs.xaPhuong, cs.quanHuyen, cs.tinhThanh]
      .filter(Boolean)
      .join(', ');

    // A. Đặc điểm cơ sở
    const phanA: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [textRun('PHẦN A. ĐẶC ĐIỂM CÓ LIÊN QUAN ĐẾN CÔNG TÁC CHỮA CHÁY', { bold: true })],
        spacing: { after: 180 },
      }),
      para('I. Thông tin chung', { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
      para(`1. Tên cơ sở: ${cs.tenCoSo}`, { indent: 420 }),
      para(`2. Địa chỉ: ${diaChiFull}`, { indent: 420 }),
      para(`3. Người đại diện: ${cs.nguoiDaiDien} - ${cs.chucVuNguoiDaiDien || ''} - ĐT: ${cs.sdtNguoiDaiDien || ''}`, { indent: 420 }),
      para(`4. Người phụ trách PCCC: ${cs.nguoiPhuTrachPCCC || ''} - ĐT: ${cs.sdtNguoiPhuTrach || ''}`, { indent: 420 }),
      blankLine(),
      para('II. Đặc điểm về kiến trúc, xây dựng, giao thông, nguồn nước', { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
      para(`1. Vị trí địa lý và đặc điểm công trình: ${pa.viTriDiaLy || '......'}`, { indent: 420 }),
      para(`2. Giao thông tiếp cận (đường, ngõ, lối xe chữa cháy): ${pa.giaoThongTiepCan || '......'}`, { indent: 420 }),
      para(`3. Nguồn nước chữa cháy: ${pa.nguonNuocChuaChay || '......'}`, { indent: 420 }),
      para(`4. Đặc điểm kết cấu (số tầng, vật liệu, diện tích, khối tích): ${pa.dacDiemKetCau || '......'}`, { indent: 420 }),
      blankLine(),
      para('III. Tính chất, đặc điểm nguy hiểm về cháy, nổ, độc', { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
      para(pa.tinhChatNguyHiem || 'Cần mô tả chi tiết: loại hàng hóa, nguyên vật liệu, nhiệt độ tự bốc cháy, khả năng lan truyền, khí độc khi cháy...', { indent: 420 }),
      blankLine(),
      para('IV. Tổ chức lực lượng, phương tiện PCCC', { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
      para(`1. Tổng số người thường xuyên: ${pa.soNguoiThuongXuyen ?? cs.soNguoiThuongXuyen ?? '......'} người`, { indent: 420 }),
      para(`2. Số người ca ngày: ${pa.soNguoiCaNgay ?? '......'}; Ca đêm: ${pa.soNguoiCaDem ?? '......'}`, { indent: 420 }),
      para(`3. Lực lượng PCCC cơ sở: ${pa.luongPCCCCoSo || '......'}`, { indent: 420 }),
    ];

    // Thiết bị bảng
    const thietBiTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({ width: { size: 6, type: WidthType.PERCENTAGE }, children: [para('TT', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ width: { size: 44, type: WidthType.PERCENTAGE }, children: [para('Tên thiết bị / phương tiện', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ width: { size: 18, type: WidthType.PERCENTAGE }, children: [para('Số lượng', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ width: { size: 20, type: WidthType.PERCENTAGE }, children: [para('Vị trí', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ width: { size: 12, type: WidthType.PERCENTAGE }, children: [para('Tình trạng', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
          ],
        }),
        ...pa.trangThietBi.map(
          (tb, i) =>
            new TableRow({
              children: [
                new TableCell({ children: [para(String(i + 1), { align: AlignmentType.CENTER, spacingAfter: 0 })] }),
                new TableCell({ children: [para(tb.ten, { spacingAfter: 0 })] }),
                new TableCell({ children: [para(tb.soLuong || '', { align: AlignmentType.CENTER, spacingAfter: 0 })] }),
                new TableCell({ children: [para(tb.viTri || '', { spacingAfter: 0 })] }),
                new TableCell({ children: [para(tb.tinhTrang || 'Hoạt động tốt', { spacingAfter: 0 })] }),
              ],
            }),
        ),
      ],
    });

    // B. Các tình huống
    const phanB: Paragraph[] = [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [textRun('PHẦN B. PHƯƠNG ÁN XỬ LÝ TÌNH HUỐNG CHÁY', { bold: true })],
        spacing: { before: 240, after: 180 },
      }),
    ];
    const thList: (Paragraph | Table)[] = [];
    pa.tinhHuongGiaDinh.forEach((th, i) => {
      thList.push(
        para(`Tình huống ${i + 1}: ${th.tenTinhHuong}`, { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
        para(`Thời điểm: ${th.thoiGian}`, { italic: true, indent: 420 }),
        para(`1. Mô tả tình huống: ${th.moTaTinhHuong}`, { indent: 420 }),
        para(`2. Phương pháp báo động: ${th.phuongPhapBaoDong}`, { indent: 420 }),
        para(`3. Phương pháp chữa cháy: ${th.phuongPhapChuaChay}`, { indent: 420 }),
        para(`4. Phân công lực lượng: ${th.phanCongLucLuong}`, { indent: 420 }),
        para(`5. Huy động lực lượng bên ngoài: ${th.huyDongBenNgoai || '......'}`, { indent: 420 }),
        para(`6. Chú ý an toàn: ${th.chuYAnToan || '......'}`, { indent: 420, spacingAfter: 240 }),
      );
    });

    // Số điện thoại khẩn cấp
    const sdtTable = new Table({
      width: { size: 80, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({ children: [para('Đơn vị', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ children: [para('Số điện thoại', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
          ],
        }),
        ...pa.soDienThoaiKhanCap.map(
          s =>
            new TableRow({
              children: [
                new TableCell({ children: [para(s.donVi, { spacingAfter: 0 })] }),
                new TableCell({ children: [para(s.sdt, { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
              ],
            }),
        ),
      ],
    });

    const doc = new Document({
      creator: 'toolpccc',
      title: 'Phương án chữa cháy của cơ sở',
      styles: { default: { document: { run: { font: FONT, size: SIZE_NORMAL } } } },
      sections: [
        {
          properties: defaultPage(),
          children: [
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [textRun((cs.tenDoanhNghiep || cs.tenCoSo).toUpperCase(), { bold: true, size: SIZE_HEADER })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.LEFT,
              children: [textRun(`Số: ${pa.soPhuongAn || '...../PA-'}...`, { size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            ...headerQuocHieu(),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('Mẫu số PC06', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ban hành kèm theo Nghị định số 105/2025/NĐ-CP)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 240 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('PHƯƠNG ÁN CHỮA CHÁY', { bold: true, size: SIZE_TITLE })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun(`CỦA CƠ SỞ: ${cs.tenCoSo.toUpperCase()}`, { bold: true })],
              spacing: { after: 360 },
            }),
            ...phanA,
            para('V. Thống kê phương tiện PCCC hiện có', { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
            thietBiTable,
            ...phanB,
            ...(thList as any[]),
            para('VII. Số điện thoại cần thông báo khi có sự cố', { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
            sdtTable,
            blankLine(),
            para(`VIII. Lịch thực tập phương án (tối thiểu 1 lần/năm)`, { bold: true, align: AlignmentType.LEFT, spacingAfter: 100 }),
            para(pa.lichThucTap || 'Cơ sở tổ chức thực tập phương án này ít nhất 01 lần/năm. Biên bản thực tập được lập và lưu hồ sơ PCCC.', { indent: 420 }),
            blankLine(),
            para(`${cs.tinhThanh || '.................'}, ${dateFullVn(pa.ngayBanHanh || new Date().toISOString()).toLowerCase()}`, { align: AlignmentType.RIGHT, italic: true }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun((pa.chucVuNguoiBanHanh || cs.chucVuNguoiDaiDien || 'NGƯỜI ĐỨNG ĐẦU CƠ SỞ').toUpperCase(), { bold: true })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun('(Ký, ghi rõ họ tên, đóng dấu)', { italic: true, size: SIZE_HEADER })],
              spacing: { after: 720 },
            }),
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [textRun(pa.nguoiBanHanh || cs.nguoiDaiDien, { bold: true })],
            }),
          ],
        },
      ],
    });
    return Packer.toBlob(doc);
  }

  async genChecklistHoSo(cs: CoSo): Promise<Blob> {
    const items: { title: string; required: boolean; note: string }[] = [
      { title: '1. Phiếu thông tin cơ sở (Mẫu PC01)', required: true, note: 'Sinh tự động từ tool' },
      { title: '2. Nội quy PCCC, CNCH', required: true, note: 'Sinh tự động từ tool' },
      {
        title: '3. GCN thẩm duyệt thiết kế / văn bản chấp thuận nghiệm thu PCCC',
        required: cs.thuocDienThamDuyet,
        note: cs.thuocDienThamDuyet ? 'Bắt buộc - đính kèm bản scan' : 'Không áp dụng',
      },
      {
        title: '4. Quyết định thành lập Đội PCCC cơ sở / chuyên ngành hoặc văn bản phân công',
        required: true,
        note: 'Sinh tự động từ tool',
      },
      { title: '5. Báo cáo kết quả công tác PCCC (Mẫu PC04)', required: true, note: 'Sinh tự động từ tool' },
      {
        title: '6. GCN bảo hiểm cháy nổ bắt buộc',
        required: cs.thuocDienBaoHiemChayNo,
        note: cs.thuocDienBaoHiemChayNo ? 'Bắt buộc - đính kèm' : 'Không áp dụng',
      },
      {
        title: '7. Bản vẽ hoàn công hệ thống PCCC',
        required: cs.thuocDienThamDuyet,
        note: cs.thuocDienThamDuyet ? 'Bắt buộc - đính kèm' : 'Không áp dụng',
      },
      { title: '8. Thông báo xác minh vụ cháy (nếu có)', required: false, note: 'Nếu có phát sinh' },
      {
        title: '9. Biên bản kiểm tra PCCC (UBND xã / Công an / cơ quan XD)',
        required: false,
        note: 'Lưu khi có đoàn kiểm tra',
      },
      {
        title: '10. Biên bản vi phạm HC / QĐ xử phạt / tạm đình chỉ / phục hồi hoạt động',
        required: false,
        note: 'Nếu có phát sinh',
      },
    ];

    const headerRow = new TableRow({
      children: [
        new TableCell({ width: { size: 5, type: WidthType.PERCENTAGE }, children: [para('#', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
        new TableCell({ width: { size: 55, type: WidthType.PERCENTAGE }, children: [para('Tài liệu', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
        new TableCell({ width: { size: 15, type: WidthType.PERCENTAGE }, children: [para('Bắt buộc', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
        new TableCell({ width: { size: 25, type: WidthType.PERCENTAGE }, children: [para('Ghi chú', { bold: true, align: AlignmentType.CENTER, spacingAfter: 0 })] }),
      ],
    });
    const rows = items.map(
      (it, i) =>
        new TableRow({
          children: [
            new TableCell({ children: [para(String(i + 1), { align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ children: [para(it.title, { spacingAfter: 0 })] }),
            new TableCell({ children: [para(it.required ? '☑ Có' : '☐ Không', { align: AlignmentType.CENTER, spacingAfter: 0 })] }),
            new TableCell({ children: [para(it.note, { spacingAfter: 0 })] }),
          ],
        }),
    );

    const doc = new Document({
      creator: 'toolpccc',
      title: 'Checklist hồ sơ PCCC',
      styles: { default: { document: { run: { font: FONT, size: SIZE_NORMAL } } } },
      sections: [
        {
          properties: defaultPage(),
          children: [
            ...headerQuocHieu(),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('DANH MỤC HỒ SƠ PHÒNG CHÁY, CHỮA CHÁY', { bold: true, size: SIZE_TITLE })],
              spacing: { after: 60 },
            }),
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [textRun('(Theo Khoản 1 Điều 4 Nghị định 105/2025/NĐ-CP)', { italic: true })],
              spacing: { after: 360 },
            }),
            para(`Cơ sở: ${cs.tenCoSo}`, { bold: true, align: AlignmentType.LEFT, spacingAfter: 60 }),
            para(`Địa chỉ: ${[cs.diaChi, cs.xaPhuong, cs.quanHuyen, cs.tinhThanh].filter(Boolean).join(', ')}`, { align: AlignmentType.LEFT, spacingAfter: 240 }),
            new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...rows] }),
          ],
        },
      ],
    });
    return Packer.toBlob(doc);
  }
}
