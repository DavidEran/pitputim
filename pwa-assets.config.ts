import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Regenerate the icons with `npm run icons` after changing public/icon.svg, or the one of the trial in public/next-icons.
// The SVG is full-bleed, so no padding: the iPad home screen rounds the corners itself.
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    // The preset cuts the palette to save a few KB, which leaves dots in the soft shades.
    png: { compressionLevel: 9 },
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: { background: '#F0604F' } },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: { background: '#F0604F' } },
  },
  images: ['public/icon.svg', 'public/next-icons/icon.svg'],
})
