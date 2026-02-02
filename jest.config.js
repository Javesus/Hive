module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  // Ensure Jest looks for your specific test file extension
  testMatch: ['**/tests/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
};