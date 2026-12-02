export const WALLPAPERS = [
  { id: 'coracao-estrelado', nome: 'Coração Estrelado' },
  { id: 'coracao-van-gogh', nome: 'Coração Van Gogh' },
  { id: 'van-gogh-colagem', nome: 'Noites Van Gogh' },
  { id: 'coraline-chave', nome: 'Coraline' },
  { id: 'astronautas-lua', nome: 'Astronautas' },
  { id: 'wall-e-eva', nome: 'Wall-E & Eva' },
  { id: 'maos-planeta', nome: 'Mãos e Planeta' },
  { id: 'rede-neon', nome: 'Rede Neon' },
  { id: 'ia-criacao', nome: 'Criação' },
  { id: 'kuromi', nome: 'Kuromi' },
  { id: 'sanrio-trio', nome: 'Sanrio' },
]
export const PADRAO = 'coracao-estrelado'
export const src = (id) => `/wallpapers/${id}.webp`
export const thumb = (id) => `/wallpapers/${id}-thumb.webp`
