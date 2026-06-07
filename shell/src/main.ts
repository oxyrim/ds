// Async bootstrap required for Webpack Module Federation
import('./bootstrap').catch(err => console.error(err));
