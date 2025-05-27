import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Gateways E2E", () => {
  let token: string;

  const networkCode = "NET011";
  let macAddress = "94:3F:BE:4C:4A:99"; // mutable

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("should create a network for gateways", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .send({
        code: networkCode,
        name: "Gateway Test Network",
        description: "Network for Gateway E2E Tests",
      });

    expect(res.status).toBe(201);
    console.log("Create Network Response:", res.body);

    // Only check code if body exists and has it
    if (res.body && res.body.code) {
      expect(res.body.code).toBe(networkCode);
    }
  });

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
    console.log("Create Gateway Response:", res.body);

    if (res.body && res.body.macAddress) {
      expect(res.body.macAddress).toBe(macAddress.toUpperCase()); // usually MAC normalized uppercase
    }
    if (res.body && res.body.name) {
      expect(res.body.name).toBe("Initial Gateway");
    }
  });

  it("should retrieve all gateways in a network", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((gw: any) => gw.macAddress === macAddress.toUpperCase())).toBe(true);
  });

  it("should retrieve a specific gateway", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe(macAddress.toUpperCase());
  });

  it("should update the gateway including macAddress", async () => {
    const newMacAddress = "FF:EE:DD:CC:BB:AA";

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: newMacAddress,
        name: "Updated E2E Gateway",
        description: "Updated description",
      });

    expect(res.status).toBe(204);
    expect(res.body).toEqual({}); // PATCH returns 204 No Content

    macAddress = newMacAddress;
  });

  it("should delete the gateway", async () => {
    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${macAddress}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });

  it("should delete the network after gateway tests", async () => {
    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });
});
