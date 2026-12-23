/**
 * Store de favoritos com persistência em IndexedDB.
 *
 * - A interface pública (`subscribe`, `getSnapshot`, `toggle`) continua
 *   compatível com `useSyncExternalStore`.
 * - A hidratação é assíncrona: o app abre com um snapshot vazio e é
 *   notificado quando o IndexedDB responde.
 * - Favoritos antigos em `localStorage` são migrados uma única vez.
 * - Sem IndexedDB (modo privado restrito, ambiente de teste), tudo funciona
 *   em memória e o app não quebra.
 * - `BroadcastChannel` sincroniza abas abertas quando disponível.
 */
const DB_NAME = 'pokemon-explorer'
const DB_VERSION = 1
const STORE_NAME = 'favorites'
const LEGACY_STORAGE_KEY = 'pokemon-explorer:favorites'
const CHANNEL_NAME = 'pokemon-explorer:favorites'

let favorites = new Set()
let isHydrated = false
let dbPromise = null
let hydrationPromise = null
let writeChain = Promise.resolve()
let channel
let pendingOperations = []
const listeners = new Set()

function isValidId(value) {
  const id = Number(value)
  return Number.isInteger(id) && id > 0
}

function normalizeIds(values) {
  if (!Array.isArray(values)) return null
  return [...new Set(values.map(Number).filter(isValidId))]
}

function readLegacyIds() {
  if (typeof window === 'undefined') return []

  try {
    const parsed = JSON.parse(window.localStorage.getItem(LEGACY_STORAGE_KEY) ?? '[]')
    return normalizeIds(parsed) ?? []
  } catch {
    return []
  }
}

function clearLegacyIds() {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // Sem permissão para limpar: os dados já estão no IndexedDB.
  }
}

function openDatabase() {
  if (typeof window === 'undefined' || !window.indexedDB) return Promise.resolve(null)

  return new Promise((resolve) => {
    let settled = false
    let request

    const finish = (db) => {
      if (settled) {
        db?.close?.()
        return
      }
      settled = true
      resolve(db)
    }

    try {
      request = window.indexedDB.open(DB_NAME, DB_VERSION)
    } catch {
      resolve(null)
      return
    }

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => finish(request.result)
    request.onerror = () => finish(null)
    request.onblocked = () => finish(null)
  })
}

function readStoredIds(db) {
  return new Promise((resolve) => {
    if (!db) {
      resolve([])
      return
    }

    let transaction
    try {
      transaction = db.transaction(STORE_NAME, 'readonly')
    } catch {
      resolve([])
      return
    }

    const request = transaction.objectStore(STORE_NAME).getAll()
    request.onsuccess = () => {
      const records = Array.isArray(request.result) ? request.result : []
      resolve(normalizeIds(records.map((record) => record?.id)) ?? [])
    }
    request.onerror = () => resolve([])
  })
}

function writeAllIds(db, ids) {
  return new Promise((resolve) => {
    if (!db) {
      resolve(false)
      return
    }

    let transaction
    try {
      transaction = db.transaction(STORE_NAME, 'readwrite')
      const store = transaction.objectStore(STORE_NAME)
      store.clear()
      ids.forEach((id) => store.put({ id, addedAt: new Date().toISOString() }))
    } catch {
      resolve(false)
      return
    }

    transaction.oncomplete = () => resolve(true)
    transaction.onerror = () => resolve(false)
    transaction.onabort = () => resolve(false)
  })
}

function persist() {
  // Snapshot no momento da chamada: escritas são serializadas para nunca
  // intercalar clear/put de duas mutações rápidas.
  const snapshot = [...favorites]

  writeChain = writeChain
    .then(async () => {
      const db = await dbPromise
      return db ? writeAllIds(db, snapshot) : false
    })
    .catch(() => false)

  return writeChain
}

function getChannel() {
  if (channel !== undefined) return channel

  if (typeof window === 'undefined' || typeof window.BroadcastChannel === 'undefined') {
    channel = null
    return channel
  }

  try {
    channel = new window.BroadcastChannel(CHANNEL_NAME)
    channel.onmessage = (event) => {
      const ids = normalizeIds(event.data?.ids)
      if (!ids) return
      favorites = new Set(ids)
      emit()
    }
  } catch {
    channel = null
  }

  return channel
}

function broadcast() {
  const activeChannel = getChannel()
  if (!activeChannel) return

  try {
    activeChannel.postMessage({ type: 'favorites-updated', ids: [...favorites] })
  } catch {
    // Canal fechado/indisponível: a persistência principal segue funcionando.
  }
}

function emit() {
  listeners.forEach((listener) => {
    try {
      listener()
    } catch {
      // Um assinante com erro não pode derrubar os demais.
    }
  })
}

function applyOperation(target, operation) {
  if (operation.type === 'toggle') {
    if (target.has(operation.id)) target.delete(operation.id)
    else target.add(operation.id)
    return
  }

  if (operation.type === 'add') {
    operation.ids.forEach((id) => target.add(id))
  }
}

function hydrate() {
  if (hydrationPromise) return hydrationPromise

  hydrationPromise = (async () => {
    const db = await openDatabase()
    dbPromise = db

    const storedIds = await readStoredIds(db)
    const legacyIds = readLegacyIds()
    const merged = new Set([...storedIds, ...legacyIds])

    const queued = pendingOperations
    pendingOperations = []
    queued.forEach((operation) => applyOperation(merged, operation))

    favorites = merged
    isHydrated = true

    // Migra a chave antiga somente depois de a escrita no IndexedDB dar certo.
    if (db && (legacyIds.length > 0 || queued.length > 0)) {
      const persisted = await writeAllIds(db, [...favorites])
      if (persisted && legacyIds.length > 0) clearLegacyIds()
    }

    emit()
  })().catch(() => {
    // Fallback silencioso: mantém o que estiver em memória.
    isHydrated = true
    emit()
  })

  return hydrationPromise
}

function toggle(id) {
  const numericId = Number(id)
  if (!isValidId(numericId)) return false

  const next = new Set(favorites)
  if (next.has(numericId)) next.delete(numericId)
  else next.add(numericId)
  favorites = next

  if (isHydrated) {
    persist()
    broadcast()
  } else {
    pendingOperations.push({ type: 'toggle', id: numericId })
  }

  emit()
  return favorites.has(numericId)
}

function addMany(ids) {
  const validIds = normalizeIds(ids) ?? []
  const added = validIds.filter((id) => !favorites.has(id))
  if (added.length === 0) return 0

  const next = new Set(favorites)
  added.forEach((id) => next.add(id))
  favorites = next

  if (isHydrated) {
    persist()
    broadcast()
  } else {
    pendingOperations.push({ type: 'add', ids: added })
  }

  emit()
  return added.length
}

async function getIds() {
  await hydrate()
  return [...favorites].sort((a, b) => a - b)
}

export const favoritesStore = {
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  getSnapshot() {
    return favorites
  },

  isFavorite(id) {
    return favorites.has(Number(id))
  },

  toggle,
  addMany,
  getIds,
  ready: hydrate,
}

// Hidratação oportunista: assinantes são notificados quando os dados chegam.
void hydrate()
