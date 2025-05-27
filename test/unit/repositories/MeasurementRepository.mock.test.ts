import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { GatewayDAO } from "@models/dao/GatewayDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { MeasurementRepository } from "@repositories/MeasurementRepository";

const mockFind = jest.fn();
const mockSave = jest.fn();

jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: () => ({
            find: mockFind,
            save: mockSave,
        }),
    },
}));

describe("SensorRepository: mocked database", () => {
    const network = new NetworkDAO();
    network.code = "NetCode1";
    network.name = "Network One";
    network.description = "Description of NetCode1";
    network.gateways = [];
    const gateway = new GatewayDAO();
    gateway.macAddress = "AA:BB:CC:DD:EE:FF";
    gateway.name = "GatewayABCDEF";
    gateway.description = "DescriptionABCDEF";
    gateway.network = network;
    gateway.sensors = [];
    const sensor = new SensorDAO();
    sensor.macAddress = "11:22:33:44:55:66";
    sensor.name = "Sensor123456";
    sensor.description = "Description123456";
    sensor.variable = "temperature";
    sensor.unit = "K";
    sensor.gateway = gateway;
    sensor.measurements = [];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("saves measurements from an array", async () => {
        const measurementRepo = new MeasurementRepository();
        const m1 = new MeasurementDAO();
        m1.createdAt = new Date("2025-02-18T17:00:00+01:00");
        m1.value = 280;
        m1.sensor = sensor;
        const m2 = new MeasurementDAO();
        m2.createdAt = new Date("2025-02-18T17:10:00+01:00");
        m2.value = 290.5;
        m2.sensor = sensor;
        const m3 = new MeasurementDAO();
        m3.createdAt = new Date("2025-02-18T17:20:00+01:00");
        m3.value = 310.5;
        m3.sensor = sensor;

        const measurements = [m1, m2, m3];

        mockSave.mockResolvedValueOnce(m1);
        mockSave.mockResolvedValueOnce(m2);
        mockSave.mockResolvedValueOnce(m3);

        const result = await measurementRepo.storeSensorMeasurements(
            sensor,
            measurements
        );

        expect(result.length).toBe(3);
        expect(result[0]).toBeInstanceOf(MeasurementDAO);
        expect(result).toContain(m1);
        expect(result).toContain(m2);
        expect(result).toContain(m3);
    });

    it("finds measurements from a sensor", async () => {
        const measurementRepo = new MeasurementRepository();
        const m1 = new MeasurementDAO();
        m1.createdAt = new Date("2025-02-18T17:00:00+01:00");
        m1.value = 280;
        m1.sensor = sensor;
        const m2 = new MeasurementDAO();
        m2.createdAt = new Date("2025-02-18T17:10:00+01:00");
        m2.value = 290.5;
        m2.sensor = sensor;
        const m3 = new MeasurementDAO();
        m3.createdAt = new Date("2025-02-18T17:20:00+01:00");
        m3.value = 310.5;
        m3.sensor = sensor;

        const measurements = [m1, m2, m3];

        mockFind.mockResolvedValue(measurements);

        const result = await measurementRepo.getSensorMeasurements(sensor);
        expect(result.length).toBe(3);
        expect(result[0]).toBeInstanceOf(MeasurementDAO);
        expect(result).toContain(m1);
        expect(result).toContain(m2);
        expect(result).toContain(m3);
    });

    it("finds measurements from a sensor: empty result", async () => {
        const measurementRepo = new MeasurementRepository();
        
        mockFind.mockResolvedValue([]);

        const result = await measurementRepo.getSensorMeasurements(sensor);

        expect(result.length).toBe(0);
    });
});
