import { NetworkRepository } from "@repositories/NetworkRepository";
import { mock } from "node:test";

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

  it("create network", async () => {});
  it("create network: conflict", async () => {});
  it("find network by network code", async () => {});
  it("find network by network code: not found", async () => {});
  it("update network with network code");
  it("update network with network code: not existing");
  it("")
});
