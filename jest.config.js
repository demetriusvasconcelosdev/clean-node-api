// Jest can require ES modules natively starting with Node 24.9.
const [major, minor] = process.versions.node.split('.').map(Number)
const nativeEsm = major > 24 || (major === 24 && minor >= 9)

module.exports = {
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  collectCoverageFrom: ['<rootDir>/src/**/*.ts', '!<rootDir>/src/**/index.ts'],
  coverageDirectory: 'coverage',
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/jest-setup-env.js'],
  globalSetup: '<rootDir>/jest-mongodb-setup.js',
  globalTeardown: '<rootDir>/jest-mongodb-teardown.js',
  transformIgnorePatterns: nativeEsm
    ? ['/node_modules/']
    : ['/node_modules/(?!@faker-js/faker/)'],
  transform: {
    '.+\\.ts$': 'ts-jest',
    '/node_modules/@faker-js/faker/.+\\.js$': [
      'ts-jest',
      { tsconfig: { allowJs: true, isolatedModules: true, module: 'CommonJS' } }
    ]
  },
  moduleNameMapper: {
    '^@/tests/(.*)$': '<rootDir>/tests/$1',
    '^@/(.*)$': '<rootDir>/src/$1'
  }
}
