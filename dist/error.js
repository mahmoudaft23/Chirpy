class BadRequestError extends Error {
    statusCode = 400;
    constructor(message) {
        super(message);
    }
}
class UnauthorizedError extends Error {
    statusCode = 401;
    constructor(message) {
        super(message);
    }
}
class ForbiddenError extends Error {
    statusCode = 403;
    constructor(message) {
        super(message);
    }
}
class NotFoundError extends Error {
    statusCode = 404;
    constructor(message) {
        super(message);
    }
}
export { BadRequestError, UnauthorizedError, ForbiddenError, NotFoundError };
