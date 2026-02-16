/**
 * MSW Browser Setup
 * This starts the mock service worker to intercept API requests
 */
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);
