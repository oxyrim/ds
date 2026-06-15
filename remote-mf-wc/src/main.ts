// Async bootstrap required for Webpack Module Federation.
// (The federated container must initialise before any app code runs.)
import('./bootstrap').catch(err => console.error(err));
