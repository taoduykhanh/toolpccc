import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DbService } from '../../core/db/db.service';
import { CoSo, createEmptyCoSo } from '../../core/models/coso.model';
import { TaiLieu } from '../../core/models/tailieu.model';
import { DoiPCCC, ThanhVienDoi } from '../../core/models/doi-pccc.model';
import { NoiQuyPCCC, NOI_QUY_MAU_MAC_DINH } from '../../core/models/noi-quy.model';
import { BaoCaoPC04 } from '../../core/models/pc04.model';
import {
  PhuongAnChuaChay,
  ThietBiPCCC,
  TinhHuongGiaDinh,
  SoDienThoaiKhanCap,
  TINH_HUONG_MAU,
  SDT_KHAN_CAP_MAU,
  THIET_BI_MAU,
} from '../../core/models/phuong-an.model';
import {
  LoaiTaiLieu,
  LoaiTaiLieuLabel,
  LoaiDoiPCCC,
  LoaiDoiPCCCLabel,
  HangNguyHiem,
  HangNguyHiemLabel,
  ViTriThanhVien,
  ViTriThanhVienLabel,
} from '../../core/models/enums';
import { DocxService } from '../../core/services/docx.service';
import { HoSoExportService } from '../../core/services/hoso-export.service';
import {
  LOAI_CO_SO_CATALOG,
  NHOM_LABEL,
  LoaiCoSoMau,
  findLoaiCoSo,
} from '../../core/models/loai-co-so.data';
import { saveAs } from 'file-saver';

type Tab = 'thong-tin' | 'tai-lieu' | 'doi-pccc' | 'noi-quy' | 'pc04' | 'phuong-an' | 'xuat';

@Component({
  selector: 'app-coso-detail',
  imports: [FormsModule, RouterLink],
  templateUrl: './coso-detail.component.html',
  styleUrl: './coso-detail.component.scss',
})
export class CosoDetailComponent implements OnInit {
  private db = inject(DbService);
  private docx = inject(DocxService);
  private hoso = inject(HoSoExportService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  coSo = signal<CoSo>(createEmptyCoSo());
  isNew = signal(false);
  tab = signal<Tab>('thong-tin');
  message = signal<{ text: string; type: 'success' | 'danger' } | null>(null);

  // tài liệu
  taiLieuList = signal<TaiLieu[]>([]);
  // đội PCCC
  doiList = signal<DoiPCCC[]>([]);
  editingDoi = signal<DoiPCCC | null>(null);
  // nội quy
  noiQuy = signal<NoiQuyPCCC | null>(null);
  // báo cáo pc04
  pc04List = signal<BaoCaoPC04[]>([]);
  editingPC04 = signal<BaoCaoPC04 | null>(null);
  // phương án chữa cháy
  phuongAnList = signal<PhuongAnChuaChay[]>([]);
  editingPhuongAn = signal<PhuongAnChuaChay | null>(null);

  // add tài liệu form
  addTl = signal<Partial<TaiLieu> & { file?: File | null }>({
    loaiTaiLieu: LoaiTaiLieu.GCN_THAM_DUYET,
    tenTaiLieu: '',
  });

  readonly LoaiTaiLieu = LoaiTaiLieu;
  readonly loaiTaiLieuList = Object.values(LoaiTaiLieu);
  readonly LoaiTaiLieuLabel = LoaiTaiLieuLabel;
  readonly loaiDoiList = Object.values(LoaiDoiPCCC);
  readonly LoaiDoiPCCCLabel = LoaiDoiPCCCLabel;
  readonly LoaiDoiPCCC = LoaiDoiPCCC;
  readonly hangList = Object.values(HangNguyHiem);
  readonly HangNguyHiemLabel = HangNguyHiemLabel;
  readonly viTriList = Object.values(ViTriThanhVien);
  readonly ViTriThanhVienLabel = ViTriThanhVienLabel;

  // Catalog loại cơ sở (Phụ lục I NĐ 105)
  readonly loaiCoSoCatalog = LOAI_CO_SO_CATALOG;
  readonly nhomLabel = NHOM_LABEL;
  readonly loaiCoSoGrouped = (() => {
    const g: Record<string, LoaiCoSoMau[]> = {};
    for (const x of LOAI_CO_SO_CATALOG) {
      (g[x.nhom] ??= []).push(x);
    }
    return Object.entries(g).map(([nhom, items]) => ({ nhom, label: NHOM_LABEL[nhom as keyof typeof NHOM_LABEL], items }));
  })();

  loaiCoSoHienTai = computed<LoaiCoSoMau | undefined>(() => findLoaiCoSo(this.coSo().loaiCoSoId));

  applyLoaiCoSo(id: string) {
    const loai = findLoaiCoSo(id);
    if (!loai) return;
    this.coSo.update(c => ({
      ...c,
      loaiCoSoId: id,
      loaiHinhHoatDong: c.loaiHinhHoatDong || loai.ten,
      thuocDienThamDuyet: loai.thamDuyet,
      thuocDienBaoHiemChayNo: loai.baoHiem,
      thuocDienThanhLapDoi: loai.thanhLapDoi,
    }));
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.isNew.set(true);
      this.coSo.set(createEmptyCoSo());
    } else {
      const cs = await this.db.getCoSo(id);
      if (!cs) {
        this.router.navigate(['/co-so']);
        return;
      }
      this.coSo.set(cs);
      await this.reloadChildren();
    }
  }

