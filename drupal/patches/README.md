# Patches

Patches to Drupal core and contributed projects are applied by
[cweagans/composer-patches](https://github.com/cweagans/composer-patches)
during `composer install`. They are declared under `extra.patches` in
`drupal/composer.json` and recorded in `drupal/patches.lock.json`.

- `graphql--3623248-execution-result-sleep.patch`, from
  <https://www.drupal.org/node/3623248>. Without it, every GraphQL request fails
  with webonyx/graphql-php 15.52.1 or later. Remove it when drupal/graphql has
  the fix.
- `graphql_core_schema--token-access-max-age.patch`. Since 1.0.30,
  graphql_security gives requests with the frontend's token a max-age of 0, and
  the frontend then sends every page with `cdn-cache-control: private`. The
  patch is safe only while the query route has the `no_cache` option;
  `GraphqlTokenAccessTest` checks both.
- The lock file decides what is applied. After changing `extra.patches`, run
  `composer patches-relock` and then `composer patches-repatch` in `drupal/`.
- The other `.patch` and `.diff` files in this directory are not referenced by
  either file.
