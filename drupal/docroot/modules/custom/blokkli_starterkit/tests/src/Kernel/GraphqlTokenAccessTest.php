<?php

declare(strict_types=1);

namespace Drupal\Tests\blokkli_starterkit\Kernel;

use Drupal\Core\Access\AccessResult;
use Drupal\Core\Cache\Cache;
use Drupal\Core\Session\AnonymousUserSession;
use Drupal\graphql\Entity\Server;
use Drupal\graphql_security\Routing\GraphqlSecurityAccessCheck;
use Drupal\KernelTests\KernelTestBase;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\RunTestsInSeparateProcesses;

/**
 * Tests access to the GraphQL query route with the frontend's token.
 *
 * Drupal merges the max-age of the route's access result into the response,
 * and the frontend marks a page private when a response has a max-age of 0.
 */
#[Group('blokkli_starterkit')]
#[RunTestsInSeparateProcesses]
class GraphqlTokenAccessTest extends KernelTestBase {

  private const TOKEN = 'frontend-token';

  private const ROUTE = 'graphql.query.graphql';

  /**
   * {@inheritdoc}
   */
  protected static $modules = [
    'system',
    'user',
    'file',
    'typed_data',
    'graphql',
    'graphql_core_schema',
    'graphql_security',
  ];

  /**
   * {@inheritdoc}
   */
  protected function setUp(): void {
    parent::setUp();
    $this->installEntitySchema('user');
    $this->setSetting('access_graphql.token', self::TOKEN);
    Server::create([
      'schema' => 'core_composable',
      'name' => 'graphql',
      'endpoint' => '/graphql',
    ])->save();
    $this->container->get('router.builder')->rebuild();
  }

  /**
   * The token gives access without limiting how long the response is cached.
   */
  public function testTokenAccessKeepsResponseCacheable(): void {
    $result = $this->checkAccess(self::TOKEN);

    $this->assertTrue($result->isAllowed());
    $this->assertSame(Cache::PERMANENT, $result->getCacheMaxAge());
  }

  /**
   * A missing or wrong token is refused.
   */
  public function testOtherRequestsAreRefused(): void {
    $this->assertFalse($this->checkAccess(NULL)->isAllowed());
    $this->assertFalse($this->checkAccess('guess')->isAllowed());
  }

  /**
   * The page caches skip the route: they would answer without the token.
   */
  public function testPageCachesSkipTheRoute(): void {
    $route = $this->container->get('router.route_provider')->getRouteByName(self::ROUTE);

    $this->assertTrue($route->getOption('no_cache'));
  }

  /**
   * Checks anonymous access to the query route.
   */
  private function checkAccess(?string $token): AccessResult {
    $headers = $this->container->get('request_stack')->getCurrentRequest()->headers;
    $headers->remove(GraphqlSecurityAccessCheck::HEADER);
    if ($token !== NULL) {
      $headers->set(GraphqlSecurityAccessCheck::HEADER, $token);
    }

    $result = $this->container->get('access_manager')->checkNamedRoute(self::ROUTE, [], new AnonymousUserSession(), TRUE);
    $this->assertInstanceOf(AccessResult::class, $result);
    return $result;
  }

}