  async reloadChildren() {
    const id = this.coSo().id;
    const [tl, doi, nq, pc04, pa] = await Promise.all([
      this.db.listTaiLieu(id),
      this.db.listDoi(id),
      this.db.listNoiQuy(id),
      this.db.listPC04(id),
      this.db.listPhuongAn(id),
    ]);
    this.taiLieuList.set(tl);
    this.doiList.set(doi);
    this.noiQuy.set(nq[0] ?? null);
    this.pc04List.set(pc04);
    this.phuongAnList.set(pa);
  }

  setTab(t: Tab) {
    this.tab.set(t);
    this.message.set(null);
  }

  private toast(text: string, type: 'success' | 'danger' = 'success') {
    this.message.set({ text, type });
    setTimeout(() => this.message.set(null), 3000);
  }

  // --- Thông tin cơ sở ---
  async saveCoSo() {
    const cs = this.coSo();
    if (!cs.tenCoSo?.trim()) {
      this.toast('Nhập tên cơ sở', 'danger');
      return;
    }
    if (!cs.diaChi?.trim()) {
      this.toast('Nhập địa chỉ', 'danger');
      return;
    }
    if (!cs.nguoiDaiDien?.trim()) {
      this.toast('Nhập người đại diện', 'danger');
      return;
    }
    await this.db.saveCoSo(cs);
    this.toast('Đã lưu cơ sở');
    if (this.isNew()) {
      this.isNew.set(false);
      this.router.navigate(['/co-so', cs.id], { replaceUrl: true });
      await this.reloadChildren();
    }
  }

  updateCoSo<K extends keyof CoSo>(key: K, val: CoSo[K]) {
    this.coSo.update(c => ({ ...c, [key]: val }));
  }

  // --- Tài liệu ---
  onFile(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    this.addTl.update(x => ({ ...x, file: f, tenTaiLieu: x.tenTaiLieu || (f?.name ?? '') }));
  }

  async submitTaiLieu() {
    const x = this.addTl();
    if (!x.tenTaiLieu?.trim()) {
      this.toast('Nhập tên tài liệu', 'danger');
      return;
    }
    const tl: TaiLieu = {
      id: crypto.randomUUID(),
      coSoId: this.coSo().id,
      loaiTaiLieu: x.loaiTaiLieu as LoaiTaiLieu,
      tenTaiLieu: x.tenTaiLieu!,
      soHieu: x.soHieu,
      ngayBanHanh: x.ngayBanHanh,
      ngayHetHan: x.ngayHetHan,
      coQuanBanHanh: x.coQuanBanHanh,
      fileName: x.file?.name,
      fileSize: x.file?.size,
      mimeType: x.file?.type,
      ghiChu: x.ghiChu,
      createdAt: new Date().toISOString(),
    };
    await this.db.saveTaiLieu(tl, x.file ?? undefined);
    this.addTl.set({ loaiTaiLieu: LoaiTaiLieu.GCN_THAM_DUYET, tenTaiLieu: '' });
    const input = document.getElementById('tl-file') as HTMLInputElement | null;
    if (input) input.value = '';
    await this.reloadChildren();
    this.toast('Đã thêm tài liệu');
  }

  async deleteTaiLieu(tl: TaiLieu) {
    if (!confirm(`Xóa tài liệu "${tl.tenTaiLieu}"?`)) return;
    await this.db.deleteTaiLieu(tl.id);
    await this.reloadChildren();
  }

  async downloadTaiLieu(tl: TaiLieu) {
    const blob = await this.db.getTaiLieuFile(tl.id);
    if (!blob) {
      this.toast('Tài liệu này không có file đính kèm', 'danger');
      return;
    }
    saveAs(blob, tl.fileName || tl.tenTaiLieu);
  }

