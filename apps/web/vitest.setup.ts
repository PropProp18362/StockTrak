import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/dom';
import { initializeMockBackend } from './src/mocks/mockBackend';

if (typeof window !== 'undefined') {
  initializeMockBackend();
}

configure({ asyncUtilTimeout: 4000 });
