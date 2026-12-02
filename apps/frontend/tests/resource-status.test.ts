import { describe, expect, it } from 'vitest';
import { statusInfrastructureFailure } from '../src/resourceStatus';

describe('resource status infrastructure failures', () => {
  it('explains an APP_ORIGIN mismatch without marking the target offline', () => {
    const failure = statusInfrastructureFailure(new Error('ORIGIN_INVALID'), 'http://homeops.meinkram.info');
    expect(failure.status.state).toBe('unknown');
    expect(failure.warning.message).toContain('APP_ORIGIN');
    expect(failure.warning.message).toContain('http://homeops.meinkram.info');
  });

  it('distinguishes browser/backend network failures from target reachability', () => {
    const failure = statusInfrastructureFailure(new TypeError('NetworkError when attempting to fetch resource.'), 'http://homeops.meinkram.info');
    expect(failure.status).toEqual({ state: 'unknown', message: 'Status unbekannt: Backend nicht erreichbar.' });
    expect(failure.warning.message).toContain('Reverse Proxy');
  });
});
