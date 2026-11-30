import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';
import testRunner from 'node:test/runner';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

// We'll run the test file using the node:test runner with the experimental specifier resolution
// and ensure the module resolution works for the src/ files.
const testFile = fileURLToPath(new URL('./tests/unit4-lesson1-regression.test.js', import.meta.url));

// Use the node:test module directly to run the test file
import { runTests } from 'node:test';

async function main() {
  const results = await runTests([testFile], {
    experimentalSpecifierResolution: 'node',
    // We'll provide the base URL for the test file
    // and ensure the imports in the test file resolve correctly.
  });
  console.log(results);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
