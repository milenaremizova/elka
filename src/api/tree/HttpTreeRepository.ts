import type { BallDraft } from '@/entities/ball';
import type { Tree } from '@/entities/tree';

import { ApiError } from '../ApiError';
import type { TreeRepository } from './TreeRepository';

const TIMEOUT_MS = 15_000;

export class HttpTreeRepository implements TreeRepository {
  private readonly initData: string;
  private readonly fetchFn: typeof fetch;

  constructor(initData: string, fetchFn: typeof fetch = (...args) => fetch(...args)) {
    this.initData = initData;
    this.fetchFn = fetchFn;
  }

  async load(): Promise<Tree> {
    return this.request('/api/tree', 'GET');
  }

  async saveBall(draft: BallDraft): Promise<Tree> {
    return this.request('/api/tree/ball', 'PUT', draft);
  }

  private async request(url: string, method: string, body?: BallDraft): Promise<Tree> {
    const response = await this.fetchFn(url, {
      method,
      headers: {
        Authorization: `tma ${this.initData}`,
        'Content-Type': 'application/json',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new ApiError(response.status, error?.error ?? 'Сервер не отвечает');
    }

    return response.json();
  }
}
