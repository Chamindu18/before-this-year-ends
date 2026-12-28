import { defineConfig } from 'vite';

// Cache the large, stable Three.js core independently of story and shader edits.
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three-core', test: /three[/\\]build[/\\]three\.core\.js$/ }],
        },
      },
    },
  },
});
