# ENTRE no iOS e Android

O repositório mantém a fonte web e a configuração do Capacitor; os diretórios nativos são gerados de forma reproduzível localmente ou pelo GitHub Actions, evitando versionar assets derivados do `dist/`.

## Desenvolvimento local

```bash
pnpm install
cp .env.example .env
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
pnpm exec cap add android
pnpm exec cap sync android
pnpm run cap:open:android
```

Para iOS, use `pnpm exec cap add ios`, `pnpm exec cap sync ios` e `pnpm run cap:open:ios`. O comando `cap:sync` também pode ser usado depois que as plataformas já tiverem sido adicionadas.

## Build automático

O workflow `.github/workflows/mobile-build.yml` gera um APK de debug e um app para o simulador iOS em cada push na branch `main` ou execução manual. Os arquivos são publicados como artefatos da execução do GitHub Actions.

Esses artefatos são para validação. Para publicar na Google Play ou App Store ainda é necessário configurar a assinatura da loja, certificados, provisioning profile, identificadores de pacote e segredos do GitHub. Nenhuma chave privada ou credencial foi adicionada ao repositório.

## Identificadores

- Android application ID: `com.entre.app`
- iOS bundle identifier: `com.entre.app`
- Nome exibido: `ENTRE`

Altere o identificador antes da primeira publicação se você já possuir um bundle ID registrado nas lojas.
