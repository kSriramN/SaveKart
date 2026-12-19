import { build } from 'vite'
import { mkdir, copyFile } from 'node:fs/promises'

const result = await build()
const bundle = Array.isArray(result) ? result[0] : result
await mkdir('pages', { recursive: true })
for (const extension of ['js', 'css']) {
  const asset = bundle.output.find(file => file.fileName.endsWith('.' + extension))
  await copyFile('dist/' + asset.fileName, 'pages/app.' + extension)
}
