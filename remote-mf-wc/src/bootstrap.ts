// Standalone harness entry point (http://localhost:4204).
// Registers the custom element so the app works on its own, exactly the way
// the shell triggers it over Module Federation.
import { registerMfWcElement } from './app/bootstrap-element';

registerMfWcElement();
