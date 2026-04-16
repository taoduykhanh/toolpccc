import { Injectable } from '@angular/core';
import { openDB, IDBPDatabase, DBSchema } from 'idb';
import { CoSo } from '../models/coso.model';
import { TaiLieu } from '../models/tailieu.model';
import { DoiPCCC } from '../models/doi-pccc.model';
import { NoiQuyPCCC } from '../models/noi-quy.model';
import { BaoCaoPC04 } from '../models/pc04.model';
import { PhuongAnChuaChay } from '../models/phuong-an.model';

interface PcccDB extends DBSchema {
  coso: {
    key: string;
    value: CoSo;
    indexes: { 'by-ten': string };
  };
  tailieu: {
    key: string;
    value: TaiLieu;
    indexes: { 'by-coso': string; 'by-loai': string };
  };
  tailieu_files: {
    key: string;
    value: { id: string; blob: Blob };
  };
  doi_pccc: {
    key: string;
    value: DoiPCCC;
    indexes: { 'by-coso': string };
  };
  noi_quy: {
    key: string;
    value: NoiQuyPCCC;
    indexes: { 'by-coso': string };
  };
  pc04: {
    key: string;
    value: BaoCaoPC04;
    indexes: { 'by-coso': string };
  };
  phuong_an: {
    key: string;
    value: PhuongAnChuaChay;
    indexes: { 'by-coso': string };
  };
  meta: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = 'toolpccc-db';
const DB_VERSION = 3;

@Injectable({ providedIn: 'root' })
export class DbService {
  private dbPromise: Promise<IDBPDatabase<PcccDB>>;

