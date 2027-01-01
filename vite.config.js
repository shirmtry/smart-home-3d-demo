import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rolldownOptions: {
      input: { landing: 'index.html', demo: 'demo.html' },
      output: {
        codeSplitting: {
          groups: [{ name: 'three-core', test: /three[\\/]build[\\/]three\.core\.js$/ }],
        },
      },
    },
  },
})
