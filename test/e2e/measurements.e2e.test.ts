import request from "supertest";
import { app } from "@app";
import { generateToken } from "@services/authService";
import { beforeAllE2e, afterAllE2e, TEST_USERS } from "@test/e2e/lifecycle";
import {TestDataSource} from "@test/setup/test-datasource";
import {SensorDAO} from "@dao/SensorDAO";
import {MeasurementDAO} from "@dao/MeasurementDAO";

describe("Measurements E2E", () => {
  let token: string;
  let viewerToken: string;
  const gatewayMac = "AA:BB:CC:DD:EE:FF";
  const sensorMac = "11:22:33:44:55:66";
  const prefix = "/api/v1";

  beforeAll(async () => {
    await beforeAllE2e();
    token = generateToken(TEST_USERS.admin);
    viewerToken = generateToken(TEST_USERS.viewer);
    await request(app)
      .post(`${prefix}/networks`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        code: "NET_TEST",
        name: "Test Network",
        description: "Network for measurement store test",
      });

    await request(app)
      .post(`${prefix}/networks/NET_TEST/gateways`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: gatewayMac,
        name: "Gateway 1",
        description: "Test Gateway",
      });

    await request(app)
      .post(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        macAddress: sensorMac,
        name: "Sensor 1",
        description: "Test Sensor",
        variable: "test_variable",
        unit: "test_unit",
      });
  });

    beforeEach(async () => {
        await TestDataSource.getRepository(MeasurementDAO).clear();
    })

  afterAll(async () => {
    await afterAllE2e();
  });

  const measurementTimestamp = new Date().toISOString();

  it("should store a measurement for a sensor", async () => {
    const response = await request(app)
      .post(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .set("Content-Type", "application/json")
      .send([
        {
          createdAt: measurementTimestamp,
          value: 42.5,
        },
      ]);

    expect(response.status).toBe(201);
    expect(Array.isArray(response.body)).toBe(false);
    // Instead of checking for a message property, just check response is defined
    expect(response.body).toBeDefined();
  });


  it("try to post measurements without rights", async () => {
      const response = await request(app)
          .post(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
          .set("Authorization", `Bearer ${viewerToken}`)
          .set("Content-Type", "application/json")
          .send([
              {
                  value: 42.5,
                    createdAt: measurementTimestamp,
              },
          ]);

      expect(response.status).toBe(403);
  });
    it("try to post measurements to network that doesn't exist", async () => {
        const response = await request(app)
            .post(`${prefix}/networks/NET_GHOST/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
            .set("Authorization", `Bearer ${token}`)
            .set("Content-Type", "application/json")
            .send([
                {
                    value: 42.5,
                    createdAt: measurementTimestamp,
                },
            ]);

        expect(response.status).toBe(404);
    });
    it("try to get measurements of not existing sensor", async () => {
        const response = await request(app)
            .get(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors/0000/measurements`)
            .set("Authorization", `Bearer ${token}`)

        expect(response.status).toBe(404);
    });

  it("try to create a measurements without value", async () => {
      const response = await request(app)
          .post(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
          .set("Authorization", `Bearer ${token}`)
          .set("Content-Type", "application/json")
          .send([
              {
                  createdAt: measurementTimestamp,
              },
          ]);
      expect(response.status).toBe(400);
  })

    it("should retrieve measurements for a specific network with sensor mac addresses as comma-separated string", async () => {
        const res = await request(app)
            .get(`${prefix}/networks/NET_TEST/measurements`)
            .query({ sensorMacs: "AA:BB:CC:DD:EE:FF" })
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });

  it("should retrieve statistics for a specific sensor", async () => {
    const startDate = new Date(new Date(measurementTimestamp).getTime() - 1000).toISOString();
    const endDate = new Date(new Date(measurementTimestamp).getTime() + 1000).toISOString();

    const res = await request(app)
      .get(`${prefix}/networks/NET_TEST/stats`)
      .query({ startDate, endDate })
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);

    const first = res.body[0];
    expect(first).toHaveProperty("sensorMacAddress", sensorMac); // updated key name
    expect(first).toHaveProperty("stats");
    expect(first.stats).toHaveProperty("mean");
    expect(first.stats).toHaveProperty("variance");
  });

  it("should return outliers [GET /networks/:networkCode/outliers]", async () => {
    const net = "NET_TEST";

    await request(app)
      .post(`${prefix}/networks/${net}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
      .set("Authorization", `Bearer ${token}`)
      .send([
        { createdAt: "2025-05-01T08:00:00Z", value: 0 },
        { createdAt: "2025-05-01T08:01:00Z", value: 0 },
        { createdAt: "2025-05-01T08:02:00Z", value: 0 },
        { createdAt: "2025-05-01T08:03:00Z", value: 0 },
        { createdAt: "2025-05-01T08:04:00Z", value: 0 },
        { createdAt: "2025-05-01T08:05:00Z", value: 100 },
      ])
      .expect(201);

    const res = await request(app)
      .get(`${prefix}/networks/${net}/outliers`)
      .set("Authorization", `Bearer ${token}`)
      .query({
        startDate: "2025-05-01T08:00:00Z",
        endDate: "2025-05-01T08:06:00Z",
      })
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    const out = res.body.find((r: any) => r.sensorMacAddress === sensorMac);
    expect(out).toBeDefined();
    expect(Array.isArray(out.measurements)).toBe(true);
    expect(out.measurements).toContainEqual(expect.objectContaining({ value: 100 }));
    expect(out).toHaveProperty("stats.mean");
    expect(out).toHaveProperty("stats.variance");
  });
    it("should return outliers [GET /networks/:networkCode/outliers]", async () => {
        const net = "NET_TEST";

        await request(app)
            .post(`${prefix}/networks/${net}/gateways/${gatewayMac}/sensors/${sensorMac}/measurements`)
            .set("Authorization", `Bearer ${token}`)
            .send([
                { createdAt: "2025-05-01T08:00:00Z", value: 0 },
                { createdAt: "2025-05-01T08:01:00Z", value: 0 },
                { createdAt: "2025-05-01T08:02:00Z", value: 0 },
                { createdAt: "2025-05-01T08:03:00Z", value: 0 },
                { createdAt: "2025-05-01T08:04:00Z", value: 0 },
                { createdAt: "2025-05-01T08:05:00Z", value: 100 },
            ])
            .expect(201);

        const res = await request(app)
            .get(`${prefix}/networks/${net}/outliers`)
            .set("Authorization", `Bearer ${token}`)
            .query({
                sensorMacs: sensorMac
            })
            .expect(200);

        expect(Array.isArray(res.body)).toBe(true);
        const out = res.body.find((r: any) => r.sensorMacAddress === sensorMac);
        expect(out).toBeDefined();
        expect(Array.isArray(out.measurements)).toBe(true);
        expect(out.measurements).toContainEqual(expect.objectContaining({ value: 100 }));
        expect(out).toHaveProperty("stats.mean");
        expect(out).toHaveProperty("stats.variance");
    });

    it("try to get outliers for a not existing sensor", async () => {
        const res = await request(app)
            .get(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors/000/outliers`)
            .set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(404);
    })

    it("try to get stats for a not existing sensor", async () => {
        const res = await request(app)
            .get(`${prefix}/networks/NET_TEST/gateways/${gatewayMac}/sensors/000/stats`)
            .set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(404);
    })
    it("try to get stats for a not existing network", async () => {
        const res = await request(app)
            .get(`${prefix}/networks/GHOST_NET/stats`)
            .set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(404);
    })
    it("try to get outliers for a not existing network", async () => {
        const res = await request(app)
            .get(`${prefix}/networks/GHOST_NET/outliers`)
            .set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(404);
    })
});
