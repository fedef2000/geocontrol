import { CONFIG } from "@config";
import {
  getSensorMeasurements,
  getSensorStats,
  getSensorOutliers,
  storeSensorMeasurements,
} from "@controllers/measurementController";
import { authenticateUser } from "@middlewares/authMiddleware";
import { MeasurementsFromJSON } from "@dto/Measurements";
import AppError from "@models/errors/AppError";
import { UserType } from "@models/UserType";
import { Router } from "express";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      await storeSensorMeasurements({
        sensorMacAddress: req.params.sensorMac,
        measurements: req.body,
      });

      res.status(201).send();
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      res
        .status(200)
        .json(
          await getSensorMeasurements(
            req.params.networkCode,
            req.params.gatewayMac,
            req.params.sensorMac,
            req.params.startDate ? req.params.startDate : undefined,
            req.params.endDate ? req.params.endDate : undefined
          )
        );
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      res
        .status(200)
        .json(
          await getSensorStats(
            req.params.networkCode,
            req.params.gatewayMac,
            req.params.sensorMac,
            req.params.startDate ? req.params.startDate : undefined,
            req.params.endDate ? req.params.endDate : undefined
          )
        );
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a specific sensor
router.get(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      res
        .status(200)
        .json(
          await getSensorOutliers(
            req.params.networkCode,
            req.params.gatewayMac,
            req.params.sensorMac,
            req.params.startDate ? req.params.startDate : undefined,
            req.params.endDate ? req.params.endDate : undefined
          )
        );
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve measurements for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/measurements",
  // authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  (req, res, next) => {
    throw new AppError("Method not implemented", 500);
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  // authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  (req, res, next) => {
    throw new AppError("Method not implemented", 500);
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  // authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  (req, res, next) => {
    throw new AppError("Method not implemented", 500);
  }
);

export default router;
