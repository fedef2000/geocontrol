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
import {getNetworkMeasurements, getNetworkOutliers, getNetworkStats} from "@controllers/measurementController";
import { Stats } from "@models/dto/Stats";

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

    expect(result).toHaveProperty("mean");
  });

  it("getSensorStats: mapperService integration - filters dates", async () => {
    const result = await measurementController.getSensorStats(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9", "2025-02-18T17:15:00+01:00", "2025-02-18T17:15:00+01:00"
    );

    expect(result).toHaveProperty("mean");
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


// Add these tests to the existing describe block in measurementController.integration.test.ts

describe("Empty gateways array scenarios", () => {
  it("getNetworkMeasurements: handles network with empty gateways array", async () => {
    const emptyGatewaysNetwork: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: [] // Empty array
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(emptyGatewaysNetwork)
    }));

    const result = await measurementController.getNetworkMeasurements("NET01", []);

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("getNetworkMeasurements: handles network with undefined gateways", async () => {
    const undefinedGatewaysNetwork: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: undefined // Undefined gateways
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(undefinedGatewaysNetwork)
    }));

    const result = await measurementController.getNetworkMeasurements("NET01", []);

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("getNetworkStats: handles network with empty gateways array", async () => {
    const emptyGatewaysNetwork: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: []
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(emptyGatewaysNetwork)
    }));

    const result = await measurementController.getNetworkStats("NET01", []);

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("getNetworkOutliers: handles network with undefined gateways", async () => {
    const undefinedGatewaysNetwork: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: undefined
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(undefinedGatewaysNetwork)
    }));

    const result = await measurementController.getNetworkOutliers("NET01", []);

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("getNetworkMeasurements: handles gateways with empty sensors array", async () => {
    const testNetwork: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: []
    };

    const gatewaysWithEmptySensors: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: [
        {
          macAddress: "94:3F:BE:4C:4A:79",
          name: "Test Gateway",
          description: "Test",
          network: testNetwork,
          sensors: [] // Empty sensors array
        }
      ]
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(gatewaysWithEmptySensors)
    }));

    const result = await measurementController.getNetworkMeasurements("NET01", []);

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("getNetworkMeasurements: handles gateways with undefined sensors", async () => {
    const testNetwork: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: []
    };

    const gatewaysWithUndefinedSensors: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test",
      gateways: [
        {
          macAddress: "94:3F:BE:4C:4A:79",
          name: "Test Gateway",
          description: "Test",
          network: testNetwork,
          sensors: undefined // Undefined sensors
        }
      ]
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(gatewaysWithUndefinedSensors)
    }));

    const result = await measurementController.getNetworkMeasurements("NET01", []);

    expect(result).toEqual([]);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });
});

// Add these tests to the existing describe block in measurementController.integration.test.ts

