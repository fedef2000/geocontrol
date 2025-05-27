import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import {TestDataSource} from "@test/setup/test-datasource";
import {NetworkDAO} from "@dao/NetworkDAO";
import {GatewayDAO} from "@dao/GatewayDAO";

describe("Gateways E2E", () => {
  let token: string;
  let viewerToken: string;
  const networkCode = "NET01";
  let macAddress = "94:3F:BE:4C:4A:99";
  const updatedMacAddress = "FF:EE:DD:CC:BB:AA";

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
    viewerToken = generateToken(TEST_USERS.viewer);
    // Crea la rete per i test
    await request(app)
        .post("/api/v1/networks")
        .set("Authorization", `Bearer ${token}`)
        .send({
          code: networkCode,
          name: "Gateway Test Network",
          description: "Network for Gateway E2E Tests",
        });
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  beforeEach(async () => {
      await TestDataSource.getRepository(GatewayDAO).clear();
  })
  it("should retrieve an empty array of gateways", async () => {
    const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(0);
  });

  it("try to retrieve a gateway in a network that doesn't exist", async () => {
      const res = await request(app)
          .get(`/api/v1/networks/INVALID_NETWORK/gateways`)
          .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(404);
  })

  it("should create a gateway", async () => {
    const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          macAddress,
          name: "Initial Gateway",
          description: "Gateway for E2E testing",
        });
    expect(res.status).toBe(201);

    const res2 = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`);
    expect(res2.body[0].macAddress).toBe(macAddress)
  });

  it("should not create a gateway without macAddress", async () => {
    const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "No MAC",
          description: "Missing macAddress",
        });
    expect(res.status).toBe(400);
  });

  it("should not create a gateway with duplicate macAddress", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: macAddress,
              name: "Dup Gateway 2",
              description: "Duplicate",
          });

      const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          macAddress: macAddress,
          name: "Dup Gateway 2",
          description: "Duplicate",
        });
    expect(res.status).toBe(409);
  });

  it("should not create a gateway with insufficient rights", async () => {
    const res = await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          macAddress: "11:22:33:44:55:66",
          name: "Viewer Gateway",
          description: "Should fail",
        });
    expect(res.status).toBe(403);
  });

    it("try to create a gateway in a network that doesn't exist", async () => {
        const res = await request(app)
            .post(`/api/v1/networks/INVALID_NETWORK/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                macAddress: "11:22:33:44:55:66",
                name: "Viewer Gateway",
                description: "Should fail",
            });
        expect(res.status).toBe(404);
    })
  it("should retrieve all gateways in a network", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: macAddress,
              name: "Dup Gateway 2",
              description: "Duplicate",
          });

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].macAddress).toBe(macAddress.toUpperCase());
  });

  it("should retrieve a specific gateway", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: macAddress,
              name: "Dup Gateway 2",
              description: "Duplicate",
          });

      const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe(macAddress.toUpperCase());
  });

  it("should return 404 for a non-existent gateway", async () => {
    const res = await request(app)
        .get(`/api/v1/networks/${networkCode}/gateways/00:00:00:00:00:00`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

    it("should return 404 for a non-existent network", async () => {
        const res = await request(app)
            .get(`/api/v1/networks/WRONG_NET/gateways/${macAddress}`)
            .set("Authorization", `Bearer ${token}`);
        expect(res.status).toBe(404);
    });

    // Update tests


  it("should update the gateway including macAddress", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: macAddress,
              name: "Dup Gateway 2",
              description: "Duplicate",
          });

      const res = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          macAddress: updatedMacAddress,
          name: "Updated E2E Gateway",
          description: "Updated description",
        });
    expect(res.status).toBe(204);
  });

  it("should update a gateway without macAddress", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: macAddress,
              name: "Dup Gateway 2",
              description: "Duplicate",
          });
    const res = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "No MAC Update",
          description: "Still works",
        });
    expect(res.status).toBe(204);
  });

  it("should not update a gateway to a duplicate macAddress", async () => {
      await request(app)
            .post(`/api/v1/networks/${networkCode}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                macAddress: macAddress,
                name: "Dup MAC Gateway",
                description: "For duplicate test",
            });
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: "AA:BB:CC:DD:EE:FF",
              name: "Dup MAC Gateway",
              description: "For duplicate test",
          });

      const res = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          macAddress: "AA:BB:CC:DD:EE:FF",
          name: "Dup MAC Update",
          description: "Should fail",
        });
      expect(res.status).toBe(409);
  });

  it("should not update a gateway with insufficient rights", async () => {
    const res = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          name: "Viewer Update",
          description: "Should fail",
        });
    expect(res.status).toBe(403);
  });

  it("should return 404 when updating a non-existent gateway", async () => {
    const res = await request(app)
        .patch(`/api/v1/networks/${networkCode}/gateways/00:00:00:00:00:00`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          name: "Not Found",
          description: "Should fail",
        });
    expect(res.status).toBe(404);
  });

  it("should delete the gateway", async () => {

    await request(app)
        .post(`/api/v1/networks/${networkCode}/gateways`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          macAddress: macAddress,
          name: "Gateway to Delete",
          description: "For deletion test",
        });

      const res = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });

  it("should return 404 when deleting a non-existent gateway", async () => {
    const res = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/00:00:00:00:00:00`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  it("should not delete a gateway with insufficient rights", async () => {
      const res = await request(app)
        .delete(`/api/v1/networks/${networkCode}/gateways/12:34:56:78:9A:BC`)
        .set("Authorization", `Bearer ${viewerToken}`);
    expect(res.status).toBe(403);
  });

  it("should delete the network after gateway tests", async () => {
    const res = await request(app)
        .delete(`/api/v1/networks/${networkCode}`)
        .set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(204);
  });
});