import { describe, it, expect } from 'vitest';
import {
  escapeRegex,
  findForbiddenPipelineKey,
  pickUpdatable,
  queryString
} from '../src/sanitize.js';

describe('escapeRegex', () => {
  it('makes metacharacters literal', () => {
    const pattern = new RegExp(escapeRegex('a.b*(c)'));
    expect(pattern.test('a.b*(c)')).toBe(true);
    expect(pattern.test('axbbbc')).toBe(false);
  });
});

describe('queryString', () => {
  it('accepts one trimmed string', () => {
    expect(queryString('  Engineering ')).toBe('Engineering');
  });

  it('rejects arrays, objects and empty strings', () => {
    expect(queryString(['a', 'b'])).toBeUndefined();
    expect(queryString({ $ne: 'x' })).toBeUndefined();
    expect(queryString('   ')).toBeUndefined();
  });
});

describe('findForbiddenPipelineKey', () => {
  it('allows read-only stages', () => {
    expect(findForbiddenPipelineKey([{ $match: { a: 1 } }, { $group: { _id: '$a' } }])).toBeNull();
  });

  it('finds write stages and server-side JavaScript at any depth', () => {
    expect(findForbiddenPipelineKey([{ $match: {} }, { $out: 'stolen' }])).toBe('$out');
    expect(
      findForbiddenPipelineKey([
        { $facet: { x: [{ $addFields: { y: { $function: { body: 'f', args: [], lang: 'js' } } } }] } }
      ])
    ).toBe('$function');
  });
});

describe('pickUpdatable', () => {
  it('keeps allow-listed fields and drops operators, _id and email', () => {
    expect(pickUpdatable({ salary: 10, $set: { role: 'admin' }, _id: 'x', email: 'e@x.io' })).toEqual({
      salary: 10
    });
  });

  it('returns an empty update for non-objects', () => {
    expect(pickUpdatable(null)).toEqual({});
    expect(pickUpdatable([1, 2])).toEqual({});
  });
});
