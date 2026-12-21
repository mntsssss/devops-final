module.exports = [{
  files: ['**/*.js'],
  languageOptions: {
    sourceType: 'commonjs',
    globals: { process: 'readonly', fetch: 'readonly', console: 'readonly', setTimeout: 'readonly' }
  },
  rules: {
    'no-undef': 'error',
    'no-unused-vars': 'error',
    'eqeqeq': 'error',
    'semi': ['error', 'always']
  }
}];
