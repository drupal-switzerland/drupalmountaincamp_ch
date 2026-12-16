<?php

declare(strict_types=1);

namespace Drupal\Tests\blokkli_starterkit\Unit;

use Drupal\graphql\GraphQL\Execution\ExecutionResult;
use Drupal\Tests\UnitTestCase;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\Group;

/**
 * Tests that graphql_extra_cache can store a GraphQL result.
 *
 * Covers the patch from https://www.drupal.org/node/3623248.
 */
#[CoversClass(ExecutionResult::class)]
#[Group('blokkli_starterkit')]
class ExecutionResultSerializationTest extends UnitTestCase {

  /**
   * A result with closures as error callbacks survives serialization.
   */
  public function testResultWithClosuresIsSerializable(): void {
    $data = ['root' => 'test'];
    $result = new ExecutionResult($data);
    $result->setErrorFormatter(static fn (\Throwable $error): array => ['message' => $error->getMessage()]);
    $result->setErrorsHandler(static fn (array $errors, callable $formatter): array => array_map($formatter, $errors));
    $result->mergeCacheMaxAge(60);

    $restored = unserialize(serialize($result), ['allowed_classes' => [ExecutionResult::class]]);

    $this->assertInstanceOf(ExecutionResult::class, $restored);
    $this->assertSame(['data' => $data], $restored->toArray());
    $this->assertSame(60, $restored->getCacheMaxAge());
  }

}
