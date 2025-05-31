import request from "supertest";
import { app } from "@app";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Authentication route e2e)", () => {

    beforeAll(async () => {
        await beforeAllE2e();
    });

    afterAll(async () => {
        await afterAllE2e();
    });

    it("authenticate valid user", async () => {
        const res = await request(app)
            .post("/api/v1/auth")
            .send({
                username: TEST_USERS.admin.username,
                password: TEST_USERS.admin.password,
            });

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("token");
    });

    it("authenticate with invalid password", async () => {
        const res = await request(app)
            .post("/api/v1/auth")
            .send({
                username: TEST_USERS.admin.username,
                password: "wrongPassword",
            });

        expect(res.status).toBe(401);
    })

    it("authenticate without username", async () => {
        const res = await request(app)
            .post("/api/v1/auth")
            .send({
                password: TEST_USERS.admin.password,
            });

        expect(res.status).toBe(400);
    })

    it("authenticate user not found", async () => {
        const res = await request(app)
            .post("/api/v1/auth")
            .send({
                username: "nonExistentUser",
                password: TEST_USERS.admin.password,
            });

        expect(res.status).toBe(404);
    })
});
