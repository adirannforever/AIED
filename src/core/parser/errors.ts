export class ExpressionError extends Error {
    position: number;

    constructor(message: string, position = 0) {
        super(message);
        this.name = 'ExpressionError';
        this.position = position;
    }
}
