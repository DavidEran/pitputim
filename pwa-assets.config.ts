import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// Regenerate the icons with `npm run icons` after changing public/icon.svg.
// The SVG is full-bleed, so no padding: the iPad home screen rounds the corners itself.
export default defineConfig({
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, padding: 0, resizeOptions: { background: '#3A7D44' } },
    apple: { ...minimal2023Preset.apple, padding: 0, resizeOptions: { background: '#3A7D44' } },
  },
  images: ['public/icon.svg'],
})
