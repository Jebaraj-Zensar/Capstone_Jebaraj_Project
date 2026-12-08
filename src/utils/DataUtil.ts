/** Generates safe, unique, non-secret test data. */
export class DataUtil {
  /** Every repository the tests create starts with this prefix; cleanup deletes nothing else. */
  static readonly TEST_REPOSITORY_PREFIX = 'aiqe-capstone';

  private static readonly TEST_REPOSITORY_PATTERN = new RegExp(`^${DataUtil.TEST_REPOSITORY_PREFIX}-\\d{14}-[a-z0-9]{4}$`);

  /** UTC timestamp as yyyyMMddHHmmss, e.g. 20261208101530. */
  static timestamp(date = new Date()): string {
    return date.toISOString().replace(/\D/g, '').slice(0, 14);
  }

  /** e.g. aiqe-capstone-20261208101530-k3x9 (timestamp + random suffix so parallel runs never collide). */
  static uniqueRepositoryName(): string {
    const suffix = Math.random().toString(36).slice(2, 6).padEnd(4, '0');
    return `${DataUtil.TEST_REPOSITORY_PREFIX}-${DataUtil.timestamp()}-${suffix}`;
  }

  /** True only for names produced by uniqueRepositoryName(). */
  static isTestRepositoryName(name: string): boolean {
    return DataUtil.TEST_REPOSITORY_PATTERN.test(name);
  }

  /** Escapes text for use inside a RegExp, e.g. a repository name containing ".". */
  static escapeRegExp(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /** Lower-case, file-name-safe text: "Search › 'playwright'" -> "search-playwright". */
  static sanitize(text: string, maxLength = 60): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, maxLength);
  }
}
