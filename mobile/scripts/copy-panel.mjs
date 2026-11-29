// Puts the web panel (JDAC Parent) inside the phone app as panel.html, so the app's Tasks tab is the same as the website.
import { copyFileSync, existsSync } from 'node:fs'
const src = new URL('../../web/public/parent/index.html', import.meta.url), dst = new URL('../public/panel.html', import.meta.url)
if (existsSync(src)) { copyFileSync(src, dst); console.log('panel.html copied') } else console.log('panel not found — skipped')
