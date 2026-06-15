const { withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');

// =============================================================================
// MODULE FEDERATION + WEB COMPONENT (hybrid remote)
//
// The shell loads this remote over Module Federation (remoteEntry.js), but what
// it exposes is NOT an Angular component — it is a function that registers a
// native custom element (@angular/elements, Shadow DOM).
//
// We deliberately share NOTHING. The remote bundles its own Angular 20 + PrimeNG
// 20 and renders inside Shadow DOM, so it stays fully version-independent from
// the Angular 21 shell. That independence — MF for runtime loading, Web
// Component for isolation — is the whole point of this hybrid.
// =============================================================================
const mfConfig = withModuleFederationPlugin({
  name: 'mfWc',
  exposes: {
    './web-component': './src/app/bootstrap-element.ts'
  },
  shared: {}
});

module.exports = {
  ...mfConfig,
  devServer: {
    ...(mfConfig.devServer || {}),
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': '*'
    }
  }
};
