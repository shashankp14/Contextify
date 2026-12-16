# Contributing to Contextify

A useful first contribution is checking whether a coding tool gets the same instructions you saw in the preview.

## Try an export without an API key

1. Follow the [quick start](README.md#quick-start) with Node.js 24.
2. On the landing page, open **How it works** and choose **Export**.
3. Download the sample for two different tools. Extract each ZIP into its own empty folder.
4. Compare the project decisions and the tool instructions. Changing tools should preserve the project scope.

## Report a problem

[Open an issue](https://github.com/shashankp14/Contextify/issues/new) with the selected tool, steps to reproduce, expected result and actual result. Say whether you used the built-in sample or a signed-in Studio project. Use a fictional idea and remove account details, tokens and private file contents.

## Propose a change

Fork the repository and make a branch for one change. For export behavior, start with the [export logic](src/lib/context-pack/export.ts) and [file order](src/lib/sequence/order.ts). Include a test that would catch the problem next time.

Run the checks from the repository root after installing dependencies with `npm ci`.

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```

In your pull request, describe what changed for the user, which checks you ran and any steps you could not verify. For documentation changes, preview the Markdown and check the links. Keep local environment files out of commits.
