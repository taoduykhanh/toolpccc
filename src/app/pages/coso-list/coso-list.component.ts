import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DbService } from '../../core/db/db.service';
import { CoSo } from '../../core/models/coso.model';

@Component({
  selector: 'app-coso-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './coso-list.component.html',
  styleUrl: './coso-list.component.scss',
})
export class CosoListComponent implements OnInit {
  private db = inject(DbService);
  all = signal<CoSo[]>([]);
  search = signal('');

  get filtered(): CoSo[] {
    const q = this.search().toLowerCase().trim();
    if (!q) return this.all();
    return this.all().filter(
      c =>
        c.tenCoSo.toLowerCase().includes(q) ||
        (c.diaChi ?? '').toLowerCase().includes(q) ||
        (c.nguoiDaiDien ?? '').toLowerCase().includes(q),
    );
  }

  async ngOnInit() {
    await this.reload();
  }

  async reload() {
    this.all.set(await this.db.listCoSo());
  }

  async remove(cs: CoSo) {
    const ok = confirm(`Xóa cơ sở "${cs.tenCoSo}" và toàn bộ tài liệu, đội PCCC, báo cáo liên quan?`);
    if (!ok) return;
    await this.db.deleteCoSo(cs.id);
    await this.reload();
  }
}
