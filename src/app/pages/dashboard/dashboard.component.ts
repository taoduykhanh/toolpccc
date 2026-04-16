import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DbService } from '../../core/db/db.service';
import { CoSo } from '../../core/models/coso.model';
import { TaiLieu } from '../../core/models/tailieu.model';
import { LoaiTaiLieu } from '../../core/models/enums';

interface CanhBao {
  coSoId: string;
  tenCoSo: string;
  muc: 'danger' | 'warning';
  noiDung: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private db = inject(DbService);

  coSoList = signal<CoSo[]>([]);
  taiLieuCount = signal(0);
  canhBao = signal<CanhBao[]>([]);
  loaded = signal(false);

  async ngOnInit() {
    const [coso, tailieu] = await Promise.all([this.db.listCoSo(), this.db.listTaiLieu()]);
    this.coSoList.set(coso);
    this.taiLieuCount.set(tailieu.length);
    this.canhBao.set(this.computeCanhBao(coso, tailieu));
    this.loaded.set(true);
  }

  private computeCanhBao(coso: CoSo[], tl: TaiLieu[]): CanhBao[] {
    const out: CanhBao[] = [];
    const today = new Date();
    const in60 = new Date(today);
    in60.setDate(in60.getDate() + 60);

    for (const cs of coso) {
      const tlOfCs = tl.filter(x => x.coSoId === cs.id);

      if (cs.thuocDienThamDuyet) {
        const has = tlOfCs.some(
          x => x.loaiTaiLieu === LoaiTaiLieu.GCN_THAM_DUYET || x.loaiTaiLieu === LoaiTaiLieu.VB_NGHIEM_THU,
        );
        if (!has) out.push({ coSoId: cs.id, tenCoSo: cs.tenCoSo, muc: 'danger', noiDung: 'Thiếu GCN thẩm duyệt / văn bản nghiệm thu PCCC' });
      }
      if (cs.thuocDienBaoHiemChayNo) {
        const bh = tlOfCs.filter(x => x.loaiTaiLieu === LoaiTaiLieu.GCN_BAO_HIEM);
        if (bh.length === 0) {
          out.push({ coSoId: cs.id, tenCoSo: cs.tenCoSo, muc: 'danger', noiDung: 'Thiếu GCN bảo hiểm cháy nổ bắt buộc' });
        } else {
          for (const b of bh) {
            if (b.ngayHetHan) {
              const d = new Date(b.ngayHetHan);
              if (d < today) out.push({ coSoId: cs.id, tenCoSo: cs.tenCoSo, muc: 'danger', noiDung: `Bảo hiểm đã hết hạn: ${b.tenTaiLieu} (${b.ngayHetHan})` });
              else if (d < in60) out.push({ coSoId: cs.id, tenCoSo: cs.tenCoSo, muc: 'warning', noiDung: `Bảo hiểm sắp hết hạn trong 60 ngày: ${b.tenTaiLieu} (${b.ngayHetHan})` });
            }
          }
        }
      }
      if (cs.thuocDienThamDuyet) {
        const has = tlOfCs.some(x => x.loaiTaiLieu === LoaiTaiLieu.BAN_VE_HOAN_CONG);
        if (!has) out.push({ coSoId: cs.id, tenCoSo: cs.tenCoSo, muc: 'warning', noiDung: 'Thiếu bản vẽ hoàn công hệ thống PCCC' });
      }
    }
    return out;
  }
}
