import { GatewayDAO } from "@models/dao/GatewayDAO";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { NetworkRepository } from "@repositories/NetworkRepository";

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

describe("GatewayRepository: mocked database", () => {
    const gatewayRepo = new GatewayRepository();
    const network = new NetworkDAO();
    network.code = "NetCode1";
    network.name = "Network One";
    network.description = "Description of NetCode1";
    network.gateways = [];

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("creates a gateway with gatewayMac", async () => {
        mockFind.mockResolvedValue([]);
        const gateway = new GatewayDAO();
        gateway.macAddress = "AA:BB:CC:DD:EE:FF";
        gateway.name = "GatewayABCDEF";
        gateway.description = "DescriptionABCDEF";
        gateway.network = network;
        gateway.sensors = [];
        mockSave.mockResolvedValue(gateway);

        const result = await gatewayRepo.createGateway("AA:BB:CC:DD:EE:FF",
            "GatewayABCDEF",
            "DescriptionABCDEF",
            network);
        expect(result).toBeInstanceOf(GatewayDAO);
        expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
        expect(result.name).toBe("GatewayABCDEF");
        expect(mockSave).toHaveBeenCalledWith({
            macAddress: "AA:BB:CC:DD:EE:FF",
            name: "GatewayABCDEF",
            description: "DescriptionABCDEF",
            network: network,
            sensors: []
        })
    });

    it("creates a gateway with gatewayMac: throws ConflictError", async () => {
        const gateway = new GatewayDAO();
        gateway.macAddress = "AA:BB:CC:DD:EE:FF";
        gateway.name = "GatewayABCDEF";
        gateway.description = "DescriptionABCDEF";
        gateway.network = network;
        gateway.sensors = [];

        mockFind.mockResolvedValue([gateway]);

        await expect(gatewayRepo.createGateway("AA:BB:CC:DD:EE:FF",
            "GatewayABCDEF",
            "DescriptionABCDEF",
            network)).rejects.toThrow(ConflictError);
    });

    it("finds a gateway by gatewayMac", async () => {
        const gateway = new GatewayDAO();
        gateway.macAddress = "AA:BB:CC:DD:EE:FF";
        gateway.name = "GatewayABCDEF";
        gateway.description = "DescriptionABCDEF";
        gateway.network = network;
        gateway.sensors = [];

        mockFind.mockResolvedValue([gateway]);

        const result = await gatewayRepo.getGatewayByMacAddress(network, "AA:BB:CC:DD:EE:FF");
        expect(result).toBe(gateway)
        expect(result.macAddress).toBe("AA:BB:CC:DD:EE:FF");
        expect(result.name).toBe("GatewayABCDEF");
    });

    it("finds a gateway by gatewayMac: throws NotFoundError", async () => {
        mockFind.mockResolvedValue([]);
        await expect(gatewayRepo.getGatewayByMacAddress(network, "AA:BB:CC:DD:EE:FF")).rejects.toThrow(NotFoundError);
    });

    it("updates a gateway with gatewayMac", async () => {
        const gateway = new GatewayDAO();
        gateway.macAddress = "AA:BB:CC:DD:EE:FF";
        gateway.name = "GatewayABCDEF";
        gateway.description = "DescriptionABCDEF";
        gateway.network = network;
        gateway.sensors = [];

        mockFind.mockResolvedValueOnce([network]); // networkRepo.getNetworkByCode();
        mockFind.mockResolvedValueOnce([]);        // throwConflictIfFound()
        mockFind.mockResolvedValueOnce([gateway]); // findOrThrowNotFound()

        const updatedGateway = new GatewayDAO();
        updatedGateway.macAddress = "DD:EE:FF:AA:BB:CC";
        updatedGateway.name = "GatewayDEFABC";
        updatedGateway.description = "DescriptionDEFABC";
        updatedGateway.network = network;
        updatedGateway.sensors = [];

        await gatewayRepo.updateGateway(network.code, "AA:BB:CC:DD:EE:FF", updatedGateway);

        expect(mockUpdate).toHaveBeenCalledWith(
            { macAddress: "AA:BB:CC:DD:EE:FF" },
            {
                macAddress: "DD:EE:FF:AA:BB:CC",
                name: "GatewayDEFABC",
                description: "DescriptionDEFABC",
                network: network
            }
        );
    });

    it("updates a gateway with gatewayMac: throws ConflictError", async () => {
        const gateway1 = new GatewayDAO();
        gateway1.macAddress = "AA:AA:AA:AA:AA:AA";
        gateway1.name = "GatewayABCDEF";
        gateway1.description = "DescriptionABCDEF";
        gateway1.network = network;
        gateway1.sensors = [];

        const gateway2 = new GatewayDAO();
        gateway2.macAddress = "BB:BB:BB:BB:BB:BB";
        gateway2.name = "GatewayABCDEF";
        gateway2.description = "DescriptionABCDEF";
        gateway2.network = network;
        gateway2.sensors = [];

        const updatedGateway = new GatewayDAO();
        updatedGateway.macAddress = "AA:AA:AA:AA:AA:AA";
        updatedGateway.name = "Gateway  updated";
        updatedGateway.description = "Description updated";
        updatedGateway.network = network;
        updatedGateway.sensors = [];

        mockFind.mockResolvedValueOnce([network]); // networkRepo.getNetworkByCode();
        mockFind.mockResolvedValueOnce([gateway1, gateway2]); // throwConflictIfFound()

        await expect(gatewayRepo.updateGateway("NetCode1", "BB:BB:BB:BB:BB:BB", updatedGateway)).rejects.toThrow(ConflictError);
    });

    it("updates a gateway with gatewayMac: throws NotFoundError", async () => {
        mockFind.mockResolvedValueOnce([network]); // networkRepo.getNetworkByCode();
        mockFind.mockResolvedValueOnce([]);        // throwConflictIfFound()
        mockFind.mockResolvedValueOnce([]);        // findOrThrowNotFound()

        const updatedGateway = new GatewayDAO();
        updatedGateway.macAddress = "DD:EE:FF:AA:BB:CC";
        updatedGateway.name = "GatewayDEFABC";
        updatedGateway.description = "DescriptionDEFABC";
        updatedGateway.network = network;
        updatedGateway.sensors = [];

        await expect(gatewayRepo.updateGateway("NetCode1", "AA:BB:CC:DD:EE:FF", updatedGateway)).rejects.toThrow(NotFoundError);
    });

    it("deletes a gateway with gatewayMac", async () => {
        const gateway = new GatewayDAO();
        gateway.macAddress = "AA:BB:CC:DD:EE:FF";
        gateway.name = "GatewayABCDEF";
        gateway.description = "DescriptionABCDEF";
        gateway.network = network;
        gateway.sensors = [];

        mockFind.mockResolvedValueOnce([network]); // networkRepo.getNetworkByCode();
        mockFind.mockResolvedValueOnce([gateway]); // findOrThrowNotFound()

        await gatewayRepo.deleteGateway("NetCode1", "AA:BB:CC:DD:EE:FF")

        expect(mockRemove).toHaveBeenCalledWith(gateway);
    });

    it("deletes a gateway with gatewayMac: throws NotFoundError", async () => {
        mockFind.mockResolvedValueOnce([network]); // networkRepo.getNetworkByCode();
        mockFind.mockResolvedValueOnce([]);        // findOrThrowNotFound()
    
        await expect(gatewayRepo.deleteGateway("NetCode1", "AA:BB:CC:DD:EE:FF")).rejects.toThrow(NotFoundError);
    });
})