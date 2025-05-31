import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as gatewayController from "@controllers/gatewayController";
import { UserType } from "@models/UserType";
import { Gateway } from "@dto/Gateway";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@services/authService");
jest.mock("@controllers/gatewayController");

describe("GatewayRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "94:3F:BE:4C:4A:79";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all gateways", async () => {
    const mockGateways: Gateway[] = [
      {
        macAddress: "94:3F:BE:4C:4A:79",
        name: "Gateway 1",
        description: "Test gateway 1",
        sensors: []
      },
      {
        macAddress: "1C:6A:66:95:EE:45", 
        name: "Gateway 2",
        description: "Test gateway 2",
        sensors: []
      }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockResolvedValue(mockGateways);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockGateways);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
    expect(gatewayController.getAllGateways).toHaveBeenCalledWith(networkCode);
  });

  it("get all gateways: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get all gateways: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getAllGateways as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Entity not found");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/Entity not found/);
  });

  it("create a new gateway", async () => {
    const newGateway = {
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "New Gateway", 
      description: "Test new gateway"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send(newGateway);

    expect(response.status).toBe(201);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(gatewayController.createGateway).toHaveBeenCalledWith(newGateway, networkCode);
  });

  it("create a new gateway: 400 InvalidInputDataError", async () => {
    const newInvalidGateway = {
      name: "Invalid Gateway",
      description: "Missing macAddress"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send(newInvalidGateway);

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/must have required property/);
  });

  it("create a new gateway: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "New Gateway",
        description: "Test new gateway"
      });

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  it("create a new gateway: 409 ConflictError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.createGateway as jest.Mock).mockImplementation(() => {
      throw new ConflictError("Entity with code AA:BB:CC:DD:EE:FF already exists");
    });

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways`)
      .set("Authorization", token)
      .send({
        macAddress: "AA:BB:CC:DD:EE:FF",
        name: "Duplicate Gateway",
        description: "This will cause conflict"
      });

    expect(response.status).toBe(409);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(gatewayController.createGateway).toHaveBeenCalledWith({
      macAddress: "AA:BB:CC:DD:EE:FF",
      name: "Duplicate Gateway", 
      description: "This will cause conflict"
    }, networkCode);
  });

  it("get a gateway by macAddress", async () => {
    const mockGateway: Gateway = {
      macAddress: gatewayMac,
      name: "Test Gateway",
      description: "Test gateway description",
      sensors: []
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGatewayByMacAddress as jest.Mock).mockResolvedValue(mockGateway);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockGateway);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
    expect(gatewayController.getGatewayByMacAddress).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("get a gateway by macAddress: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.getGatewayByMacAddress as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway with macAddress 'InvalidMac' not found");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/InvalidMac`)
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  it("update a gateway", async () => {
    const updateData = {
      macAddress: "1C:6A:66:95:EE:45",
      name: "Updated Gateway",
      description: "Updated description"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token)
      .send(updateData);

    expect(response.status).toBe(204);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(gatewayController.updateGateway).toHaveBeenCalledWith(networkCode, gatewayMac, updateData);
  });

  it("update a gateway: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.updateGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway with macAddress 'InvalidMac' not found");
    });

    const response = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/InvalidMac`)
      .set("Authorization", token)
      .send({
        name: "Updated Gateway"
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  it("delete a gateway", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(gatewayController.deleteGateway).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("delete a gateway: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (gatewayController.deleteGateway as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Gateway with macAddress 'InvalidMac' not found");
    });

    const response = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/InvalidMac`)
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });
});