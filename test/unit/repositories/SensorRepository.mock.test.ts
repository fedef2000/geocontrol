import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { SensorDAO } from "@models/dao/SensorDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { SensorRepository } from "@repositories/SensorRepository";

const mockFind = jest.fn();
const mockSave = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();

jest.mock("@database", () => ({
    AppDataSource: {
        getRepository: () => ({
            find: mockFind,
            save: mockSave,
            update: mockUpdate,
            remove: mockRemove,
        }),
    },
}));

describe("SensorRepository: mocked database", () => {
    const sensorRepo = new SensorRepository();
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

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("creates a sensor with sensorMac", async () => {
        mockFind.mockResolvedValue([]);

        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];
        mockSave.mockResolvedValue(sensor);

        const result = await sensorRepo.createSensor(
            "11:22:33:44:55:66",
            "Sensor123456",
            "Description123456",
            "temperature",
            "K",
            gateway
        );
        expect(result).toBeInstanceOf(SensorDAO);
        expect(result.macAddress).toBe("11:22:33:44:55:66");
        expect(result.name).toBe("Sensor123456");
        expect(mockSave).toHaveBeenCalledWith({
            macAddress: "11:22:33:44:55:66",
            name: "Sensor123456",
            description: "Description123456",
            variable: "temperature",
            unit: "K",
            gateway: gateway
        })
    });

    it("creates a sensor with sensorMac: throws ConflictError", async () => {
        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];

        mockFind.mockResolvedValue([sensor]);

        await expect(sensorRepo.createSensor(
            "11:22:33:44:55:66",
            "Sensor123456",
            "Description123456",
            "temperature",
            "K",
            gateway
        )).rejects.toThrow(ConflictError);
    });

    it("finds a sensor by sensorMac", async () => {
        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];

        mockFind.mockResolvedValue([sensor]);

        const result = await sensorRepo.getSensorByMacAddress(gateway, "11:22:33:44:55:66");
        expect(result).toBe(sensor);
        expect(result.macAddress).toBe("11:22:33:44:55:66");
        expect(result.name).toBe("Sensor123456");
    });

    it("finds a sensor by sensorMac: throws NotFoundError", async () => {
        mockFind.mockResolvedValue([]);
        await expect(sensorRepo.getSensorByMacAddress(gateway, "11:22:33:44:55:66")).rejects.toThrow(NotFoundError);
    });

    it("updates a sensor with sensorMac", async () => {
        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];

        mockFind.mockResolvedValueOnce([network]); // getNetworkByCode()
        mockFind.mockResolvedValueOnce([gateway]); // getGatewayByMacAddress();
        mockFind.mockResolvedValueOnce([]);        // throwConflictIfFound()
        mockFind.mockResolvedValueOnce([sensor]);  // findOrThrowNotFound()

        const updatedSensor = new SensorDAO;
        updatedSensor.macAddress = "44:55:66:11:22:33";
        updatedSensor.name = "Sensor123456";
        updatedSensor.description = "Description123456";
        updatedSensor.variable = "temperature";
        updatedSensor.unit = "K";
        updatedSensor.gateway = gateway;
        updatedSensor.measurements = [];

        await sensorRepo.updateSensor(network.code, gateway.macAddress,
            "11:22:33:44:55:66", updatedSensor
        );

        expect(mockUpdate).toHaveBeenCalledWith(
            { macAddress: "11:22:33:44:55:66" },
            {
                macAddress: "44:55:66:11:22:33",
                name: "Sensor123456",
                description: "Description123456",
                variable: "temperature",
                unit: "K",
                gateway: gateway
            }
        );
    });

    it("updates a sensor with sensorMac: throws ConflictError", async () => {
        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];
        const updatedSensor = new SensorDAO;
        updatedSensor.macAddress = "11:22:33:44:55:66";
        updatedSensor.name = "Sensor123456";
        updatedSensor.description = "Description123456";
        updatedSensor.variable = "temperature";
        updatedSensor.unit = "K";
        updatedSensor.gateway = gateway;
        updatedSensor.measurements = [];

        mockFind.mockResolvedValueOnce([network]); // getNetworkByCode()
        mockFind.mockResolvedValueOnce([gateway]); // getGatewayByMacAddress();
        mockFind.mockResolvedValueOnce([sensor]);  // throwConflictIfFound()

        await expect(sensorRepo.updateSensor(network.code, gateway.macAddress,
            "11:22:33:44:55:66", updatedSensor
        )).rejects.toThrow(ConflictError);
    });

    it("updates a sensor with sensorMac: throws NotFoundError", async () => {
        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];
        const updatedSensor = new SensorDAO;
        updatedSensor.macAddress = "11:22:33:44:55:66";
        updatedSensor.name = "Sensor123456";
        updatedSensor.description = "Description123456";
        updatedSensor.variable = "temperature";
        updatedSensor.unit = "K";
        updatedSensor.gateway = gateway;
        updatedSensor.measurements = [];

        mockFind.mockResolvedValueOnce([network]); // getNetworkByCode()
        mockFind.mockResolvedValueOnce([gateway]); // getGatewayByMacAddress();
        mockFind.mockResolvedValueOnce([]);        // throwConflictIfFound()
        mockFind.mockResolvedValueOnce([]);        // findOrThrowNotFound()

        await expect(sensorRepo.updateSensor(network.code, gateway.macAddress,
            "11:22:33:44:55:66", updatedSensor
        )).rejects.toThrow(NotFoundError);
    });

    it("deletes a sensor with sensorMac", async () => {
        const sensor = new SensorDAO;
        sensor.macAddress = "11:22:33:44:55:66";
        sensor.name = "Sensor123456";
        sensor.description = "Description123456";
        sensor.variable = "temperature";
        sensor.unit = "K";
        sensor.gateway = gateway;
        sensor.measurements = [];

        mockFind.mockResolvedValue([sensor]);

        await sensorRepo.deleteSensor("11:22:33:44:55:66");
    });

    it("deletes a sensor with sensorMac: throws NotFoundError", async () => {
        mockFind.mockResolvedValue([]);

        await expect(sensorRepo.deleteSensor("11:22:33:44:55:66")).rejects.toThrow(NotFoundError);
    });
});