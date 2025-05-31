import {createAppError} from "@services/errorService";


describe("ErrorService", () => {
    it('test internal server error', () => {
        const err = createAppError({});
        expect(err.code).toBe(500);
    });
})