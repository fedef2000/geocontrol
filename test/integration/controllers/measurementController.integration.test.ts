import * as measurementController from "@controllers/measurementController";
import { MeasurementRepository } from "@repositories/MeasurementRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { SensorRepository } from "@repositories/SensorRepository";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@dao/MeasurementDAO";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { InvalidInputDataError } from "@models/errors/InvalidInputDataError";
import {getNetworkMeasurements} from "@controllers/measurementController";

jest.mock("@repositories/MeasurementRepository");
jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/SensorRepository");

jest.mock("@utils", () => ({
  findOrThrowNotFound: jest.fn((items) => items[0]),
  parseISODateParamToUTC: jest.fn((dateString) => {
    if (dateString === "invalid-date") return null;
    return dateString ? new Date(dateString) : undefined;
  })
}));

describe("MeasurementController Integration Tests", () => {
  const mockNetwork: NetworkDAO = {
    code: "NET01", name: "Test Network", description: "Test", gateways: []
  };
  const mockGateway: GatewayDAO = {
    macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test", 
    network: mockNetwork, sensors: []
  };
  const mockSensor: SensorDAO = {
    macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
    variable: "temperature", unit: "C", gateway: mockGateway, measurements: []
  };
  const mockMeasurements: MeasurementDAO[] = [
    { id: 1, sensor: mockSensor, createdAt: new Date(), value: 20.0 },
    { id: 2, sensor: mockSensor, createdAt: new Date(), value: 25.0 }
  ];

  beforeEach(() => {
    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(mockNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(mockSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue(mockMeasurements),
      storeSensorMeasurements: jest.fn().mockResolvedValue([]),
      createMeasurement: jest.fn().mockResolvedValue({})
    }));
  });

  it("getSensorMeasurements: statsService and mapperService integration", async () => {
    const result = await measurementController.getSensorMeasurements(
      "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9"
    );

    expect(result).toHaveProperty('stats');
    expect(result.stats).toHaveProperty('mean');
    expect(result.stats).toHaveProperty('variance');
    expect(result.stats).toHaveProperty('upperThreshold');
    expect(result.stats).toHaveProperty('lowerThreshold');


    expect(result.measurements[0]).toHaveProperty('isOutlier');
    expect(typeof result.measurements[0].isOutlier).toBe('boolean');
  });

  it("getSensorMeasurements: passing wrong end date", async () => {
    const result = measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9", "2025-02-18T17:15:00+01:00", "invalid-date"
    );
    await expect(result).rejects.toThrow(InvalidInputDataError);
  });

  it("getSensorStats: mapperService integration - filters measurements", async () => {
    const result = await measurementController.getSensorStats(
      "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9"
    );

    expect(result).toHaveProperty('stats');
    expect(result).not.toHaveProperty('measurements');
  });

  it("getSensorOutliers: mapperService integration - filters normal values", async () => {
    const result = await measurementController.getSensorOutliers(
      "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9"
    );


    expect(result).toHaveProperty('measurements');
    expect(result).toHaveProperty('stats');
  });

  it("error propagation: InvalidInputDataError integration", async () => {

    await expect(
      measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9", "invalid-date"
      )
    ).rejects.toThrow(InvalidInputDataError);
  });

  it("storeSensorMeasurements: repository coordination", async () => {
    const measurementsDTO: MeasurementsDTO = {
      sensorMacAddress: "71:B1:CE:01:C6:A9",
      measurements: [{ createdAt: new Date(), value: 25.5 }]
    };

    await expect(
      measurementController.storeSensorMeasurements(
        measurementsDTO, "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9"
      )
    ).resolves.not.toThrow();
  });

  it("try invalid starting date in network measurements", async () => {
    const res = getNetworkMeasurements("NET01", ["94:3F:BE:4C:4A:79"], "invalid-date", "2025-02-18T17:15:00+01:00");
    await expect(res).rejects.toThrow(InvalidInputDataError);
  })

  it("try invalid ending date in network measurements", async () => {
    const res = getNetworkMeasurements("NET01", ["94:3F:BE:4C:4A:79"], "2025-02-18T17:15:00+01:00", "invalid-date");
    await expect(res).rejects.toThrow(InvalidInputDataError);
  })
});