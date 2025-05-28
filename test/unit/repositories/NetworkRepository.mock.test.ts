import { NetworkDAO } from "@models/dao/NetworkDAO";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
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

describe("NetworkRepository: mocked database", () => {
  const repo = new NetworkRepository();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("create network", async () => {
    mockFind.mockResolvedValue([]);

    const savedNetwork = new NetworkDAO();
    savedNetwork.code = "NetCode1";
    savedNetwork.name = "Network One";
    savedNetwork.description = "Description of NetCode1";
    savedNetwork.gateways = [];

    mockSave.mockResolvedValue(savedNetwork);

    const result = await repo.createNetwork(
      "NetCode1",
      "Network One",
      "Description of NetCode1"
    );

    expect(result).toBeInstanceOf(NetworkDAO);
    expect(result.code).toBe("NetCode1");
    expect(result.name).toBe("Network One");
    expect(result.description).toBe("Description of NetCode1");
    expect(result.gateways).toStrictEqual([]);
    expect(mockSave).toHaveBeenCalledWith({
      code: "NetCode1",
      name: "Network One",
      description: "Description of NetCode1",
      gateways: [],
    });
  });

  it("create network: conflict", async () => {
    const existingNetwork = new NetworkDAO();
    existingNetwork.code = "NetCode1";
    existingNetwork.name = "Network One";
    existingNetwork.description = "Description of NetCode1";
    existingNetwork.gateways = [];

    mockFind.mockResolvedValue([existingNetwork]);

    await expect(repo.createNetwork("NetCode1", "Network One", "Description of NetCode1")).rejects.toThrow(ConflictError);
  });

  it("find network by network code", async () => {
    const foundNetwork = new NetworkDAO();
    foundNetwork.code = "NetCode1";
    foundNetwork.name = "Network One";
    foundNetwork.description = "Description of NetCode1";
    foundNetwork.gateways = [];

    mockFind.mockResolvedValue([foundNetwork]);

    const result = await repo.getNetworkByCode("NetCode1");
    expect(result).toBe(foundNetwork);
    expect(result.code).toBe(foundNetwork.code);
    expect(result.name).toBe(foundNetwork.name);
  });

  it("find network by network code: not found", async () => {
    mockFind.mockResolvedValue([]);
    await expect(repo.getNetworkByCode("NetCode1")).rejects.toThrow(NotFoundError);
  });

  it("update network with network code", async () => {
    const network = new NetworkDAO();
    network.code = "NetCode1";
    network.name = "Network One";
    network.description = "Description of NetCode1";
    network.gateways = [];

    mockFind.mockResolvedValueOnce([]);        // no conflict: "NetCode2" not used by anyone
    mockFind.mockResolvedValueOnce([network]); // find network to be updated

    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = "NetCode2";
    updatedNetwork.name = "Network Two";
    updatedNetwork.description = "Description of NetCode2 (ex 1)";
    updatedNetwork.gateways = [];

    await repo.updateNetwork("NetCode1", updatedNetwork);

    expect(mockUpdate).toHaveBeenCalledWith(
      { code: "NetCode1" },
      {
        code: "NetCode2",
        name: "Network Two",
        description: "Description of NetCode2 (ex 1)"
      }
    );

  });

  it("update network with network code: already in use", async () => {
    const network1 = new NetworkDAO();
    network1.code = "NetCode1";
    network1.name = "Network One";
    network1.description = "Description of NetCode1";
    network1.gateways = [];

    const network2 = new NetworkDAO();
    network2.code = "NetCode2";
    network2.name = "Network Two";
    network2.description = "Description of Network Two";
    network2.gateways = [];

    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = "NetCode1";
    updatedNetwork.name = "Network Two";
    updatedNetwork.description = "Description of NetCode2 (ex 1)";
    updatedNetwork.gateways = [];

    mockFind.mockResolvedValueOnce([
      // network1, 
      network2]);

    await expect(repo.updateNetwork("NetCode2", updatedNetwork)).rejects.toThrow(ConflictError);
  })

  it("update network with network code: not existing", async () => {
    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = "NetCode2";
    updatedNetwork.name = "Network Two";
    updatedNetwork.description = "Description of NetCode2 (ex 1)";
    updatedNetwork.gateways = [];

    mockFind.mockResolvedValueOnce([]);
    mockFind.mockResolvedValueOnce([]);

    await expect(repo.updateNetwork("NetCode1", updatedNetwork)).rejects.toThrow(NotFoundError);
  });

  it("delete network", async () => {
    const network = new NetworkDAO();
    network.code = "NetCode1";
    network.name = "Network One";
    network.description = "Description of NetCode1";
    network.gateways = [];

    mockFind.mockResolvedValue([network]);
    mockRemove.mockResolvedValue(undefined);

    await repo.deleteNetwork("NetCode1");

    expect(mockRemove).toHaveBeenCalledWith(network);
  });

  it("delete network: not found", async () => {
    mockFind.mockResolvedValue([]);

    await expect(repo.deleteNetwork("NetCode1")).rejects.toThrow(NotFoundError);
  });
});