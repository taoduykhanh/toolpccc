import { Injectable, inject } from '@angular/core';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { DbService } from '../db/db.service';

const MANIFEST_VERSION = 1;

@Injectable({ providedIn: 'root' })
export class BackupService {
  private db = inject(DbService);

  async exportToZip(): Promise<void> {
    const data = await this.db.exportAll();
    const zip = new JSZip();

    const manifest = {
      version: MANIFEST_VERSION,
      app: 'toolpccc',
      exportedAt: new Date().toISOString(),
      counts: {
        coso: data.coso.length,
        tailieu: data.tailieu.length,
        doi_pccc: data.doi_pccc.length,
        noi_quy: data.noi_quy.length,
        pc04: data.pc04.length,
        phuong_an: data.phuong_an.length,
        files: data.files.length,
      },
    };
    zip.file('manifest.json', JSON.stringify(manifest, null, 2));
    zip.file('coso.json', JSON.stringify(data.coso, null, 2));
    zip.file('tailieu.json', JSON.stringify(data.tailieu, null, 2));
    zip.file('doi_pccc.json', JSON.stringify(data.doi_pccc, null, 2));
    zip.file('noi_quy.json', JSON.stringify(data.noi_quy, null, 2));
    zip.file('pc04.json', JSON.stringify(data.pc04, null, 2));
    zip.file('phuong_an.json', JSON.stringify(data.phuong_an, null, 2));

    const filesDir = zip.folder('files')!;
    for (const f of data.files) {
      filesDir.file(f.id, f.blob);
    }

    const blob = await zip.generateAsync({ type: 'blob' });
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    saveAs(blob, `toolpccc-backup-${ts}.zip`);
  }

  async importFromZip(file: File, mode: 'merge' | 'replace'): Promise<{
    ok: boolean;
    message: string;
    counts?: Record<string, number>;
  }> {
    try {
      const zip = await JSZip.loadAsync(file);
      const manifestFile = zip.file('manifest.json');
      if (!manifestFile) {
        return { ok: false, message: 'Không tìm thấy manifest.json' };
      }
      const manifest = JSON.parse(await manifestFile.async('string'));
      if (manifest.app !== 'toolpccc') {
        return { ok: false, message: 'File backup không phải của toolpccc' };
      }

      const readJson = async <T>(name: string): Promise<T[]> => {
        const f = zip.file(name);
        if (!f) return [];
        return JSON.parse(await f.async('string'));
      };

      const coso = await readJson<any>('coso.json');
      const tailieu = await readJson<any>('tailieu.json');
      const doi_pccc = await readJson<any>('doi_pccc.json');
      const noi_quy = await readJson<any>('noi_quy.json');
      const pc04 = await readJson<any>('pc04.json');
      const phuong_an = await readJson<any>('phuong_an.json');

      const files: { id: string; blob: Blob }[] = [];
      const filesFolder = zip.folder('files');
      if (filesFolder) {
        const entries: { path: string; file: JSZip.JSZipObject }[] = [];
        filesFolder.forEach((path, f) => {
          if (!f.dir) entries.push({ path, file: f });
        });
        for (const e of entries) {
          const blob = await e.file.async('blob');
          const id = e.path;
          files.push({ id, blob });
        }
      }

      if (mode === 'replace') {
        await this.db.clearAll();
      }
      await this.db.bulkImport({ coso, tailieu, doi_pccc, noi_quy, pc04, phuong_an, files });

      return {
        ok: true,
        message: 'Nhập dữ liệu thành công.',
        counts: {
          coso: coso.length,
          tailieu: tailieu.length,
          doi_pccc: doi_pccc.length,
          noi_quy: noi_quy.length,
          pc04: pc04.length,
          phuong_an: phuong_an.length,
          files: files.length,
        },
      };
    } catch (err: any) {
      return { ok: false, message: `Lỗi: ${err?.message ?? err}` };
    }
  }
}
