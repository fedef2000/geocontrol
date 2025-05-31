import request from "supertest";
import express from "express";
import networkRoutes from "@routes/networkRoutes";
import * as networkController from "@controllers/networkController";
import bodyParser from "body-parser";
import { authenticateUser } from "@middlewares/authMiddleware";
import {InternalServerError} from "express-openapi-validator/dist/framework/types";

// Mock controller and auth middleware
jest.mock("@controllers/networkController");
jest.mock("@middlewares/authMiddleware", () => ({
  authenticateUser: () => (req, res, next) => next(),
}));

const app = express();
app.use(bodyParser.json());
app.use("/networks", networkRoutes);

describe("Network Routes Integration", () => {
  const fakeNetwork = {
    code: "NET01",
    name: "Test Network",
    description: "Network description",
    gateways: []
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("GET /networks - should return all networks", async () => {
    (networkController.getAllNetworks as jest.Mock).mockResolvedValue([fakeNetwork]);

    const res = await request(app).get("/networks");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([fakeNetwork]);
    expect(networkController.getAllNetworks).toHaveBeenCalled();
  });

  it("GET /networks - should return error", async () => {
    (networkController.getAllNetworks as jest.Mock).mockRejectedValue(InternalServerError);

    const res = await request(app).get("/networks");

    expect(res.status).toBe(500);
  });

  it("GET /networks/:networkCode - should return a specific network", async () => {
    (networkController.getNetworkByCode as jest.Mock).mockResolvedValue(fakeNetwork);

    const res = await request(app).get("/networks/NET01");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(fakeNetwork);
    expect(networkController.getNetworkByCode).toHaveBeenCalledWith("NET01");
  });

  it("POST /networks - should create a network", async () => {
    (networkController.createNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .post("/networks")
      .send(fakeNetwork);

    expect(res.status).toBe(201);
    expect(networkController.createNetwork).toHaveBeenCalledWith(expect.objectContaining(fakeNetwork));
  });

  it("PATCH /networks/:networkCode - should update a network", async () => {
    (networkController.updateNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app)
      .patch("/networks/NET01")
      .send(fakeNetwork);

    expect(res.status).toBe(204);
    expect(networkController.updateNetwork).toHaveBeenCalledWith("NET01", expect.objectContaining(fakeNetwork));
  });

  it("DELETE /networks/:networkCode - should delete a network", async () => {
    (networkController.deleteNetwork as jest.Mock).mockResolvedValue(undefined);

    const res = await request(app).delete("/networks/NET01");

    expect(res.status).toBe(204);
    expect(networkController.deleteNetwork).toHaveBeenCalledWith("NET01");
  });
});
