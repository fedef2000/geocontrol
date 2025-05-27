import { getAllGateways } from "@controllers/gatewayController";
import * as networkController from "@controllers/networkController";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";
import { Network as NetworkDTO } from "@models/dto/Network";
import { NotFoundError } from "@models/errors/NotFoundError";

jest.mock('@repositories/NetworkRepository');
jest.mock('@services/mapperService');

const mockNetworkRepo = {
    getAllNetworks: jest.fn(),
    getNetworkByCode: jest.fn(),
    createNetwork: jest.fn(),
    updateNetwork: jest.fn(),
    deleteNetwork: jest.fn(),
};

(NetworkRepository as jest.Mock).mockImplementation(() => mockNetworkRepo);


describe("networkController: mocked repository", () => {
    const n1 = new NetworkDAO();
    n1.code = "NetCode1";
    n1.name = "Network One";
    n1.description = "Description of NetCode1";
    n1.gateways = [];
    const n2 = new NetworkDAO();
    n2.code = "NetCode2";
    n2.name = "Network Two";
    n2.description = "Description of NetCode2";
    n2.gateways = [];
    const DAOs = [n1, n2];

    const n1DTO: NetworkDTO = {
        code: "NetCode1",
        name: "Network One",
        description: "Description of NetCode1",
        gateways: []
    }
    const n2DTO: NetworkDTO = {
        code: "NetCode2",
        name: "Network Two",
        description: "Description of NetCode2",
        gateways: []
    }
    const DTOs = [n1DTO, n2DTO];

    beforeEach(() => {
        mockNetworkRepo.getAllNetworks.mockReset();
        (mapNetworkDAOToDTO as jest.Mock).mockReset();
    });


    it("get all Networks", async () => {
        mockNetworkRepo.getAllNetworks.mockResolvedValue([n1, n2]);
        (mapNetworkDAOToDTO as jest.Mock).mockImplementation((dao) => {
            if (dao.code === "NetCode1") return n1DTO;
            if (dao.code === "NetCode2") return n2DTO;
        });

        const result = await networkController.getAllNetworks();

        expect(mockNetworkRepo.getAllNetworks).toHaveBeenCalled();
        expect(mapNetworkDAOToDTO).toHaveBeenCalledTimes(2);
        expect(result.length).toBe(2);
        expect(result).toContainEqual(n1DTO);
        expect(result).toContainEqual(n2DTO);
    });

    it("get Networks by networkCode", async () => {
        mockNetworkRepo.getNetworkByCode.mockResolvedValue(n1);
        (mapNetworkDAOToDTO as jest.Mock).mockImplementation((dao) => {
            if (dao.code === "NetCode1") return n1DTO;
        });

        const result = await networkController.getNetworkByCode("NetCode1");
        expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalled();
        expect(mapNetworkDAOToDTO).toHaveBeenCalledTimes(1);
        expect(result).toEqual(n1DTO);
    });

    it("get Networks by networkCode: Network not found", async () => {
        mockNetworkRepo.getNetworkByCode.mockRejectedValue(new NotFoundError(`Network with code ${n1.code} not found`));

        await expect(networkController.getNetworkByCode("NetCodeInvalid")).rejects.toThrow(NotFoundError);
        expect(mockNetworkRepo.getNetworkByCode).toHaveBeenCalled();
        expect(mapNetworkDAOToDTO).toHaveBeenCalledTimes(0);
    });

    it("create a Network", async () => {
        await networkController.createNetwork(n1);
        expect(mockNetworkRepo.createNetwork).toHaveBeenCalledWith(
            "NETCODE1",
            n1.name,
            n1.description
        )
    });

    it("update a Network", async () => {
        await networkController.updateNetwork("NetCode1", n2DTO);
        const newN2DTO: NetworkDTO = {
            code: n2DTO.code.toUpperCase(),
            ...n2DTO
        }
        expect(mockNetworkRepo.updateNetwork).toHaveBeenCalledWith(
            "NETCODE1",
            newN2DTO
        )
    });

    it("delete a Network", async () => {
        await networkController.deleteNetwork("NetCode1");

        expect(mockNetworkRepo.deleteNetwork).toHaveBeenCalledWith("NETCODE1");
    });
})