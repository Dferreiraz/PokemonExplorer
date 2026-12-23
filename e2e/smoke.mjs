/**
 * Smoke E2E opcional com Playwright.
 *
 * Usa o Chrome/Edge já instalado no sistema (playwright-core não baixa
 * navegadores) e sobe o Vite automaticamente na porta 4173.
 *
 * Execução: npm run test:e2e
 * Requisito: Chrome ou Edge instalado (ou CHROME_PATH apontando para o binário).
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import process from 'node:process'
import { chromium } from 'playwright-core'

const PORT = Number(process.env.E2E_PORT ?? 4173)
const BASE_URL = `http://localhost:${PORT}`
const isWindows = process.platform === 'win32'

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean)

const executablePath = chromeCandidates.find((candidate) => existsSync(candidate))

if (!executablePath) {
  console.error(
    'Nenhum Chrome/Edge encontrado. Instale um navegador ou defina CHROME_PATH antes de rodar o E2E.',
  )
  process.exit(1)
}

async function waitForServer(url, timeoutMs = 60_000) {
  const startedAt = Date.now()

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url)
      if (response.ok) return
    } catch {
      // Servidor ainda subindo.
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }

  throw new Error(`O servidor não respondeu em ${url} dentro de ${timeoutMs} ms.`)
}

function stopServer(server) {
  if (isWindows) {
    spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    server.kill('SIGTERM')
  }
}

const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--strictPort', '--bypass-lock'],
  { stdio: 'ignore' },
)

let browser

try {
  await waitForServer(BASE_URL)

  browser = await chromium.launch({ executablePath, headless: true })
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: 'pt-BR',
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const page = await context.newPage()
  const consoleErrors = []

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => consoleErrors.push(error.message))
  page.setDefaultTimeout(60_000)

  // Home → Explorer
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' })
  await page.getByRole('banner').getByRole('link', { name: 'Explorer', exact: true }).click()
  await page.waitForURL('**/explorer')
  await page.locator('article').first().waitFor()

  // Explorer → modal do primeiro card
  await page
    .getByRole('button', { name: /Ver detalhes de/ })
    .first()
    .click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()

  // Toggle shiny (se o sprite existir)
  const shinyToggle = dialog.getByRole('button', { name: 'Ver versão shiny' })
  if (await shinyToggle.isEnabled()) {
    await shinyToggle.click()
    await dialog.getByRole('button', { name: 'Ver versão padrão' }).waitFor()
  }

  // Favoritar + persistência em IndexedDB
  await dialog.getByRole('button', { name: 'Favoritar' }).click()
  await dialog.getByRole('button', { name: 'Favoritado' }).waitFor()

  const favoritedId = Number(new URL(page.url()).searchParams.get('pokemon'))
  if (!favoritedId) throw new Error('ID do Pokémon favoritado não encontrado na URL.')

  const storedFavorites = await page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open('pokemon-explorer')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const db = request.result
          const transaction = db.transaction('favorites', 'readonly')
          const getAll = transaction.objectStore('favorites').getAll()
          getAll.onsuccess = () => {
            const ids = getAll.result.map((record) => record.id)
            db.close()
            resolve(ids)
          }
          getAll.onerror = () => reject(getAll.error)
        }
      }),
  )
  if (!storedFavorites.includes(favoritedId)) {
    throw new Error(`Favorito ${favoritedId} não encontrado no IndexedDB: ${storedFavorites}`)
  }

  // Copiar link do modal
  await dialog.getByRole('button', { name: 'Copiar link' }).click()
  await dialog.getByText('Link copiado!').waitFor()

  const modalClipboard = await page.evaluate(() => navigator.clipboard.readText())
  if (!modalClipboard.includes('/explorer?pokemon=')) {
    throw new Error(`URL copiada do modal inesperada: ${modalClipboard}`)
  }

  // Recarrega a mesma URL: o modal reabre e o favorito volta do IndexedDB.
  await page.reload({ waitUntil: 'domcontentloaded' })
  const reloadedDialog = page.getByRole('dialog')
  await reloadedDialog.waitFor()
  await reloadedDialog.getByRole('button', { name: 'Favoritado' }).waitFor()

  // Fecha o modal e abre a Pokédex do Pokémon favoritado
  await page.keyboard.press('Escape')
  await reloadedDialog.waitFor({ state: 'detached' })
  await page.goto(`${BASE_URL}/pokedex/${favoritedId}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => document.body.innerText.includes('dados carregados'))

  // Favorito persistiu entre páginas
  await page.getByRole('button', { name: 'Favoritado' }).waitFor()

  // Toggle shiny na Pokédex (se disponível)
  const pokedexShinyToggle = page.getByRole('button', { name: 'Padrão', exact: true })
  if (await pokedexShinyToggle.isEnabled()) {
    await pokedexShinyToggle.click()
    await page.getByRole('button', { name: 'Shiny', exact: true }).waitFor()
  }

  // Copiar link da ficha da Pokédex
  await page.getByRole('button', { name: 'Copiar link' }).click()
  await page.getByRole('button', { name: 'Link copiado!' }).waitFor()

  const pokedexClipboard = await page.evaluate(() => navigator.clipboard.readText())
  if (!/\/pokedex\/\d+$/.test(new URL(pokedexClipboard).pathname)) {
    throw new Error(`URL copiada da Pokédex inesperada: ${pokedexClipboard}`)
  }

  if (consoleErrors.length > 0) {
    throw new Error(`Erros de console encontrados:\n${consoleErrors.join('\n')}`)
  }

  console.log('E2E smoke: OK')
  console.log('  Home → Explorer → modal → shiny → favorito → copiar link → Pokédex')
  console.log(
    '  Favorito persistido no IndexedDB após reload, clipboard validado e console sem erros.',
  )
} finally {
  await browser?.close()
  stopServer(server)
}
