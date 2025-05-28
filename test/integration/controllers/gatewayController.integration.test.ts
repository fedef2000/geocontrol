import * as gatewayController from "@controllers/gatewayController";
import { GatewayDAO } from "@dao/GatewayDAO";
import { NetworkDAO } from "@dao/NetworkDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";

jest.mock("@repositories/GatewayRepository");
jest.mock("@repositories/NetworkRepository");

describe("GatewayController integration", () => {
  it("getAllGateways: mapperService integration", async () => {
    const fakeNetworkDAO: NetworkDAO = {
      code: "NET01",
      name: "Test Network",
      description: "Test Description",
      gateways: []
    };

    const fakeSensorDAO: SensorDAO = {
      macAddress: "SENSOR:MAC",
      name: "Test Sensor",
      description: "Sensor Description", 
      variable: "temperature",
      unit: "C",
      gateway: null,
      measurements: []
    };

    const fakeGatewayDAO: GatewayDAO = {
      macAddress: "GATEWAY:MAC",
      name: "Test Gateway",
      description: "Gateway Description",
      sensors: [fakeSensorDAO],
      network: fakeNetworkDAO
    };

    const expectedDTO = {
      macAddress: "GATEWAY:MAC",
      name: "Test Gateway", 
      description: "Gateway Description",
      sensors: [{
        macAddress: "SENSOR:MAC",
        name: "Test Sensor",
        description: "Sensor Description",
        variable: "temperature", 
        unit: "C"
      }]
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(fakeNetworkDAO)
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getAllGateways: jest.fn().mockResolvedValue([fakeGatewayDAO])
    }));

    const result = await gatewayController.getAllGateways("NET01");

    expect(result).toEqual([expectedDTO]);
    expect(result[0]).not.toHaveProperty("network");
    expect(result[0].sensors[0]).not.toHaveProperty("gateway");
    expect(result[0].sensors[0]).not.toHaveProperty("measurements");
  });

  it("getGatewayByMacAddress: mapperService integration", async () => {
    const fakeNetworkDAO: NetworkDAO = {
      code: "NET01", 
      name: "Test Network",
      description: "Test Description",
      gateways: []
    };

    const fakeGatewayDAO: GatewayDAO = {
      macAddress: "GATEWAY:MAC",
      name: "Test Gateway",
      description: "Gateway Description", 
      sensors: [],
      network: fakeNetworkDAO
    };

    const expectedDTO = {
      macAddress: "GATEWAY:MAC",
      name: "Test Gateway",
      description: "Gateway Description",
      //sensors: []
    };

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockResolvedValue(fakeNetworkDAO)
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getGatewayByMacAddress: jest.fn().mockResolvedValue(fakeGatewayDAO)
    }));

    const result = await gatewayController.getGatewayByMacAddress("NET01", "GATEWAY:MAC");

    expect(result).toEqual(expectedDTO);
    expect(result).not.toHaveProperty("network");
  });

  it("createGateway: error propagation through real layers", async () => {
    const networkError = new Error("Network not found");

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(networkError)
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      createGateway: jest.fn()
    }));

    await expect(
      gatewayController.createGateway(
        { macAddress: "NEW:MAC", name: "New Gateway" }, 
        "NONEXISTENT"
      )
    ).rejects.toThrow("Network not found");
  });

  it("getAllGateways: error propagation through real layers", async () => {
    const repositoryError = new Error("Database connection failed");

    (NetworkRepository as jest.Mock).mockImplementation(() => ({
      getNetworkByCode: jest.fn().mockRejectedValue(repositoryError)
    }));

    (GatewayRepository as jest.Mock).mockImplementation(() => ({
      getAllGateways: jest.fn()
    }));

    await expect(
      gatewayController.getAllGateways("NET01")
    ).rejects.toThrow("Database connection failed");
  });
});