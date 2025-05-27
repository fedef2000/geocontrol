import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Networks E2E", () => {
  let token: string;
  let viewerToken: string;
  const originalCode = "NET_TEST";
  const updatedCode = "NET_TEST_UPDATE";

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
    viewerToken = generateToken(TEST_USERS.viewer);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("should retrieve an empty array", async () => {
    const res = await request(app)
      .get("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(0);
  });

  it("should create a new network", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .send({
        code: originalCode,
        name: "Test Network",
        description: "This is a test network"
      });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({});
  });

  it("try to create a network without network code", async () => {
    const res = await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${token}`)
        .set("Content-Type", "application/json")
        .send({
          name: "Test Network",
          description: "This is a test network"
        });

    expect(res.status).toBe(400);
  })

  it("try to create a network with insufficient rights", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${viewerToken}`)
      .set("Content-Type", "application/json")
      .send({
        code: "NET_TEST_VIEWER",
        name: "Test Network Viewer",
        description: "This is a test network created by viewer"
      });

    expect(res.status).toBe(403);

  })

  it("try to create a network with the same code", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .send({
        code: originalCode,
        name: "Test Network Duplicate",
        description: "This is a test network with duplicate code"
      });

    expect(res.status).toBe(409);
  })

  it("retrieve an array with one element", async () => {
    const res = await request(app)
        .get("/api/v1/networks")
        .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    const netcode = res.body[0].code;
    expect(netcode).toBe(originalCode);
  });

  it("retrieve a specific network", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${originalCode}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.code).toBe(originalCode);
  });

  it("try to retrieve a network that doesn't exist", async () => {
    const wrongCode = "WRONG_CODE";
    const res = await request(app)
        .get(`/api/v1/networks/${wrongCode}`)
        .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it("update a network", async () => {
    const res = await request(app)
      .patch(`/api/v1/networks/${originalCode}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .send({
        code: updatedCode,
        name: "Updated Network Name",
        description: "Updated description"
      });
    expect(res.status).toBe(204);

    const res2 = await request(app)
        .get(`/api/v1/networks/${updatedCode}`)
        .set("Authorization", `Bearer ${token}`);
    expect(res2.status).toBe(200);
    expect(res2.body.code).toBe(updatedCode);
  });

    it("Update a network without network code", async () => {
        await request(app)
            .post("/api/v1/networks")
            .set("Authorization", `Bearer ${token}`)
            .set("Content-Type", "application/json")
            .send({
                code: "NET01",
                name: "Test Network Duplicate",
                description: "This is a test network with duplicate code"
            });

        const res = await request(app)
            .patch(`/api/v1/networks/NET01`)
            .set("Authorization", `Bearer ${token}`)
            .set("Content-Type", "application/json")
            .send({
                name: "Updated Network Name",
                description: "Updated description"
            });
        expect(res.status).toBe(204);
    });

    it("try to update a network with a code that already exists", async () => {
        const res = await request(app)
            .patch(`/api/v1/networks/${updatedCode}`)
            .set("Authorization", `Bearer ${token}`)
            .set("Content-Type", "application/json")
            .send({
                code: "NET01",
                name: "Updated Network Name",
                description: "Updated description"
            });
        expect(res.status).toBe(409);
    })
    it("try to update a network with insufficient rights", async () => {
    const res = await request(app)
        .patch(`/api/v1/networks/${updatedCode}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .set("Content-Type", "application/json")
        .send({
          code: "NEW_CODE",
          name: "Updated Network Name",
          description: "Updated description"
        });
    expect(res.status).toBe(403);
  });

  it("try to update a network that doesn't exist", async () => {
    const wrongCode = "WRONG_CODE";
    const res = await request(app)
      .patch(`/api/v1/networks/${wrongCode}`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .send({
        code: "NEW_CODE",
        name: "New Network Name",
        description: "New description"
      });

    expect(res.status).toBe(404);
  })


  it("delete a network", async () => {
    const res = await request(app)
      .delete(`/api/v1/networks/${updatedCode}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);

    const res2 = await request(app)
      .get(`/api/v1/networks/${updatedCode}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res2.status).toBe(404);
  });

  it("try to delete a network that doesn't exist", async () => {
    const wrongCode = "WRONG_CODE";
    const res = await request(app)
        .delete(`/api/v1/networks/${wrongCode}`)
        .set("Authorization", `Bearer ${token}`)

    expect(res.status).toBe(404);
  })
    it("try to delete a network with insufficient rights", async () => {
        const res = await request(app)
            .delete(`/api/v1/networks/NET01`)
            .set("Authorization", `Bearer ${viewerToken}`);

        expect(res.status).toBe(403);
    });
});
