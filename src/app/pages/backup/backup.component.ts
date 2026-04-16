import { Component, OnInit, inject, signal } from '@angular/core';
import { DbService } from '../../core/db/db.service';
import { BackupService } from '../../core/services/backup.service';

@Component({
  selector: 'app-backup',
  imports: [],
  templateUrl: './backup.component.html',
  styleUrl: './backup.component.scss',
})
export class BackupComponent implements OnInit {
  private db = inject(DbService);
  private backup = inject(BackupService);

  counts = signal({ coso: 0, tailieu: 0, doi: 0, noiQuy: 0, pc04: 0, phuongAn: 0 });
  busy = signal(false);
  message = signal<{ text: string; type: 'success' | 'danger' } | null>(null);
  file = signal<File | null>(null);
  mode = signal<'merge' | 'replace'>('merge');

  async ngOnInit() {
    await this.reload();
  }

  async reload() {
    const [coso, tailieu, doi, noiQuy, pc04, phuongAn] = await Promise.all([
      this.db.listCoSo(),
      this.db.listTaiLieu(),
      this.db.listDoi(),
      this.db.listNoiQuy(),
      this.db.listPC04(),
      this.db.listPhuongAn(),
    ]);
    this.counts.set({
      coso: coso.length,
      tailieu: tailieu.length,
      doi: doi.length,
      noiQuy: noiQuy.length,
      pc04: pc04.length,
      phuongAn: phuongAn.length,
    });
  }

  private toast(text: string, type: 'success' | 'danger' = 'success') {
    this.message.set({ text, type });
    setTimeout(() => this.message.set(null), 5000);
  }

  async exportBackup() {
    this.busy.set(true);
    try {
      await this.backup.exportToZip();
      this.toast('Đã xuất file backup. Kiểm tra thư mục tải về.');
    } catch (e: any) {
      this.toast('Lỗi: ' + e.message, 'danger');
    } finally {
      this.busy.set(false);
    }
  }

  onFile(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0] ?? null;
    this.file.set(f);
  }

  async importBackup() {
    const f = this.file();
    if (!f) {
      this.toast('Chọn file backup trước', 'danger');
      return;
    }
    const mode = this.mode();
    if (mode === 'replace') {
      if (!confirm('Chế độ GHI ĐÈ sẽ XÓA toàn bộ dữ liệu hiện có và thay bằng dữ liệu từ file backup. Tiếp tục?')) {
        return;
      }
    }
    this.busy.set(true);
    try {
      const res = await this.backup.importFromZip(f, mode);
      if (res.ok) {
        const c = res.counts!;
        this.toast(
          `${res.message} (${c['coso']} cơ sở, ${c['tailieu']} tài liệu, ${c['doi']} đội, ${c['noi_quy']} nội quy, ${c['pc04']} báo cáo, ${c['files']} file đính kèm)`,
        );
        await this.reload();
        this.file.set(null);
        const inp = document.getElementById('backup-file') as HTMLInputElement | null;
        if (inp) inp.value = '';
      } else {
        this.toast(res.message, 'danger');
      }
    } catch (e: any) {
      this.toast('Lỗi: ' + e.message, 'danger');
    } finally {
      this.busy.set(false);
    }
  }

  async clearAll() {
    if (!confirm('⚠️ XÓA TOÀN BỘ dữ liệu trong trình duyệt này? Hành động không thể hoàn tác.')) return;
    if (!confirm('Bạn chắc chắn? Nên xuất backup trước khi xóa.')) return;
    await this.db.clearAll();
    await this.reload();
    this.toast('Đã xóa toàn bộ dữ liệu');
  }
}
