// Minimal assertion helpers for the mongosh examples.
// Every example script loads this file, runs real commands against a real
// server and fails (non-zero exit) on the first assertion that does not hold.

function show(value) {
  return EJSON.stringify(value, { relaxed: true });
}

function assertEq(actual, expected, label) {
  const a = show(actual);
  const e = show(expected);
  if (a !== e) {
    throw new Error(`FAIL ${label}\n  expected: ${e}\n  actual:   ${a}`);
  }
  print(`ok   ${label}`);
}

function assertTrue(condition, label) {
  if (!condition) {
    throw new Error(`FAIL ${label}`);
  }
  print(`ok   ${label}`);
}

// Runs fn and expects it to throw a server or driver error.
// `expected` is a numeric server error code or a RegExp matched against the message.
function assertThrows(fn, expected, label) {
  try {
    fn();
  } catch (err) {
    const matches =
      typeof expected === 'number' ? err.code === expected : expected.test(String(err.message));
    if (!matches) {
      throw new Error(`FAIL ${label}: threw the wrong error: code=${err.code} ${err.message}`);
    }
    print(`ok   ${label}`);
    return err;
  }
  throw new Error(`FAIL ${label}: expected an error, none was thrown`);
}

// Collects every "stage" name in an explain() plan, whichever engine produced it.
// MongoDB 7+ may wrap the classic plan in winningPlan.queryPlan when the
// slot-based engine runs the query, so walk the whole tree.
function planStages(explain) {
  const stages = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (typeof node.stage === 'string') stages.push(node.stage);
    for (const value of Object.values(node)) walk(value);
  };
  walk(explain.queryPlanner.winningPlan);
  return stages;
}
