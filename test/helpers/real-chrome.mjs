// Real-browser tests are explicit because one smoke scenario opens a headed window.
export function realChromeSkipReason(chromeAvailable, env = process.env) {
  if (env.RUN_CHROME_TESTS !== '1') {
    return 'Real Chrome tests are opt-in: npm run test:browser';
  }
  return chromeAvailable ? false : 'Chrome not installed';
}
