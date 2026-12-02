// Falha se algum arquivo versionado contiver chave do Supabase ou segredo conhecido.
import { execSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean)
const padroes = [/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\./, /sb_secret_[A-Za-z0-9_-]+/, /sb_publishable_[A-Za-z0-9_-]{10,}/, /service_role/i, /ghp_[A-Za-z0-9]{20,}/]
let ruim = false
for (const f of files) {
  if (!existsSync(f)) continue
  if (/\.(webp|png|jpg|svg)$/.test(f) || f === 'scripts/check-secrets.mjs') continue
  const txt = readFileSync(f, 'utf8')
  for (const p of padroes) if (p.test(txt)) { console.error(`⚠ possível segredo em ${f} (${p})`); ruim = true }
}
if (files.includes('.env')) { console.error('⚠ .env está versionado!'); ruim = true }
if (ruim) process.exit(1)
console.log('✓ nenhum segredo encontrado nos arquivos versionados')
