self.onmessage = function (e) {
  var code = e.data.code;
  var testCases = e.data.testCases || [];
  try {
    var fn = new Function(code + "\nreturn typeof solve === 'function' ? solve : null;")();
    if (typeof fn !== "function") {
      self.postMessage({ ok: false, error: "Define a function named solve(...)." });
      return;
    }
    var results = testCases.map(function (tc, idx) {
      var actual = fn.apply(null, tc.input);
      var passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
      return { index: idx + 1, input: tc.input, expected: tc.expected, actual: actual, passed: passed };
    });
    var allPassed = results.every(function (r) { return r.passed; });
    self.postMessage({ ok: true, allPassed: allPassed, results: results });
  } catch (err) {
    self.postMessage({ ok: false, error: String(err && err.message ? err.message : err) });
  }
};
