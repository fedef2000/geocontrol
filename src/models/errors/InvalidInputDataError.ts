import { AppError } from "@errors/AppError";

export class InvalidInputDataError extends AppError {
    constructor(message: string) {
        super(message, 400);
        this.name = "InvalidInputDataError";
    }
}