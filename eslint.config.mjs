import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'menus/**/*', 'uploads/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
