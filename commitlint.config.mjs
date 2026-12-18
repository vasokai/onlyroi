export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Bodies explain why in full sentences and are not hard-wrapped.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
  },
};
