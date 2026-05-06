import plugin from 'tailwindcss/plugin'

/** Same px → vw scaling as `pv:` variant (`--px` = 100vw / design width). */
function replacePxWithVwCalc(value) {
  return value.replace(/(\d+(\.\d+)?)px/g, (_, n) => `calc(${n} * var(--px))`)
}

const vwVariantPlugin = plugin(function ({ addVariant }) {
  addVariant('pv', ({ container }) => {
    container.walkRules((rule) => {
      rule.walkDecls((decl) => {
        decl.value = replacePxWithVwCalc(decl.value)
      })
    })
  })
})

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [vwVariantPlugin],
}
