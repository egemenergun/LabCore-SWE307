/** Tiny helper that builds a parameterised WHERE clause; values are never concatenated into SQL. */
export class Filters {
  private readonly conditions: string[] = [];
  readonly values: unknown[] = [];

  /** Adds `template` where every `?` stands for the bound value, e.g. add('status = ?', 'open'). */
  add(template: string, value: unknown): this {
    this.values.push(value);
    this.conditions.push(template.replaceAll('?', `$${this.values.length}`));
    return this;
  }

  /** Adds a condition that needs no bound value. */
  addFixed(condition: string): this {
    this.conditions.push(condition);
    return this;
  }

  /** Registers a value and returns its placeholder (for LIMIT / OFFSET). */
  param(value: unknown): string {
    this.values.push(value);
    return `$${this.values.length}`;
  }

  get where(): string {
    return this.conditions.length ? `WHERE ${this.conditions.join(' AND ')}` : '';
  }
}

/** Escapes LIKE wildcards so user input is matched literally. */
export function escapeLike(input: string): string {
  return input.replace(/[\\%_]/g, '\\$&');
}
