import { defineConfig } from 'vite';

// Cache the large, stable Three.js core independently of story and shader edits.
export default defineConfig({
  plugins: [{
    name: 'inline-star-flight',
    async transformIndexHtml(html) {
      const { flightSource } = await import('./worker/flight.mjs')
      return html.replace('/* star-flight */', () => 'const launchFlight = ' + flightSource)
    },
  }],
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
