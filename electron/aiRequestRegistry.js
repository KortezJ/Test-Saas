/**
 * Small map wrapper that makes duplicate-request and cancellation behavior
 * explicit and easy to exercise without booting Electron.
 */
export class ActiveRequestRegistry {
  constructor() {
    this.requests = new Map();
  }

  has(requestId) {
    return this.requests.has(requestId);
  }

  get(requestId) {
    return this.requests.get(requestId);
  }

  set(requestId, request) {
    if (this.requests.has(requestId)) return false;
    this.requests.set(requestId, request);
    return true;
  }

  delete(requestId) {
    return this.requests.delete(requestId);
  }

  clear() {
    this.requests.clear();
  }

  get size() {
    return this.requests.size;
  }

  entries() {
    return this.requests.entries();
  }

  [Symbol.iterator]() {
    return this.requests[Symbol.iterator]();
  }
}

