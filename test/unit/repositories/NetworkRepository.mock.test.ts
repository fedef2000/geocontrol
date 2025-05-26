import { NetworkDAO } from "@models/dao/NetworkDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mock } from "node:test";
import { resolve } from "path";

const mockFind = jest.fn();
const mockFindOne = jest.fn();
const mockSave = jest.fn();
const mockUpdate = jest.fn();
const mockRemove = jest.fn();

jest.mock("@database", () => ({
  AppDataSource: {
    getRepository: () => ({
      find: mockFind,
      findOne: mockFindOne,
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
    savedNetwork.description = "Description of NetCode1";
    savedNetwork.gateways = [];
    savedNetwork.name = "Network One";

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
  it("create network: conflict", async () => {});
  it("find network by network code", async () => {});
  it("find network by network code: not found", async () => {});
  it("update network with network code", async () => {});
  it("update network with network code: not existing", async () => {});
  it("delete user", async () => {});
  it("delete user: not found", async () => {});
});
