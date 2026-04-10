export class DuplicateIsbnError extends Error {
  constructor() {
    super('ISBN already exists');
  }
}
