import request from "supertest";
import { app } from "@app";
import * as authService from "@services/authService";
import * as userController from "@controllers/userController";
import { UserType } from "@models/UserType";
import { User as UserDTO } from "@dto/User";
import { UnauthorizedError } from "@models/errors/UnauthorizedError";
import { InsufficientRightsError } from "@models/errors/InsufficientRightsError";
import { response } from "express";
import { NotFoundError } from "@models/errors/NotFoundError";
import { exec } from "child_process";
import { ConflictError } from "@models/errors/ConflictError";
import {InternalServerError} from "express-openapi-validator/dist/framework/types";

jest.mock("@services/authService");
jest.mock("@controllers/userController");

describe("UserRoutes integration", () => {
  const token = "Bearer faketoken";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("get all users", async () => {
    const mockUsers: UserDTO[] = [
      { username: "admin", type: UserType.Admin },
      { username: "viewer", type: UserType.Viewer }
    ];

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getAllUsers as jest.Mock).mockResolvedValue(mockUsers);

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUsers);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.getAllUsers).toHaveBeenCalled();
  });
  it("get all users with internal server error", async () => {
    (userController.getAllUsers as jest.Mock).mockRejectedValue(InternalServerError);

    const response = await request(app)
        .get("/api/v1/users")
        .set("Authorization", token);

    expect(response.status).toBe(500);
  });

  it("get all users: 401 UnauthorizedError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new UnauthorizedError("Unauthorized: No token provided");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", "Bearer invalid");

    expect(response.status).toBe(401);
    expect(response.body.message).toMatch(/Unauthorized/);
  });

  it("get all users: 403 InsufficientRightsError", async () => {
    (authService.processToken as jest.Mock).mockImplementation(() => {
      throw new InsufficientRightsError("Forbidden: Insufficient rights");
    });

    const response = await request(app)
      .get("/api/v1/users")
      .set("Authorization", token);

    expect(response.status).toBe(403);
    expect(response.body.message).toMatch(/Insufficient rights/);
  });

  it("create a new user", async () => {
    const newUser = {
      username: "newUsername",
      password: "FR90!5g@+ni",
      type: "admin"
    };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getAllUsers as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/v1/users/")
      .set("Authorization", token)
      .send({
        username: "newUsername",
        password: "FR90!5g@+ni",
        type: "admin"
      });

    expect(response.status).toBe(201);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
    ]);
    expect(userController.createUser).toHaveBeenCalledWith(newUser);
  });

  it("create a new user: 400 InvalidInputDataError", async () => {
    const newInvalidUser = {
      username: "invalidUser",
      password: "FR90!5g@+ni",
    };
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .post("/api/v1/users/")
      .set("Authorization", token)
      .send(newInvalidUser);

    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/must have required property/);
  });

  it("create a new user: 409 ConflictError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.createUser as jest.Mock).mockImplementation(() => {
      throw new ConflictError(`User with username 'AlreadyUsedUsername' already exists`)
    });

    const response = await request(app)
      .post("/api/v1/users/")
      .set("Authorization", token)
      .send({
        username: "AlreadyUsedUsername",
        password: "FR90!5g@+ni",
        type: "admin"
      });

    expect(response.status).toBe(409);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin,
    ]);
    expect(userController.createUser).toHaveBeenCalledWith({
      username: "AlreadyUsedUsername",
      password: "FR90!5g@+ni",
      type: "admin"
    })

  });

  it("get a user by username", async () => {
    const mockUser: UserDTO = { username: "admin", type: UserType.Admin };

    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getUser as jest.Mock).mockResolvedValue(mockUser);

    const response = await request(app)
      .get("/api/v1/users/admin")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockUser);
    expect(authService.processToken).toHaveBeenCalledWith(token, [
      UserType.Admin
    ]);
    expect(userController.getUser).toHaveBeenCalledWith("admin");
  });

  it("get a user by username: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.getUser as jest.Mock).mockImplementation(() => {
      throw new NotFoundError(`User with username 'InvalidUsername' not found`);
    })

    const response = await request(app)
      .get("/api/v1/users/InvalidUsername")
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });

  it("delete a user", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.deleteUser as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app)
      .delete("/api/v1/users/admin")
      .set("Authorization", token);

    expect(response.status).toBe(204);
    expect(authService.processToken).toHaveBeenCalledWith(token, [UserType.Admin]);
    expect(userController.deleteUser).toHaveBeenCalledWith("admin");
  });

  it("delete a user: 404 NotFoundError", async () => {
    (authService.processToken as jest.Mock).mockResolvedValue(undefined);
    (userController.deleteUser as jest.Mock).mockImplementation(() => {
      throw new NotFoundError(`User with username 'InvalidUsername' not found`);
    })

    const response = await request(app)
      .delete("/api/v1/users/InvalidUsername")
      .set("Authorization", token);

    expect(response.status).toBe(404);
    expect(response.body.message).toMatch(/not found/);
  });
});