  constructor() {
    this.dbPromise = openDB<PcccDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('coso')) {
          const s = db.createObjectStore('coso', { keyPath: 'id' });
          s.createIndex('by-ten', 'tenCoSo');
        }
        if (!db.objectStoreNames.contains('tailieu')) {
          const s = db.createObjectStore('tailieu', { keyPath: 'id' });
          s.createIndex('by-coso', 'coSoId');
          s.createIndex('by-loai', 'loaiTaiLieu');
        }
        if (!db.objectStoreNames.contains('tailieu_files')) {
          db.createObjectStore('tailieu_files', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('doi_pccc')) {
          const s = db.createObjectStore('doi_pccc', { keyPath: 'id' });
          s.createIndex('by-coso', 'coSoId');
        }
        if (!db.objectStoreNames.contains('noi_quy')) {
          const s = db.createObjectStore('noi_quy', { keyPath: 'id' });
          s.createIndex('by-coso', 'coSoId');
        }
        if (!db.objectStoreNames.contains('pc04')) {
          const s = db.createObjectStore('pc04', { keyPath: 'id' });
          s.createIndex('by-coso', 'coSoId');
        }
        if (!db.objectStoreNames.contains('phuong_an')) {
          const s = db.createObjectStore('phuong_an', { keyPath: 'id' });
          s.createIndex('by-coso', 'coSoId');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta');
        }
      },
    });
  }

  async db() {
    return this.dbPromise;
  }

  // ----- CoSo -----
  async listCoSo(): Promise<CoSo[]> {
    return (await this.db()).getAll('coso');
  }
  async getCoSo(id: string): Promise<CoSo | undefined> {
    return (await this.db()).get('coso', id);
  }
  async saveCoSo(x: CoSo): Promise<void> {
    x.updatedAt = new Date().toISOString();
    await (await this.db()).put('coso', x);
  }
  async deleteCoSo(id: string): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(
      ['coso', 'tailieu', 'tailieu_files', 'doi_pccc', 'noi_quy', 'pc04', 'phuong_an'],
      'readwrite',
    );
    await tx.objectStore('coso').delete(id);
    for (const s of ['tailieu', 'doi_pccc', 'noi_quy', 'pc04', 'phuong_an'] as const) {
      const store = tx.objectStore(s);
      const idx = store.index('by-coso');
      let cursor = await idx.openCursor(IDBKeyRange.only(id));
      const fileIds: string[] = [];
      while (cursor) {
        if (s === 'tailieu') fileIds.push(cursor.value.id);
        await cursor.delete();
        cursor = await cursor.continue();
      }
      if (s === 'tailieu') {
        const fs = tx.objectStore('tailieu_files');
        for (const fid of fileIds) await fs.delete(fid);
      }
    }
    await tx.done;
  }

  // ----- TaiLieu -----
  async listTaiLieu(coSoId?: string): Promise<TaiLieu[]> {
    const db = await this.db();
    if (!coSoId) return db.getAll('tailieu');
    return db.getAllFromIndex('tailieu', 'by-coso', coSoId);
  }
  async getTaiLieu(id: string): Promise<TaiLieu | undefined> {
    return (await this.db()).get('tailieu', id);
  }
  async saveTaiLieu(x: TaiLieu, file?: Blob): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(['tailieu', 'tailieu_files'], 'readwrite');
    await tx.objectStore('tailieu').put(x);
    if (file) await tx.objectStore('tailieu_files').put({ id: x.id, blob: file });
    await tx.done;
  }
  async deleteTaiLieu(id: string): Promise<void> {
    const db = await this.db();
    const tx = db.transaction(['tailieu', 'tailieu_files'], 'readwrite');
    await tx.objectStore('tailieu').delete(id);
    await tx.objectStore('tailieu_files').delete(id);
    await tx.done;
  }
  async getTaiLieuFile(id: string): Promise<Blob | undefined> {
    const rec = await (await this.db()).get('tailieu_files', id);
    return rec?.blob;
  }

  // ----- DoiPCCC -----
  async listDoi(coSoId?: string): Promise<DoiPCCC[]> {
    const db = await this.db();
    if (!coSoId) return db.getAll('doi_pccc');
    return db.getAllFromIndex('doi_pccc', 'by-coso', coSoId);
  }
  async getDoi(id: string): Promise<DoiPCCC | undefined> {
    return (await this.db()).get('doi_pccc', id);
  }
  async saveDoi(x: DoiPCCC): Promise<void> {
    x.updatedAt = new Date().toISOString();
    await (await this.db()).put('doi_pccc', x);
  }
  async deleteDoi(id: string): Promise<void> {
    await (await this.db()).delete('doi_pccc', id);
  }

  // ----- NoiQuy -----
  async listNoiQuy(coSoId?: string): Promise<NoiQuyPCCC[]> {
    const db = await this.db();
    if (!coSoId) return db.getAll('noi_quy');
    return db.getAllFromIndex('noi_quy', 'by-coso', coSoId);
  }
  async getNoiQuy(id: string): Promise<NoiQuyPCCC | undefined> {
    return (await this.db()).get('noi_quy', id);
  }
  async saveNoiQuy(x: NoiQuyPCCC): Promise<void> {
    x.updatedAt = new Date().toISOString();
    await (await this.db()).put('noi_quy', x);
  }
  async deleteNoiQuy(id: string): Promise<void> {
    await (await this.db()).delete('noi_quy', id);
  }

  // ----- PC04 -----
  async listPC04(coSoId?: string): Promise<BaoCaoPC04[]> {
    const db = await this.db();
    if (!coSoId) return db.getAll('pc04');
    return db.getAllFromIndex('pc04', 'by-coso', coSoId);
  }
  async getPC04(id: string): Promise<BaoCaoPC04 | undefined> {
    return (await this.db()).get('pc04', id);
  }
  async savePC04(x: BaoCaoPC04): Promise<void> {
    x.updatedAt = new Date().toISOString();
    await (await this.db()).put('pc04', x);
  }
  async deletePC04(id: string): Promise<void> {
    await (await this.db()).delete('pc04', id);
  }

  // ----- Phuong An -----
  async listPhuongAn(coSoId?: string): Promise<PhuongAnChuaChay[]> {
    const db = await this.db();
    if (!coSoId) return db.getAll('phuong_an');
    return db.getAllFromIndex('phuong_an', 'by-coso', coSoId);
  }
  async getPhuongAn(id: string): Promise<PhuongAnChuaChay | undefined> {
    return (await this.db()).get('phuong_an', id);
  }
  async savePhuongAn(x: PhuongAnChuaChay): Promise<void> {
    x.updatedAt = new Date().toISOString();
    await (await this.db()).put('phuong_an', x);
  }
  async deletePhuongAn(id: string): Promise<void> {
    await (await this.db()).delete('phuong_an', id);
  }

  // ----- Full dump / restore -----
  async exportAll() {
    const db = await this.db();
    const [coso, tailieu, doi_pccc, noi_quy, pc04, phuong_an, fileEntries] =
      await Promise.all([
        db.getAll('coso'),
        db.getAll('tailieu'),
        db.getAll('doi_pccc'),
        db.getAll('noi_quy'),
        db.getAll('pc04'),
        db.getAll('phuong_an'),
        db.getAll('tailieu_files'),
      ]);
    return { coso, tailieu, doi_pccc, noi_quy, pc04, phuong_an, files: fileEntries };
  }

  async clearAll() {
    const db = await this.db();
    const tx = db.transaction(
      ['coso', 'tailieu', 'tailieu_files', 'doi_pccc', 'noi_quy', 'pc04', 'phuong_an'],
      'readwrite',
    );
    await Promise.all([
      tx.objectStore('coso').clear(),
      tx.objectStore('tailieu').clear(),
      tx.objectStore('tailieu_files').clear(),
      tx.objectStore('doi_pccc').clear(),
      tx.objectStore('noi_quy').clear(),
      tx.objectStore('pc04').clear(),
      tx.objectStore('phuong_an').clear(),
    ]);
    await tx.done;
  }

  async bulkImport(data: {
    coso: CoSo[];
    tailieu: TaiLieu[];
    doi_pccc: DoiPCCC[];
    noi_quy: NoiQuyPCCC[];
    pc04: BaoCaoPC04[];
    phuong_an?: PhuongAnChuaChay[];
    files: { id: string; blob: Blob }[];
  }) {
    const db = await this.db();
    const tx = db.transaction(
      ['coso', 'tailieu', 'tailieu_files', 'doi_pccc', 'noi_quy', 'pc04', 'phuong_an'],
      'readwrite',
    );
    for (const x of data.coso) await tx.objectStore('coso').put(x);
    for (const x of data.tailieu) await tx.objectStore('tailieu').put(x);
    for (const x of data.files) await tx.objectStore('tailieu_files').put(x);
    for (const x of data.doi_pccc) await tx.objectStore('doi_pccc').put(x);
    for (const x of data.noi_quy) await tx.objectStore('noi_quy').put(x);
    for (const x of data.pc04) await tx.objectStore('pc04').put(x);
    for (const x of data.phuong_an ?? []) await tx.objectStore('phuong_an').put(x);
    await tx.done;
  }
}
