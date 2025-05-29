import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import {TestDataSource} from "@test/setup/test-datasource";
import {SensorDAO} from "@dao/SensorDAO";

describe("Sensors E2E", () => {
  let token: string;

  const networkCode = "NET01";
  let gatewayMac = "AA:BB:CC:DD:EE:FF"; // mutable during update test
    let sensorMac = "11:22:33:44:55:66";  // mutable during update test
    let viewerToken: string;
    beforeAll(async () => {
        await beforeAllE2e();
        token = generateToken(TEST_USERS.admin);
        viewerToken = generateToken(TEST_USERS.viewer);
        await request(app)
            .post("/api/v1/networks")
            .set("Authorization", `Bearer ${token}`)
            .send({
                code: networkCode,
                name: "Gateway Test Network",
                description: "Network for Gateway E2E Tests",
            });
        await request(app)
            .post(`/api/v1/networks/${networkCode}/gateways`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                sensorMac,
                name: "Initial Gateway",
                description: "Gateway for E2E testing",
            });
    });

  afterAll(async () => {
    await afterAllE2e();
  });

  beforeEach(async () => {
      await TestDataSource.getRepository(SensorDAO).clear();
  })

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
  });

    it("try to retrieve all sensors in a network that doesn't exist", async () => {
        const res = await request(app)
            .get(`/api/v1/networks/NET_GHOST/gateways/${gatewayMac}/sensors`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
    });

  it("should retrieve the specific sensor", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: sensorMac,
              name: "Test Sensor",
              description: "E2E test sensor",
              variable: "Temperature",
              unit: "Celsius",
          });

    const res = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.macAddress).toBe(sensorMac);
  });

  it("should update the sensor including macAddress", async () => {
    const newSensorMac = "77:88:99:AA:BB:CC";
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: sensorMac,
              name: "Test Sensor",
              description: "E2E test sensor",
              variable: "Temperature",
              unit: "Celsius",
          });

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

  });

    it("should update the sensor without specifying a macAddress", async () => {
        await request(app)
            .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                macAddress: sensorMac,
                name: "Test Sensor",
                description: "E2E test sensor",
                variable: "Temperature",
                unit: "Celsius",
            });

        const res = await request(app)
            .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Updated Sensor",
                description: "Updated sensor description",
                variable: "Humidity",
                unit: "%",
            });

        expect(res.status).toBe(204);

    });

    it("try to update a sensor without rigths", async () => {
        const newSensorMac = "77:88:99:AA:BB:CC";
        await request(app)
            .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                macAddress: sensorMac,
                name: "Test Sensor",
                description: "E2E test sensor",
                variable: "Temperature",
                unit: "Celsius",
            });

        const res = await request(app)
            .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
            .set("Authorization", `Bearer ${viewerToken}`)
            .send({
                macAddress: newSensorMac,
                name: "Updated Sensor",
                description: "Updated sensor description",
                variable: "Humidity",
                unit: "%",
            });

        expect(res.status).toBe(403);

    });

    it("try to update a sensor in a not existing network", async () => {
        const res = await request(app)
            .patch(`/api/v1/networks/NET_GHOST/gateways/${gatewayMac}/sensors/${sensorMac}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                macAddress: sensorMac,
                name: "Updated Sensor",
                description: "Updated sensor description",
                variable: "Humidity",
                unit: "%",
            });

        expect(res.status).toBe(404);

    });


    it("should delete the sensor", async () => {
      await request(app)
          .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
          .set("Authorization", `Bearer ${token}`)
          .send({
              macAddress: sensorMac,
              name: "Test Sensor",
              description: "E2E test sensor",
              variable: "Temperature",
              unit: "Celsius",
          });
    const res = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(res.body).toEqual({});
  });

    it("try to delete a sensor in not existing network", async () => {
        const res = await request(app)
            .delete(`/api/v1/networks/NET_GHOST/gateways/${gatewayMac}/sensors/${sensorMac}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
    });
});
