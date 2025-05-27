import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";

describe("Sensors E2E", () => {
  let token: string;

  const networkCode = "NET_SENSOR";
  let gatewayMac = "AA:BB:CC:DD:EE:FF"; // mutable during update test
  let sensorMac = "11:22:33:44:55:66";  // mutable during update test

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
  });

  afterAll(async () => {
    await afterAllE2e();
  });

  it("should create a network for sensors", async () => {
    const res = await request(app)
      .post("/api/v1/networks")
      .set("Authorization", `Bearer ${token}`)
      .send({
        code: networkCode,
        name: "Sensor Test Network",
        description: "Network for Sensor E2E Tests",
      });

    expect(res.status).toBe(201);
    // Network creation response body may be empty, so no strict body checks here
  });

  it("should create a gateway under the network", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: gatewayMac,
        name: "Sensor Test Gateway",
        description: "Gateway for Sensor E2E Tests",
      });

    expect(res.status).toBe(201);
    if (res.body && res.body.macAddress) {
      expect(res.body.macAddress).toBe(gatewayMac);
    }
  });

  it("should create a sensor under the gateway", async () => {
    const res = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: sensorMac,
        name: "Test Sensor",
        description: "E2E test sensor",
        variable: "Temperature",
        unit: "Celsius",
      });

    expect(res.status).toBe(201);
  });

  it("should retrieve all sensors under the gateway", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.some((sensor: any) => sensor.macAddress === sensorMac)).toBe(true);
  });

  it("should retrieve the specific sensor", async () => {
    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe(sensorMac);
  });

  it("should update the sensor including macAddress", async () => {
    const newSensorMac = "77:88:99:AA:BB:CC";

    const res = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: newSensorMac,
        name: "Updated Sensor",
        description: "Updated sensor description",
        variable: "Humidity",
        unit: "%",
      });

    expect(res.status).toBe(204);
    expect(res.body).toEqual({});

    sensorMac = newSensorMac; // Update mac for future tests
  });

  it("should delete the sensor", async () => {
    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });

  it("should delete the gateway", async () => {
    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it("should delete the network", async () => {
    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
  });
});
