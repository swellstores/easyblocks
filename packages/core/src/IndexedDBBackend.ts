import {
  Backend,
  Document,
  NoCodeComponentEntry,
  UserDefinedTemplate,
} from "./types";

export interface IndexedDBBackendOptions {
  dbName?: string;
  dbVersion?: number;
  stores?: {
    documents?: string;
    templates?: string;
  };
  idGenerator?: (prefix: string) => string;
}

const DEFAULT_DB_NAME = "easyblocks_sdk_v1";
const DEFAULT_DB_VERSION = 1;
const DEFAULT_DOCUMENTS_STORE = "documents";
const DEFAULT_TEMPLATES_STORE = "templates";

function defaultIdGenerator(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}_${crypto.randomUUID().slice(0, 10)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

/**
 * Generic SSR-safe IndexedDB persistence adapter implementing Easyblocks' `Backend` interface,
 * with automatic fallback to an instance-scoped in-memory Map when IndexedDB is unavailable.
 */
export class IndexedDBBackend implements Backend {
  private readonly dbName: string;
  private readonly dbVersion: number;
  private readonly documentsStore: string;
  private readonly templatesStore: string;
  private readonly generateId: (prefix: string) => string;
  private readonly memoryDocuments = new Map<string, Document>();
  private readonly memoryTemplates = new Map<string, UserDefinedTemplate>();
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  constructor(options: IndexedDBBackendOptions = {}) {
    this.dbName = options.dbName ?? DEFAULT_DB_NAME;
    this.dbVersion = options.dbVersion ?? DEFAULT_DB_VERSION;
    this.documentsStore = options.stores?.documents ?? DEFAULT_DOCUMENTS_STORE;
    this.templatesStore = options.stores?.templates ?? DEFAULT_TEMPLATES_STORE;
    this.generateId = options.idGenerator ?? defaultIdGenerator;
  }

  private openDb(): Promise<IDBDatabase | null> {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      return Promise.resolve(null);
    }
    if (this.dbPromise) {
      return this.dbPromise;
    }
    this.dbPromise = new Promise((resolve) => {
      try {
        const request = window.indexedDB.open(this.dbName, this.dbVersion);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(this.documentsStore)) {
            db.createObjectStore(this.documentsStore, { keyPath: "id" });
          }
          if (!db.objectStoreNames.contains(this.templatesStore)) {
            db.createObjectStore(this.templatesStore, { keyPath: "id" });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  private async getRecord<T>(
    storeName: string,
    key: string,
    memoryMap: Map<string, T>
  ): Promise<T | null> {
    const db = await this.openDb();
    if (!db) {
      return memoryMap.get(key) ?? null;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () =>
        reject(req.error ?? new Error("IndexedDB read error"));
    });
  }

  private async getAllRecords<T>(
    storeName: string,
    memoryMap: Map<string, T>
  ): Promise<T[]> {
    const db = await this.openDb();
    if (!db) {
      return Array.from(memoryMap.values());
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[] | undefined) ?? []);
      req.onerror = () =>
        reject(req.error ?? new Error("IndexedDB getAll error"));
    });
  }

  private async putRecord<T extends { id: string }>(
    storeName: string,
    value: T,
    memoryMap: Map<string, T>
  ): Promise<T> {
    memoryMap.set(value.id, value);
    const db = await this.openDb();
    if (!db) {
      return value;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).put(value);
      req.onsuccess = () => resolve(value);
      req.onerror = () =>
        reject(req.error ?? new Error("IndexedDB write error"));
    });
  }

  private async deleteRecord<T>(
    storeName: string,
    key: string,
    memoryMap: Map<string, T>
  ): Promise<void> {
    memoryMap.delete(key);
    const db = await this.openDb();
    if (!db) {
      return;
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      const req = tx.objectStore(storeName).delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error("IndexedDB delete error"));
    });
  }

  documents = {
    get: async (payload: {
      id: string;
      locale?: string;
    }): Promise<Document> => {
      const doc = await this.getRecord<Document>(
        this.documentsStore,
        payload.id,
        this.memoryDocuments
      );
      if (!doc) {
        throw new Error(`Easyblocks document "${payload.id}" not found`);
      }
      return doc;
    },

    create: async (
      payload: Omit<Document, "id" | "version">
    ): Promise<Document> => {
      const doc: Document = {
        id: this.generateId("doc"),
        version: 1,
        entry: payload.entry,
      };
      return this.putRecord(this.documentsStore, doc, this.memoryDocuments);
    },

    update: async (payload: Document): Promise<Document> => {
      const existing = await this.getRecord<Document>(
        this.documentsStore,
        payload.id,
        this.memoryDocuments
      );
      const nextVersion = Math.max(
        (existing?.version ?? 0) + 1,
        (payload.version ?? 0) + 1
      );
      const updated: Document = {
        id: payload.id,
        version: nextVersion,
        entry: payload.entry,
      };
      return this.putRecord(this.documentsStore, updated, this.memoryDocuments);
    },

    list: async (): Promise<Document[]> => {
      return this.getAllRecords<Document>(
        this.documentsStore,
        this.memoryDocuments
      );
    },

    put: async (doc: Document): Promise<Document> => {
      return this.putRecord(this.documentsStore, doc, this.memoryDocuments);
    },

    delete: async (payload: { id: string }): Promise<void> => {
      await this.deleteRecord(
        this.documentsStore,
        payload.id,
        this.memoryDocuments
      );
    },
  };

  templates = {
    get: async (payload: { id: string }): Promise<UserDefinedTemplate> => {
      const tpl = await this.getRecord<UserDefinedTemplate>(
        this.templatesStore,
        payload.id,
        this.memoryTemplates
      );
      if (!tpl) {
        throw new Error(`Easyblocks template "${payload.id}" not found`);
      }
      return tpl;
    },

    getAll: async (): Promise<UserDefinedTemplate[]> => {
      return this.getAllRecords<UserDefinedTemplate>(
        this.templatesStore,
        this.memoryTemplates
      );
    },

    create: async (payload: {
      label: string;
      entry: NoCodeComponentEntry;
      width?: number;
      widthAuto?: boolean;
    }): Promise<UserDefinedTemplate> => {
      const tpl: UserDefinedTemplate = {
        id: this.generateId("tpl"),
        label: payload.label,
        entry: payload.entry,
        isUserDefined: true,
        width: payload.width,
        widthAuto: payload.widthAuto,
      };
      return this.putRecord(this.templatesStore, tpl, this.memoryTemplates);
    },

    update: async (payload: {
      id: string;
      label: string;
    }): Promise<Omit<UserDefinedTemplate, "entry">> => {
      const existing = await this.getRecord<UserDefinedTemplate>(
        this.templatesStore,
        payload.id,
        this.memoryTemplates
      );
      if (!existing) {
        throw new Error(`Easyblocks template "${payload.id}" not found`);
      }
      const updated: UserDefinedTemplate = {
        ...existing,
        label: payload.label,
      };
      await this.putRecord(this.templatesStore, updated, this.memoryTemplates);
      const { entry: _entry, ...rest } = updated;
      void _entry;
      return rest;
    },

    delete: async (payload: { id: string }): Promise<void> => {
      await this.deleteRecord(
        this.templatesStore,
        payload.id,
        this.memoryTemplates
      );
    },
  };
}

export function createIndexedDBBackend(
  options?: IndexedDBBackendOptions
): IndexedDBBackend {
  return new IndexedDBBackend(options);
}
