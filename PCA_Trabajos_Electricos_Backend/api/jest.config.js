module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  setupFiles: ['./jest.env.js'],
  globalSetup: './jest.global.setup.js',
  globalTeardown: './jest.global.teardown.js',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'controller/**/*.js',
    'services/**/*.js',
    'repository/**/*.js',
    'procesos/**/*.js',
    '!**/node_modules/**',
  ],
  testTimeout: 30000,
  verbose: true,
};
