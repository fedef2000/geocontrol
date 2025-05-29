import {processToken} from "@services/authService";
import {UserType} from "@models/UserType";
import {UnauthorizedError} from "@errors/UnauthorizedError";


describe('authentication service errors', () => {
    it('test without passing token', async () => {
        await expect(processToken(undefined, [UserType.Admin])).rejects.toThrow(UnauthorizedError);
    })
    it('test without passing token', async () => {
        await expect(processToken(null, [UserType.Admin])).rejects.toThrow(UnauthorizedError);
    })
    it('test with invalid token', async () => {
        await expect(processToken("abc aaa", [UserType.Admin])).rejects.toThrow(UnauthorizedError);
    })
    it('test without passing token', async () => {
        await expect(processToken(undefined)).rejects.toThrow(UnauthorizedError);
    })
})