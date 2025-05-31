import { DataSource } from "typeorm";
import { NetworkDAO } from "@models/dao/NetworkDAO";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { AppDataSource } from "@database";
import {initializeTestDataSource, TestDataSource} from "@test/setup/test-datasource";

describe("NetworkRepository: real DB", () => {
  let dataSource: DataSource;
  let repo: NetworkRepository;

  beforeAll(async () => {
    await initializeTestDataSource();
    dataSource = AppDataSource;
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
    }
    repo = new NetworkRepository();
  });

  beforeEach(async () => {
    // Clean DB before each test by dropping and recreating schema
    await dataSource.synchronize(true);
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  it("creates a network", async () => {
    const result = await repo.createNetwork("NET1", "Network One", "Description One");

    const loaded = await dataSource.getRepository(NetworkDAO).findOneBy({ code: "NET1" });

    expect(loaded).toBeInstanceOf(NetworkDAO);
    expect(loaded?.code).toBe("NET1");
    expect(loaded?.name).toBe("Network One");
    expect(loaded?.description).toBe("Description One");
  });

  it("create network: conflict", async () => {
    await repo.createNetwork("NET1", "Network One", "Description One");

    await expect(repo.createNetwork("NET1", "Duplicate Network", "Desc")).rejects.toThrow(ConflictError);
  });

  it("finds a network by code", async () => {
    await repo.createNetwork("NET2", "Network Two", "Description Two");

    const found = await repo.getNetworkByCode("NET2");

    expect(found).toBeInstanceOf(NetworkDAO);
    expect(found.code).toBe("NET2");
    expect(found.name).toBe("Network Two");
  });

  it("find network by code: not found", async () => {
    await expect(repo.getNetworkByCode("NONEXISTENT")).rejects.toThrow(NotFoundError);
  });

  it("updates a network by code", async () => {
    await repo.createNetwork("NET3", "Network Three", "Description Three");

    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = "NET3-UPDATED";
    updatedNetwork.name = "Network Three Updated";
    updatedNetwork.description = "Updated Description";

    await repo.updateNetwork("NET3", updatedNetwork);

    const updated = await repo.getNetworkByCode("NET3-UPDATED");

    expect(updated.name).toBe("Network Three Updated");
    expect(updated.description).toBe("Updated Description");
  });

  it("update network: conflict", async () => {
    await repo.createNetwork("NET4", "Network Four", "Desc Four");
    await repo.createNetwork("NET5", "Network Five", "Desc Five");

    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = "NET5"; // code that conflicts with existing network
    updatedNetwork.name = "Conflict Name";
    updatedNetwork.description = "Conflict Desc";

    await expect(repo.updateNetwork("NET4", updatedNetwork)).rejects.toThrow(ConflictError);
  });

  it("update network: not found", async () => {
    const updatedNetwork = new NetworkDAO();
    updatedNetwork.code = "SOMECODE";
    updatedNetwork.name = "Some Name";
    updatedNetwork.description = "Some Desc";

    await expect(repo.updateNetwork("NONEXISTENT", updatedNetwork)).rejects.toThrow(NotFoundError);
  });

  it("deletes a network", async () => {
    await repo.createNetwork("NET6", "Network Six", "Description Six");

    await repo.deleteNetwork("NET6");

    await expect(repo.getNetworkByCode("NET6")).rejects.toThrow(NotFoundError);
  });

  it("delete network: not found", async () => {
    await expect(repo.deleteNetwork("NONEXISTENT")).rejects.toThrow(NotFoundError);
  });
});
