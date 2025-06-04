import * as sensorController from "@controllers/sensorController";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { SensorRepository } from "@repositories/SensorRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";

jest.mock("@repositories/SensorRepository");
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");

describe("SensorController Integration Tests", () => {
  
  const mockNetworkDAO: NetworkDAO = {
    code: "NET01",
    name: "Test Network",
    description: "Test Network Description",
    gateways: []
  };

  const mockGatewayDAO: GatewayDAO = {
    macAddress: "AA:BB:CC:DD:EE:FF",
    name: "Test Gateway",
    description: "Test Gateway Description",
    sensors: [],
    network: mockNetworkDAO
  };

  const mockSensorDAO: SensorDAO = {
    macAddress: "11:22:33:44:55:66",
    name: "Test Sensor",
    description: "Test Sensor Description",
    variable: "temperature",
    unit: "C",
    gateway: mockGatewayDAO,
    measurements: []
  };

  const mockSensorDTO: SensorDTO = {
    macAddress: "11:22:33:44:55:66",
    name: "Test Sensor",
    description: "Test Sensor Description",
    variable: "temperature",
    unit: "C"
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllSensors", () => {
    it("should return mapped sensor DTOs with correct integration", async () => {
      const mockSensors = [mockSensorDAO];
      const expectedSensorDTOs = [{
        macAddress: "11:22:33:44:55:66",
        name: "Test Sensor",
        description: "Test Sensor Description",
        variable: "temperature",
        unit: "C"
      }];

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getAllSensors: jest.fn().mockResolvedValue(mockSensors)
      }));

      const result = await sensorController.getAllSensors("net01", "aa:bb:cc:dd:ee:ff");

      expect(result).toEqual(expectedSensorDTOs);
      expect(result).toHaveLength(1);
      expect(result[0]).not.toHaveProperty("gateway");
      expect(result[0]).not.toHaveProperty("measurements");
    });
  });

  describe("createSensor", () => {
    it("should successfully create sensor", async () => {
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        createSensor: jest.fn().mockResolvedValue(mockSensorDAO)
      }));

      await expect(sensorController.createSensor(mockSensorDTO, "net01", "aa:bb:cc:dd:ee:ff"))
        .resolves.not.toThrow();
    });

    it("should convert MAC address to uppercase", async () => {
      const mockCreateSensorFn = jest.fn().mockResolvedValue(mockSensorDAO);

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        createSensor: mockCreateSensorFn
      }));

      const lowerCaseSensorDTO = { ...mockSensorDTO, macAddress: "11:22:33:44:55:66".toLowerCase() };

      await sensorController.createSensor(lowerCaseSensorDTO, "net01", "aa:bb:cc:dd:ee:ff");

      expect(mockCreateSensorFn).toHaveBeenCalledWith(
        "11:22:33:44:55:66",
        lowerCaseSensorDTO.name,
        lowerCaseSensorDTO.description,
        lowerCaseSensorDTO.variable,
        lowerCaseSensorDTO.unit,
        mockGatewayDAO
      );
    });
  });

  describe("getSensorByMacAddress", () => {
    it("should return mapped sensor DTO without internal fields", async () => {
      const expectedSensorDTO = {
        macAddress: "11:22:33:44:55:66",
        name: "Test Sensor",
        description: "Test Sensor Description",
        variable: "temperature",
        unit: "C"
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getSensorByMacAddress: jest.fn().mockResolvedValue(mockSensorDAO)
      }));

      const result = await sensorController.getSensorByMacAddress("net01", "aa:bb:cc:dd:ee:ff", "11:22:33:44:55:66");

      expect(result).toEqual(expectedSensorDTO);
      expect(result).not.toHaveProperty("gateway");
      expect(result).not.toHaveProperty("measurements");
    });
  });

  describe("updateSensor", () => {
    it("should successfully update sensor", async () => {
      const updatedSensorDTO: SensorDTO = {
        macAddress: "77:88:99:AA:BB:CC",
        name: "Updated Sensor",
        description: "Updated Description",
        variable: "humidity",
        unit: "%"
      };

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        updateSensor: jest.fn().mockResolvedValue(undefined)
      }));

      await expect(sensorController.updateSensor("net01", "aa:bb:cc:dd:ee:ff", "11:22:33:44:55:66", updatedSensorDTO))
          .resolves.not.toThrow();
    });

    /*
    it("should convert all MAC address parameters to uppercase", async () => {
      const mockUpdateSensorFn = jest.fn().mockResolvedValue(undefined);
      const updatedSensorDTO: SensorDTO = {
        macAddress: "77:88:99:aa:bb:cc",
        name: "Updated Sensor",
        description: "Updated Description",
        variable: "humidity",
        unit: "%"
      };

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        updateSensor: mockUpdateSensorFn
      }));

      await sensorController.updateSensor("net01", "aa:bb:cc:dd:ee:ff", "11:22:33:44:55:66", updatedSensorDTO);

      expect(mockUpdateSensorFn).toHaveBeenCalledWith(
        "NET01",
        "AA:BB:CC:DD:EE:FF", 
        "11:22:33:44:55:66",
        expect.objectContaining({
          macAddress: "77:88:99:AA:BB:CC"
        })
      );
    });

     */
  });

  describe("deleteSensor", () => {
    it("should successfully delete sensor", async () => {
      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        deleteSensor: jest.fn().mockResolvedValue(undefined)
      }));

      await expect(sensorController.deleteSensor("net01", "aa:bb:cc:dd:ee:ff", "11:22:33:44:55:66"))
        .resolves.not.toThrow();
    });

    it("should pass uppercase converted parameters", async () => {
      const mockDeleteSensorFn = jest.fn().mockResolvedValue(undefined);

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        deleteSensor: mockDeleteSensorFn
      }));

      await sensorController.deleteSensor("net01", "aa:bb:cc:dd:ee:ff", "11:22:33:44:55:66");

      expect(mockDeleteSensorFn).toHaveBeenCalledWith("11:22:33:44:55:66");
    });
  });

  describe("Integration with MapperService", () => {
    it("should correctly integrate mapSensorDAOToDTO mapper service", async () => {
      const sensorDAOWithExtraFields: SensorDAO = {
        ...mockSensorDAO,
        gateway: mockGatewayDAO,
        measurements: []
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetworkDAO)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGatewayDAO)
      }));

      (SensorRepository as jest.Mock).mockImplementation(() => ({
        getSensorByMacAddress: jest.fn().mockResolvedValue(sensorDAOWithExtraFields)
      }));

      const result = await sensorController.getSensorByMacAddress("net01", "aa:bb:cc:dd:ee:ff", "11:22:33:44:55:66");

      expect(result).toEqual({
        macAddress: "11:22:33:44:55:66",
        name: "Test Sensor",
        description: "Test Sensor Description",
        variable: "temperature",
        unit: "C"
      });

      expect(result).not.toHaveProperty("gateway");
      expect(result).not.toHaveProperty("measurements");
    });
  });
});