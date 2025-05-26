// test/integration/controllers/GatewayController.integration.test.ts
import * as gatewayController from "@controllers/gatewayController";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";

jest.mock("@repositories/NetworkRepository");
jest.mock("@repositories/GatewayRepository");

describe("GatewayController integration", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getAllGateways", () => {
    it("should get all gateways: mapperService integration", async () => {
      const mockNetwork: NetworkDAO = {
        code: "NET01",
        name: "Test Network",
        description: "Test Description",
        gateways: []
      };

      const mockGateways: GatewayDAO[] = [
        {
          macAddress: "94:3F:BE:4C:4A:79",
          name: "Gateway 1",
          description: "Test Gateway 1",
          sensors: [
            {
              macAddress: "71:B1:CE:01:C6:A9",
              name: "Sensor 1",
              description: "Test Sensor",
              variable: "temperature",
              unit: "C",
              gateway: null as any,
              measurements: []
            }
          ],
          network: mockNetwork
        }
      ];

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetwork)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getAllGateways: jest.fn().mockResolvedValue(mockGateways)
      }));


      const result = await gatewayController.getAllGateways("NET01");


      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        macAddress: "94:3F:BE:4C:4A:79",
        name: "Gateway 1",
        description: "Test Gateway 1",
        sensors: expect.any(Array)
      });
      expect(result[0]).not.toHaveProperty("network");
    });
  });

  describe("getGatewayByMacAddress", () => {
    it("should get gateway: mapperService integration", async () => {

      const mockNetwork: NetworkDAO = {
        code: "NET01",
        name: "Test Network",
        description: "Test Description",
        gateways: []
      };

      const mockGateway: GatewayDAO = {
        macAddress: "94:3F:BE:4C:4A:79",
        name: "Test Gateway",
        description: "Test Description",
        sensors: [],
        network: mockNetwork
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => ({
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetwork)
      }));

      (GatewayRepository as jest.Mock).mockImplementation(() => ({
        getGatewayByMacAddress: jest.fn().mockResolvedValue(mockGateway)
      }));


      const result = await gatewayController.getGatewayByMacAddress("NET01", "94:3F:BE:4C:4A:79");

     
      expect(result).toEqual({
        macAddress: "94:3F:BE:4C:4A:79",
        name: "Test Gateway",
        description: "Test Description",
        sensors: []
      });
      expect(result).not.toHaveProperty("network");
    });
  });

  describe("createGateway", () => {
    it("should create gateway: repository integration", async () => {
   
      const gatewayData: GatewayDTO = {
        macAddress: "94:3F:BE:4C:4A:79",
        name: "New Gateway",
        description: "Test Gateway",
        sensors: []
      };

      const mockNetwork: NetworkDAO = {
        code: "NET01",
        name: "Test Network",
        description: "Test Description",
        gateways: []
      };

      const mockNetworkRepo = {
        getNetworkByCode: jest.fn().mockResolvedValue(mockNetwork)
      };

      const mockGatewayRepo = {
        createGateway: jest.fn().mockResolvedValue(undefined)
      };

      (NetworkRepository as jest.Mock).mockImplementation(() => mockNetworkRepo);
      (GatewayRepository as jest.Mock).mockImplementation(() => mockGatewayRepo);

   
      await gatewayController.createGateway(gatewayData, "NET01");

   
      expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalledWith("NET01");
      expect(mockGatewayRepo.createGateway).toHaveBeenCalledWith(
        "94:3F:BE:4C:4A:79",
        "New Gateway",
        "Test Gateway",
        mockNetwork
      );
    });
  });
});