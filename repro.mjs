import { createMemoryHistory } from '@tanstack/react-router'
import { RouterServer, createRequestHandler, renderRouterToString } from '@tanstack/react-router/ssr/server'
import { chromium } from 'playwright'
import { createElement } from 'react'
import { preview } from 'vite'
import { createAppRouter } from './src/router.js'

const PATHS = ['/posts/intro', '/posts/$postId', '/docs/$slug', '/$anything']

async function requestFromServer(path) {
  const handler = createRequestHandler({
    createRouter: () => createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }) }),
    request: new Request(`http://localhost${path}`),
  })
  const response = await handler(({ responseHeaders, router }) =>
    renderRouterToString({ children: createElement(RouterServer, { router }), responseHeaders, router }),
  )

  return `${response.status} ${response.headers.get('Location') ?? ''}`
}

const app = await preview({ logLevel: 'error', preview: { port: 4173 } })
const browser = await chromium.launch()

async function openInBrowser(path) {
  const page = await browser.newPage()
  await page.goto(`http://localhost:4173${path}`)
  await page.waitForFunction(() => document.querySelector('#app').textContent !== '')
  const result = await page.evaluate(() => `${location.pathname} ("${document.querySelector('#app').textContent}")`)
  await page.close()

  return result
}

console.log(`${'Requested'.padEnd(18)}${'SSR response'.padEnd(26)}Client-only app, after mount`)
for (const path of PATHS) {
  console.log(`${path.padEnd(18)}${(await requestFromServer(path)).padEnd(26)}${await openInBrowser(path)}`)
}

await browser.close()
await app.close()
