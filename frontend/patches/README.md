# Patches

Patches to npm packages are applied by `bun install`. They are declared under
`patchedDependencies` in `frontend/package.json`. Create or change one with
`bun patch <package>` and `bun patch --commit <path>`.

- `@blokkli%2Feditor@2.0.0-alpha.74.patch`. Written for this repository, for the
  commit of `paragraphs_blokkli` pinned in `drupal/composer.json`. Without it,
  `nuxt prepare` and the build fail with the current `frontend/schema.graphql`.
  - The `publish` mutation takes `languages` instead of `publishIfUnpublished`.
    The patch sends the language of the page open in the editor, also for other
    pages selected in the publish dialog. That is enough while the site has one
    language.
  - `ParagraphsBlokkliParagraphEditContext` has the new object field
    `translations`. The editor requests every field of the type without a
    selection. The patch leaves the field out; the editor does not use it.
  - Remove the patch when the editor is updated to a release that has both
    changes.
