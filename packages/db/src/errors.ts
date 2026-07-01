export class ForbiddenResourceError extends Error {
  constructor(resourceName: string) {
    super(`Forbidden resource access: ${resourceName}`);
    this.name = "ForbiddenResourceError";
  }
}
