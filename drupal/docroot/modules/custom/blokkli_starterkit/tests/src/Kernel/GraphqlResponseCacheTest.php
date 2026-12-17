<?php

declare(strict_types=1);

namespace Drupal\Tests\blokkli_starterkit\Kernel;

use Drupal\Component\Serialization\Json;
use Drupal\graphql\Entity\Server;
use Drupal\graphql_security\Routing\GraphqlSecurityAccessCheck;
use Drupal\KernelTests\KernelTestBase;
use Drupal\node\Entity\Node;
use Drupal\node\Entity\NodeType;
use Drupal\node\NodeInterface;
use Drupal\user\RoleInterface;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\RunTestsInSeparateProcesses;
use Symfony\Component\HttpFoundation\Request;

/**
 * Tests GraphQL requests that graphql_extra_cache stores and answers.
 *
 * The cache serializes the result, so a result that cannot be serialized
 * fails the request.
 */
#[Group('blokkli_starterkit')]
#[RunTestsInSeparateProcesses]
class GraphqlResponseCacheTest extends KernelTestBase {

  private const TOKEN = 'frontend-token';

  private const QUERY = 'query node($id: ID!) { entityById(entityType: NODE, id: $id) { label } }';

  /**
   * {@inheritdoc}
   */
  protected static $modules = [
    'system',
    'user',
    'field',
    'file',
    'filter',
    'node',
    'text',
    'typed_data',
    'graphql',
    'graphql_core_schema',
    'graphql_extra_cache',
    'graphql_security',
  ];

  /**
   * The node that the query asks for.
   */
  private NodeInterface $node;

  /**
   * {@inheritdoc}
   */
  protected function setUp(): void {
    parent::setUp();
    $this->installEntitySchema('user');
    $this->installEntitySchema('node');
    $this->installSchema('node', ['node_access']);
    $this->installConfig(['filter', 'node', 'system', 'user']);
    $this->setSetting('access_graphql.token', self::TOKEN);
    user_role_grant_permissions(RoleInterface::ANONYMOUS_ID, ['access content']);
    NodeType::create(['type' => 'page', 'name' => 'Page'])->save();
    $this->node = Node::create(['type' => 'page', 'title' => 'First title']);
    $this->node->save();

    Server::create([
      'schema' => 'core_composable',
      'name' => 'graphql',
      'endpoint' => '/graphql',
      'caching' => TRUE,
      'schema_configuration' => [
        'core_composable' => [
          'extensions' => ['entity_query' => 'entity_query'],
          'enabled_entity_types' => ['node' => 1],
          'entity_base_fields' => ['fields' => ['label' => 'label']],
        ],
      ],
      'persisted_queries_settings' => [
        'dynamic_cached_persisted_query' => ['weight' => 0],
      ],
    ])->save();
    $this->container->get('router.builder')->rebuild();
  }

  /**
   * The second request is answered from the cache with the same content.
   */
  public function testSecondRequestIsAnsweredFromCache(): void {
    $first = $this->request();
    $this->assertSame(['data' => ['entityById' => ['label' => 'First title']]], $first);
    $query = $this->container->get('cache.graphql_extra_cache.query')->get(hash('sha256', self::QUERY));
    $this->assertSame(self::QUERY, $query->data ?? NULL);

    // Written without the entity API, so that no cache tag is invalidated.
    $this->container->get('database')->update('node_field_data')->fields(['title' => 'Second title'])->execute();
    $this->container->get('entity_type.manager')->getStorage('node')->resetCache();

    $this->assertSame($first, $this->request());
  }

  /**
   * Saving the node removes the stored answer.
   */
  public function testSavingTheNodeUpdatesTheAnswer(): void {
    $this->request();

    $this->node->setTitle('Second title')->save();

    $this->assertSame(['data' => ['entityById' => ['label' => 'Second title']]], $this->request());
  }

  /**
   * Sends the query as the frontend does and returns the decoded answer.
   */
  private function request(): array {
    $request = Request::create('/graphql', 'POST', content: Json::encode([
      'query' => self::QUERY,
      'variables' => ['id' => (string) $this->node->id()],
    ]));
    $request->headers->set('Content-Type', 'application/json');
    $request->headers->set(GraphqlSecurityAccessCheck::HEADER, self::TOKEN);

    $response = $this->container->get('http_kernel')->handle($request);

    $this->assertSame(200, $response->getStatusCode());
    return Json::decode((string) $response->getContent());
  }

}
