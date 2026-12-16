# Patches

Patches to Drupal core and contributed projects are applied by
[cweagans/composer-patches](https://github.com/cweagans/composer-patches)
during `composer install`. They are declared under `extra.patches` in
`drupal/composer.json` and recorded in `drupal/patches.lock.json`.

- One patch is applied: `graphql--3623248-execution-result-sleep.patch`, from
  <https://www.drupal.org/node/3623248>. Without it, every GraphQL request fails
  with webonyx/graphql-php 15.52.1 or later. Remove it when drupal/graphql has
  the fix.
- The lock file decides what is applied. After changing `extra.patches`, run
  `composer patches-relock` and then `composer patches-repatch` in `drupal/`.
- The other `.patch` and `.diff` files in this directory are not referenced by
  either file.
