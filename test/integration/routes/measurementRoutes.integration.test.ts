import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as measurementController from "@controllers/measurementController"
import { Network as NetworkDTO } from "@models/dto/Network";
import { Gateway as GatewayDTO } from "@models/dto/Gateway";
import { Sensor as SensorDTO } from "@models/dto/Sensor";
import { Measurement as MeasurementDTO } from "@models/dto/Measurement";
import { Measurements as MeasurementsDTO } from "@models/dto/Measurements";
import { Stats } from "@models/dto/Stats";
import { NotFoundError } from "@models/errors/NotFoundError";
import { InvalidInputDataError } from "@models/errors/InvalidInputDataError";

jest.mock("@services/authService");
jest.mock("@controllers/measurementController");

describe("MeasurementRoutes integration", () => {
    const token = "Bearer faketoken";
    const m1DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:00:00+01:00"),
        value: 280,
        isOutlier: false
    }
    const m2DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:10:00+01:00"),
        value: 290.5,
        isOutlier: false
    }
    const m3DTO: MeasurementDTO = {
        createdAt: new Date("2025-02-18T17:20:00+01:00"),
        value: 310.5,
        isOutlier: false
    }
    const stats: Stats = {
        mean: 293.6667,
        variance: 160.0556,
        lowerThreshold: 281.0187,
        upperThreshold: 306.3147
    }
    const mockMeasurements: MeasurementsDTO = {
        measurements: [m1DTO, m2DTO, {
            createdAt: m3DTO.createdAt,
            value: m3DTO.value,
            isOutlier: true
        }],
        stats: stats,
        sensorMacAddress: "11:22:33:44:55:66"
    }
    const mockMeasurementsStats: MeasurementsDTO = {
        stats: stats,
        sensorMacAddress: "11:22:33:44:55:66"
    }
    const mockMeasurementsOutliers: MeasurementsDTO = {
        measurements: [{
            createdAt: m3DTO.createdAt,
            value: m3DTO.value,
            isOutlier: true
        }],
        stats: stats,
        sensorMacAddress: "11:22:33:44:55:66"
    }
    const mockMeasurementsToPost =
        [{
            createdAt: "2025-02-18T17:00:00+01:00",
            value: 280,
        }, {
            createdAt: "2025-02-18T17:10:00+01:00",
            value: 290.5,
        }, {
            createdAt: "2025-02-18T17:20:00+01:00",
            value: 310.5,
        }];


    afterEach(() => {
        jest.clearAllMocks();
    });

    it("get sensor measurements", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getSensorMeasurements as jest.Mock).mockResolvedValue(mockMeasurements);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/gateways/AA:BB:CC:DD:EE:FF/sensors/11:22:33:44:55:66/measurements`)
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(parseCreatedAtToDate(response.body)).toEqual(mockMeasurements);
        expect(measurementController.getSensorMeasurements).toHaveBeenCalled();
    })

    it("get sensor measurements: 404 NotFoundError", async () => {
        (measurementController.getSensorMeasurements as jest.Mock).mockImplementation(() => {
            throw new NotFoundError(`Network with code NetCodeInvalid not found`)
        })

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/gateways/AA:BB:CC:DD:EE:FF/sensors/11:22:33:44:55:66/measurements`)
            .set("Authorization", token);

        expect(response.status).toBe(404);
        expect(response.body.message).toMatch(/not found/);
    })

    it("get sensor measurements: 400 InvalidInputDataError", async () => {
        (measurementController.getSensorMeasurements as jest.Mock).mockImplementation(() => {
            throw new InvalidInputDataError("request/query/endDate must match format 'date-time'")
        })

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/gateways/AA:BB:CC:DD:EE:FF/sensors/11:22:33:44:55:66/measurements`)
            .set("Authorization", token);

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/must match/);
    })

    it("get sensor stats", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getSensorStats as jest.Mock).mockResolvedValue(mockMeasurementsStats);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/gateways/AA:BB:CC:DD:EE:FF/sensors/11:22:33:44:55:66/stats`)
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual(mockMeasurementsStats);
        expect(measurementController.getSensorStats).toHaveBeenCalled();
    })

    it("get sensor outliers", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getSensorOutliers as jest.Mock).mockResolvedValue(mockMeasurementsOutliers);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/gateways/AA:BB:CC:DD:EE:FF/sensors/11:22:33:44:55:66/outliers`)
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(parseCreatedAtToDate(response.body)).toEqual(mockMeasurementsOutliers);
        expect(measurementController.getSensorOutliers).toHaveBeenCalled();
    })

    it("get network measurements", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getNetworkMeasurements as jest.Mock).mockResolvedValue([mockMeasurements]);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/measurements`)
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(parseCreatedAtToDate(response.body)).toEqual([mockMeasurements]);
        expect(measurementController.getNetworkMeasurements).toHaveBeenCalled();
    })

    it("get network measurements: 404 NotFoundError", async () => {
        (measurementController.getNetworkMeasurements as jest.Mock).mockImplementation(() => {
            throw new NotFoundError(`Network with code NetCodeInvalid not found`)
        });

        const response = await request(app)
            .get(`/api/v1/networks/NetCodeInvalid/measurements`)
            .set("Authorization", token);

        expect(response.status).toBe(404);
        expect(response.body.message).toMatch(/not found/);
    });



    it("get network stats", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getNetworkStats as jest.Mock).mockResolvedValue([mockMeasurementsStats]);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/stats`)
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([mockMeasurementsStats]);
        expect(measurementController.getNetworkStats).toHaveBeenCalled();
    })

    it("get network stats querying sensorMacs", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getNetworkStats as jest.Mock).mockResolvedValue([mockMeasurementsStats]);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/stats`)
            .query({sensorMacs: ["11:22:33:44:55:66"]})
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([mockMeasurementsStats]);
        expect(measurementController.getNetworkStats).toHaveBeenCalled();
    })

    it("get network outliers", async () => {
        (authService.processToken as jest.Mock).mockResolvedValue(undefined);
        (measurementController.getNetworkOutliers as jest.Mock).mockResolvedValue([mockMeasurementsOutliers]);

        const response = await request(app)
            .get(`/api/v1/networks/NetCode1/outliers`)
            .set("Authorization", token);

        expect(response.status).toBe(200);
        expect(parseCreatedAtToDate(response.body)).toEqual([mockMeasurementsOutliers]);
        expect(measurementController.getNetworkOutliers).toHaveBeenCalled();
    })

    it("store sensor measurements", async () => {
        (measurementController.storeSensorMeasurements as jest.Mock).mockResolvedValue(undefined);

        const response = await request(app)
            .post("/api/v1/networks/NetCode1/gateways/AA:BB:CC:DD:EE:FF/sensors/11:22:33:44:55:66/measurements")
            .set("Authorization", token)
            .send(mockMeasurementsToPost);

        expect(response.status).toBe(201);
        expect(measurementController.storeSensorMeasurements).toHaveBeenCalledWith(
            expect.anything(),
            "NetCode1",
            "AA:BB:CC:DD:EE:FF",
            "11:22:33:44:55:66"
        );
    })
})

function parseCreatedAtToDate(data: any): any {
    if (!data) return data;

    // Single object case
    if (data.measurements && Array.isArray(data.measurements)) {
        return {
            ...data,
            measurements: data.measurements.map((m: any) => ({
                ...m,
                createdAt: new Date(m.createdAt),
            })),
        };
    }

    // Array of objects case
    if (Array.isArray(data)) {
        return data.map((item) => parseCreatedAtToDate(item));
    }

    return data;
}
