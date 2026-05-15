const DB_NAME = "stellar-self-custody-wallet";
const DB_VERSION = 1;
const WALLET_STORE = "wallets";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(WALLET_STORE)) {
        db.createObjectStore(WALLET_STORE, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function idbGet<T>(key: IDBValidKey): Promise<T | undefined> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(WALLET_STORE, "readonly");
    const store = transaction.objectStore(WALLET_STORE);
    return await requestToPromise<T | undefined>(store.get(key));
  } finally {
    db.close();
  }
}

export async function idbPut<T>(value: T): Promise<void> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(WALLET_STORE, "readwrite");
    const store = transaction.objectStore(WALLET_STORE);
    await requestToPromise(store.put(value));
  } finally {
    db.close();
  }
}

export async function idbDelete(key: IDBValidKey): Promise<void> {
  const db = await openDatabase();
  try {
    const transaction = db.transaction(WALLET_STORE, "readwrite");
    const store = transaction.objectStore(WALLET_STORE);
    await requestToPromise(store.delete(key));
  } finally {
    db.close();
  }
}
