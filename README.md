# Sharing SWC loader options silently disables ordinary enum inlining

## Reproduce

```sh
npm ci
npm test
```

Tested with Node 22.23.5 and npm 10.9.9 on Linux. The lockfile pins
`@rspack/core` 2.3.7. The same failure occurs on 2.2.9.

## Expected

Both production builds should inline the imported `Color.Red` as the literal
`"red"`. The rules match disjoint extensions. There are no TSX files, so
only the second rule processes the input.

## Actual

Both builds succeed. Only the control with a shallow copy of the SWC options
for the second rule inlines the value. The test using the same options object
for both rules fails because the emitted code still reads `Color.Red` at runtime.

Compare `dist/independent.js` and `dist/shared.js` after running the tests.
Minification and module concatenation are disabled to make the difference visible.

The loader replaces `options.collectTypeScriptInfo` during normalization.
The first rule converts `exportedEnum: true` to `'all'`. With shared options,
the second rule receives `'all'` and converts it to `'const-only'`.