describe("isWithinDateRange function tests - false cases", () => {

  it("should return false when measurement.createdAt is null", () => {
    const testNetwork: NetworkDAO = {
      code: "NET01", name: "Test Network", description: "Test", gateways: []
    };
    const testGateway: GatewayDAO = {
      macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test",
      network: testNetwork, sensors: []
    };
    const testSensor: SensorDAO = {
      macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
      variable: "temperature", unit: "C", gateway: testGateway, measurements: []
    };
    const measurement = {
      value: 25.0,
      createdAt: null
    };
    const startDate = new Date('2025-01-01T10:00:00Z');
    const endDate = new Date('2025-01-31T10:00:00Z');

    // Since isWithinDateRange is not exported, we need to test it indirectly
    // through getSensorMeasurements with a mocked measurement that has createdAt: null
    const mockMeasurementWithNullDate: MeasurementDAO = {
      id: 1,
      sensor: testSensor,
      createdAt: null,
      value: 25.0
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(testNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(testGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(testSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue([mockMeasurementWithNullDate])
    }));

    return measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9",
        "2025-01-01T10:00:00Z", "2025-01-31T10:00:00Z"
    ).then(result => {
      // The measurement with null createdAt should be filtered out
      expect(result.measurements).toHaveLength(0);
    });
  });

  it("should return false when measurement.createdAt is undefined", () => {
    const testNetwork: NetworkDAO = {
      code: "NET01", name: "Test Network", description: "Test", gateways: []
    };
    const testGateway: GatewayDAO = {
      macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test",
      network: testNetwork, sensors: []
    };
    const testSensor: SensorDAO = {
      macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
      variable: "temperature", unit: "C", gateway: testGateway, measurements: []
    };

    const mockMeasurementWithUndefinedDate: MeasurementDAO = {
      id: 1,
      sensor: testSensor,
      createdAt: undefined,
      value: 25.0
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(testNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(testGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(testSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue([mockMeasurementWithUndefinedDate])
    }));

    return measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9",
        "2025-01-01T10:00:00Z", "2025-01-31T10:00:00Z"
    ).then(result => {
      // The measurement with undefined createdAt should be filtered out
      expect(result.measurements).toHaveLength(0);
    });
  });

  it("should return false when measurement.createdAt is before startDate", () => {
    const testNetwork: NetworkDAO = {
      code: "NET01", name: "Test Network", description: "Test", gateways: []
    };
    const testGateway: GatewayDAO = {
      macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test",
      network: testNetwork, sensors: []
    };
    const testSensor: SensorDAO = {
      macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
      variable: "temperature", unit: "C", gateway: testGateway, measurements: []
    };

    const measurementDate = new Date('2024-12-15T10:00:00Z'); // Before start date
    const mockMeasurementBeforeStart: MeasurementDAO = {
      id: 1,
      sensor: testSensor,
      createdAt: measurementDate,
      value: 25.0
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(testNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(testGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(testSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue([mockMeasurementBeforeStart])
    }));

    return measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9",
        "2025-01-01T10:00:00Z", "2025-01-31T10:00:00Z"
    ).then(result => {
      // The measurement before startDate should be filtered out
      expect(result.measurements).toHaveLength(0);
    });
  });

  it("should return false when measurement.createdAt is after endDate", () => {
    const testNetwork: NetworkDAO = {
      code: "NET01", name: "Test Network", description: "Test", gateways: []
    };
    const testGateway: GatewayDAO = {
      macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test",
      network: testNetwork, sensors: []
    };
    const testSensor: SensorDAO = {
      macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
      variable: "temperature", unit: "C", gateway: testGateway, measurements: []
    };

    const measurementDate = new Date('2025-02-15T10:00:00Z'); // After end date
    const mockMeasurementAfterEnd: MeasurementDAO = {
      id: 1,
      sensor: testSensor,
      createdAt: measurementDate,
      value: 25.0
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(testNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(testGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(testSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue([mockMeasurementAfterEnd])
    }));

    return measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9",
        "2025-01-01T10:00:00Z", "2025-01-31T10:00:00Z"
    ).then(result => {
      // The measurement after endDate should be filtered out
      expect(result.measurements).toHaveLength(0);
    });
  });

  it("should return false when measurement.createdAt is exactly before startDate (boundary test)", () => {
    const testNetwork: NetworkDAO = {
      code: "NET01", name: "Test Network", description: "Test", gateways: []
    };
    const testGateway: GatewayDAO = {
      macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test",
      network: testNetwork, sensors: []
    };
    const testSensor: SensorDAO = {
      macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
      variable: "temperature", unit: "C", gateway: testGateway, measurements: []
    };

    const startDate = new Date('2025-01-01T10:00:00Z');
    const measurementDate = new Date(startDate.getTime() - 1); // 1ms before startDate

    const mockMeasurementAtBoundary: MeasurementDAO = {
      id: 1,
      sensor: testSensor,
      createdAt: measurementDate,
      value: 25.0
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(testNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(testGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(testSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue([mockMeasurementAtBoundary])
    }));

    return measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9",
        "2025-01-01T10:00:00Z", "2025-01-31T10:00:00Z"
    ).then(result => {
      // The measurement just before startDate should be filtered out
      expect(result.measurements).toHaveLength(0);
    });
  });

  it("should return false when measurement.createdAt is exactly after endDate (boundary test)", () => {
    const testNetwork: NetworkDAO = {
      code: "NET01", name: "Test Network", description: "Test", gateways: []
    };
    const testGateway: GatewayDAO = {
      macAddress: "94:3F:BE:4C:4A:79", name: "Test Gateway", description: "Test",
      network: testNetwork, sensors: []
    };
    const testSensor: SensorDAO = {
      macAddress: "71:B1:CE:01:C6:A9", name: "Test Sensor", description: "Test",
      variable: "temperature", unit: "C", gateway: testGateway, measurements: []
    };

    const endDate = new Date('2025-01-31T10:00:00Z');
    const measurementDate = new Date(endDate.getTime() + 1); // 1ms after endDate

    const mockMeasurementAtBoundary: MeasurementDAO = {
      id: 1,
      sensor: testSensor,
      createdAt: measurementDate,
      value: 25.0
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(testNetwork)
    }));
    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(testGateway)
    }));
    (SensorRepository as jest.Mock).mockImplementation(() => ({
      getSensorByMacAddress: jest.fn().mockResolvedValue(testSensor)
    }));
    (MeasurementRepository as jest.Mock).mockImplementation(() => ({
      getSensorMeasurements: jest.fn().mockResolvedValue([mockMeasurementAtBoundary])
    }));

    return measurementController.getSensorMeasurements(
        "NET01", "94:3F:BE:4C:4A:79", "71:B1:CE:01:C6:A9",
        "2025-01-01T10:00:00Z", "2025-01-31T10:00:00Z"
    ).then(result => {
      // The measurement just after endDate should be filtered out
      expect(result.measurements).toHaveLength(0);
    });
  });
});