  // --- Đội PCCC ---
  newDoi() {
    const d: DoiPCCC = {
      id: crypto.randomUUID(),
      coSoId: this.coSo().id,
      loaiDoi: LoaiDoiPCCC.CO_SO,
      tenDoi: 'Đội PCCC và CNCH cơ sở',
      thanhVien: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.editingDoi.set(d);
  }

  editDoi(d: DoiPCCC) {
    this.editingDoi.set(structuredClone(d));
  }

  cancelDoi() {
    this.editingDoi.set(null);
  }

  async saveDoi() {
    const d = this.editingDoi();
    if (!d) return;
    if (!d.tenDoi?.trim()) {
      this.toast('Nhập tên đội / văn bản', 'danger');
      return;
    }
    await this.db.saveDoi(d);
    this.editingDoi.set(null);
    await this.reloadChildren();
    this.toast('Đã lưu');
  }

  async removeDoi(d: DoiPCCC) {
    if (!confirm(`Xóa "${d.tenDoi}"?`)) return;
    await this.db.deleteDoi(d.id);
    await this.reloadChildren();
  }

  addThanhVien() {
    const d = this.editingDoi();
    if (!d) return;
    const updated: DoiPCCC = {
      ...d,
      thanhVien: [
        ...d.thanhVien,
        { hoTen: '', viTri: d.thanhVien.length === 0 ? ViTriThanhVien.DOI_TRUONG : ViTriThanhVien.THANH_VIEN },
      ],
    };
    this.editingDoi.set(updated);
  }

  updateThanhVien<K extends keyof ThanhVienDoi>(i: number, key: K, val: ThanhVienDoi[K]) {
    const d = this.editingDoi();
    if (!d) return;
    const tv = [...d.thanhVien];
    tv[i] = { ...tv[i], [key]: val };
    this.editingDoi.set({ ...d, thanhVien: tv });
  }

  removeThanhVien(i: number) {
    const d = this.editingDoi();
    if (!d) return;
    this.editingDoi.set({ ...d, thanhVien: d.thanhVien.filter((_, k) => k !== i) });
  }

  updateDoi<K extends keyof DoiPCCC>(key: K, val: DoiPCCC[K]) {
    const d = this.editingDoi();
    if (!d) return;
    this.editingDoi.set({ ...d, [key]: val });
  }

  async genDoiDocx(d: DoiPCCC) {
    const blob = await this.docx.genQuyetDinhDoiPCCC(this.coSo(), d);
    saveAs(blob, `QD-Doi-PCCC-${d.soQuyetDinh || 'chua-so'}.docx`);
  }

  // --- Nội quy ---
  ensureNoiQuy() {
    if (!this.noiQuy()) {
      this.noiQuy.set({
        id: crypto.randomUUID(),
        coSoId: this.coSo().id,
        tieuDe: 'NỘI QUY PHÒNG CHÁY, CHỮA CHÁY, CỨU NẠN, CỨU HỘ',
        dieuKhoan: [...NOI_QUY_MAU_MAC_DINH],
        ngayBanHanh: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  updateNoiQuy<K extends keyof NoiQuyPCCC>(key: K, val: NoiQuyPCCC[K]) {
    const nq = this.noiQuy();
    if (!nq) return;
    this.noiQuy.set({ ...nq, [key]: val });
  }

  updateDieu(i: number, val: string) {
    const nq = this.noiQuy();
    if (!nq) return;
    const arr = [...nq.dieuKhoan];
    arr[i] = val;
    this.noiQuy.set({ ...nq, dieuKhoan: arr });
  }

  addDieu() {
    const nq = this.noiQuy();
    if (!nq) return;
    this.noiQuy.set({ ...nq, dieuKhoan: [...nq.dieuKhoan, ''] });
  }

  removeDieu(i: number) {
    const nq = this.noiQuy();
    if (!nq) return;
    this.noiQuy.set({ ...nq, dieuKhoan: nq.dieuKhoan.filter((_, k) => k !== i) });
  }

  async saveNoiQuy() {
    const nq = this.noiQuy();
    if (!nq) return;
    await this.db.saveNoiQuy(nq);
    this.toast('Đã lưu nội quy');
  }

  async genNoiQuyDocx() {
    const blob = await this.docx.genNoiQuyPCCC(this.coSo(), this.noiQuy() ?? undefined);
    saveAs(blob, `Noi-quy-PCCC-${this.coSo().tenCoSo}.docx`);
  }

  resetNoiQuyMauMacDinh() {
    if (!confirm('Ghi đè bằng nội quy mẫu mặc định?')) return;
    const nq = this.noiQuy();
    if (!nq) return;
    this.noiQuy.set({ ...nq, dieuKhoan: [...NOI_QUY_MAU_MAC_DINH] });
  }

  // --- PC04 ---
  newPC04() {
    const yr = new Date().getFullYear();
    const bc: BaoCaoPC04 = {
      id: crypto.randomUUID(),
      coSoId: this.coSo().id,
      kyBaoCao: 'NAM',
      nam: yr,
      tuNgay: `${yr}-01-01`,
      denNgay: `${yr}-12-31`,
      ngayLapBaoCao: new Date().toISOString().slice(0, 10),
      nguoiLapBaoCao: this.coSo().nguoiPhuTrachPCCC || this.coSo().nguoiDaiDien,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.editingPC04.set(bc);
  }

  editPC04(bc: BaoCaoPC04) {
    this.editingPC04.set(structuredClone(bc));
  }

  cancelPC04() {
    this.editingPC04.set(null);
  }

  updatePC04<K extends keyof BaoCaoPC04>(key: K, val: BaoCaoPC04[K]) {
    const bc = this.editingPC04();
    if (!bc) return;
    this.editingPC04.set({ ...bc, [key]: val });
  }

  async savePC04() {
    const bc = this.editingPC04();
    if (!bc) return;
    await this.db.savePC04(bc);
    this.editingPC04.set(null);
    await this.reloadChildren();
    this.toast('Đã lưu báo cáo');
  }

  async removePC04(bc: BaoCaoPC04) {
    if (!confirm('Xóa báo cáo này?')) return;
    await this.db.deletePC04(bc.id);
    await this.reloadChildren();
  }

  async genPC04Docx(bc: BaoCaoPC04) {
    const blob = await this.docx.genBaoCaoPC04(this.coSo(), bc);
    saveAs(blob, `PC04-${bc.nam}-${bc.kyBaoCao}.docx`);
  }

  // --- Phương án chữa cháy (PC06) ---
  newPhuongAn() {
    const pa: PhuongAnChuaChay = {
      id: crypto.randomUUID(),
      coSoId: this.coSo().id,
      ngayBanHanh: new Date().toISOString().slice(0, 10),
      soNguoiThuongXuyen: this.coSo().soNguoiThuongXuyen,
      trangThietBi: structuredClone(THIET_BI_MAU),
      tinhHuongGiaDinh: structuredClone(TINH_HUONG_MAU),
      soDienThoaiKhanCap: structuredClone(SDT_KHAN_CAP_MAU),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.editingPhuongAn.set(pa);
  }

  editPhuongAn(pa: PhuongAnChuaChay) {
    this.editingPhuongAn.set(structuredClone(pa));
  }

  cancelPhuongAn() {
    this.editingPhuongAn.set(null);
  }

  updatePhuongAn<K extends keyof PhuongAnChuaChay>(key: K, val: PhuongAnChuaChay[K]) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({ ...pa, [key]: val });
  }

  // thiết bị
  addThietBi() {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({
      ...pa,
      trangThietBi: [...pa.trangThietBi, { ten: '', soLuong: '' }],
    });
  }
  updateThietBi<K extends keyof ThietBiPCCC>(i: number, key: K, val: ThietBiPCCC[K]) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    const arr = [...pa.trangThietBi];
    arr[i] = { ...arr[i], [key]: val };
    this.editingPhuongAn.set({ ...pa, trangThietBi: arr });
  }
  removeThietBi(i: number) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({
      ...pa,
      trangThietBi: pa.trangThietBi.filter((_, k) => k !== i),
    });
  }

  // tình huống
  addTinhHuong() {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({
      ...pa,
      tinhHuongGiaDinh: [
        ...pa.tinhHuongGiaDinh,
        {
          tenTinhHuong: '',
          thoiGian: '',
          moTaTinhHuong: '',
          phuongPhapBaoDong: '',
          phuongPhapChuaChay: '',
          phanCongLucLuong: '',
        },
      ],
    });
  }
  updateTinhHuong<K extends keyof TinhHuongGiaDinh>(i: number, key: K, val: TinhHuongGiaDinh[K]) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    const arr = [...pa.tinhHuongGiaDinh];
    arr[i] = { ...arr[i], [key]: val };
    this.editingPhuongAn.set({ ...pa, tinhHuongGiaDinh: arr });
  }
  removeTinhHuong(i: number) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({
      ...pa,
      tinhHuongGiaDinh: pa.tinhHuongGiaDinh.filter((_, k) => k !== i),
    });
  }

  // SĐT khẩn cấp
  addSDT() {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({
      ...pa,
      soDienThoaiKhanCap: [...pa.soDienThoaiKhanCap, { donVi: '', sdt: '' }],
    });
  }
  updateSDT<K extends keyof SoDienThoaiKhanCap>(i: number, key: K, val: SoDienThoaiKhanCap[K]) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    const arr = [...pa.soDienThoaiKhanCap];
    arr[i] = { ...arr[i], [key]: val };
    this.editingPhuongAn.set({ ...pa, soDienThoaiKhanCap: arr });
  }
  removeSDT(i: number) {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    this.editingPhuongAn.set({
      ...pa,
      soDienThoaiKhanCap: pa.soDienThoaiKhanCap.filter((_, k) => k !== i),
    });
  }

  async savePhuongAn() {
    const pa = this.editingPhuongAn();
    if (!pa) return;
    await this.db.savePhuongAn(pa);
    this.editingPhuongAn.set(null);
    await this.reloadChildren();
    this.toast('Đã lưu phương án');
  }

  async removePhuongAn(pa: PhuongAnChuaChay) {
    if (!confirm('Xóa phương án này?')) return;
    await this.db.deletePhuongAn(pa.id);
    await this.reloadChildren();
  }

  async genPhuongAnDocx(pa: PhuongAnChuaChay) {
    const blob = await this.docx.genPhuongAnChuaChay(this.coSo(), pa);
    saveAs(blob, `Phuong-an-chua-chay-${pa.soPhuongAn || this.coSo().tenCoSo}.docx`);
  }

  // --- Xuất hồ sơ ---
  exporting = signal(false);

  async exportFull() {
    this.exporting.set(true);
    try {
      await this.hoso.exportFullHoSo(this.coSo());
      this.toast('Đã xuất hồ sơ. Kiểm tra thư mục tải về.');
    } catch (e: any) {
      this.toast('Lỗi xuất: ' + e.message, 'danger');
    } finally {
      this.exporting.set(false);
    }
  }

  async genPC01Only() {
    const blob = await this.docx.genPhieuThongTinCoSo_PC01(this.coSo());
    saveAs(blob, `PC01-${this.coSo().tenCoSo}.docx`);
  }

  async genChecklist() {
    const blob = await this.docx.genChecklistHoSo(this.coSo());
    saveAs(blob, `Checklist-PCCC-${this.coSo().tenCoSo}.docx`);
  }

  // --- Checklist state trong tab Xuất ---
  checklist = computed(() => {
    const cs = this.coSo();
    const tl = this.taiLieuList();
    const nq = this.noiQuy();
    const doi = this.doiList();
    const pc04 = this.pc04List();
    const pa = this.phuongAnList();
    const has = (l: LoaiTaiLieu) => tl.some(x => x.loaiTaiLieu === l);
    return [
      { title: '1. Phiếu thông tin cơ sở (PC01)', required: true, ok: !!cs.tenCoSo && !!cs.diaChi && !!cs.nguoiDaiDien },
      { title: '2. Nội quy PCCC', required: true, ok: !!nq && nq.dieuKhoan.length > 0 },
      {
        title: '3. GCN thẩm duyệt / văn bản nghiệm thu PCCC',
        required: cs.thuocDienThamDuyet,
        ok: !cs.thuocDienThamDuyet || has(LoaiTaiLieu.GCN_THAM_DUYET) || has(LoaiTaiLieu.VB_NGHIEM_THU),
      },
      { title: '4. QĐ thành lập đội / văn bản phân công', required: true, ok: doi.length > 0 },
      { title: '5. Báo cáo PC04', required: true, ok: pc04.length > 0 },
      {
        title: '6. GCN bảo hiểm cháy nổ',
        required: cs.thuocDienBaoHiemChayNo,
        ok: !cs.thuocDienBaoHiemChayNo || has(LoaiTaiLieu.GCN_BAO_HIEM),
      },
      {
        title: '7. Bản vẽ hoàn công hệ thống PCCC',
        required: cs.thuocDienThamDuyet,
        ok: !cs.thuocDienThamDuyet || has(LoaiTaiLieu.BAN_VE_HOAN_CONG),
      },
      { title: '8. Thông báo xác minh vụ cháy (nếu có)', required: false, ok: true },
      { title: '9. Biên bản kiểm tra PCCC', required: false, ok: true },
      { title: '10. Biên bản / QĐ vi phạm HC', required: false, ok: true },
      { title: '11. Phương án chữa cháy cơ sở (Mẫu PC06)', required: true, ok: pa.length > 0 },
    ];
  });
}
