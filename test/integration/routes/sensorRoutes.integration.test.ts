import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as sensorController from "@controllers/sensorController";
import { UserType } from "@models/UserType";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { NotFoundError } from "@models/errors/NotFoundError";
import { ConflictError } from "@models/errors/ConflictError";

jest.mock("@services/authService");
jest.mock("@controllers/sensorController");

describe("SensorRoutes integration", () => {
  const token = "Bearer faketoken";
  const networkCode = "NET01";
  const gatewayMac = "94:3F:BE:4C:4A:79";
  const sensorMac = "71:B1:CE:01:C6:A9";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all sensors", async () => {
    const mockSensors: SensorDTO[] = [
      { 
        macAddress: "71:B1:CE:01:C6:A9",
        name: "TH01",
        description: "External thermometer",
        variable: "temperature",
        unit: "Celsius"
      }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getAllSensors as jest.Mock).mockResolvedValue(mockSensors);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockSensors);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
    expect(sensorController.getAllSensors).toHaveBeenCalledWith(networkCode, gatewayMac);
  });

  it("get all sensors: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: Invalid token format");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get specific sensor", async () => {
    const mockSensor: SensorDTO = {
      macAddress: "71:B1:CE:01:C6:A9",
      name: "TH01",
      description: "External thermometer",
      variable: "temperature",
      unit: "Celsius"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensorByMacAddress as jest.Mock).mockResolvedValue(mockSensor);

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockSensor);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator,
      UserType.Viewer
    ]);
    expect(sensorController.getSensorByMacAddress).toHaveBeenCalledWith(networkCode, gatewayMac, sensorMac);
  });

  it("get specific sensor: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.getSensorByMacAddress as jest.Mock).mockImplementation(() => {
      throw new NotFoundError("Entity not found");
    });

    const response = await request(app)
      .get(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/Entity not found/);
  });

  it("create sensor", async () => {
    const newSensor: SensorDTO = {
      macAddress: "72:B2:CE:02:C6:B0",
      name: "HU01",
      description: "Humidity sensor",
      variable: "humidity",
      unit: "Percent"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send(newSensor);

    expect(response.status).toBe(201);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(sensorController.createSensor).toHaveBeenCalledWith(
      expect.objectContaining(newSensor),
      networkCode,
      gatewayMac
    );
  });

  it("create sensor: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send({ macAddress: "72:B2:CE:02:C6:B0", name: "Test Sensor" });

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  it("create sensor: 409 ConflictError", async () => {
    const duplicateSensor: SensorDTO = {
      macAddress: "71:B1:CE:01:C6:A9",
      name: "Duplicate Sensor",
      description: "This will cause conflict",
      variable: "temperature",
      unit: "Celsius"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.createSensor as jest.Mock).mockImplementation(() => {
      throw new ConflictError("Entity with code 71:B1:CE:01:C6:A9 already exists");
    });

    const response = await request(app)
      .post(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors`)
      .set("Authorization", token)
      .send(duplicateSensor);

    expect(response.status).toBe(409);
    expect(response.body.message).toMatch(/already exists/);
  });

  it("update sensor", async () => {
    const updatedSensor: SensorDTO = {
      macAddress: "71:B1:CE:01:C6:A9",
      name: "Updated Sensor",
      description: "Updated description",
      variable: "temperature",
      unit: "Fahrenheit"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.updateSensor as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .patch(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token)
      .send(updatedSensor);

    expect(response.status).toBe(204);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(sensorController.updateSensor).toHaveBeenCalledWith(
      networkCode,
      gatewayMac,
      sensorMac,
      expect.objectContaining(updatedSensor)
    );
  });

  it("delete sensor", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (sensorController.deleteSensor as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .delete(`/api/v1/networks/${networkCode}/gateways/${gatewayMac}/sensors/${sensorMac}`)
      .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
      UserType.Operator
    ]);
    expect(sensorController.deleteSensor).toHaveBeenCalledWith(networkCode, gatewayMac, sensorMac);
  });
});