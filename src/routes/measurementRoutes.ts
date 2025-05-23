import { CONFIG } from "@config";
import {
  getSensorMeasurements,
  getSensorStats,
  getSensorOutliers,
  storeSensorMeasurements,
  getNetworkMeasurements,
  getNetworkStats,
  getNetworkOutliers,
} from "@controllers/measurementController";
import { authenticateUser } from "@middlewares/authMiddleware";
import { MeasurementsFromJSON } from "@dto/Measurements";
import AppError from "@models/errors/AppError";
import { UserType } from "@models/UserType";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";
import { Router } from "express";
import { MeasurementFromJSON } from "@models/dto/Measurement";

const router = Router();

// Store a measurement for a sensor (Admin & Operator)
router.post(
  CONFIG.ROUTES.V1_SENSORS + "/:sensorMac/measurements",
  authenticateUser([UserType.Admin, UserType.Operator]),
  async (req, res, next) => {
    try {
      const body = req.body;
      const newJson: MeasurementsDTO = {
        sensorMacAddress: req.params.sensorMac,
        measurements: body,
      };
      await storeSensorMeasurements(
        MeasurementsFromJSON(newJson),
        req.params["networkCode"],
        req.params["gatewayMac"],
        req.params["sensorMac"]
      );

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
      res.status(200).json(
        await getSensorMeasurements(
          req.params.networkCode,
          req.params.gatewayMac,
          req.params.sensorMac,
          req.query.startDate as string,
          req.query.endDate as string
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
      res.status(200).json(
        await getSensorStats(
          req.params.networkCode,
          req.params.gatewayMac,
          req.params.sensorMac,
          req.query.startDate as string,
          req.query.endDate as string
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
      res.status(200).json(
        await getSensorOutliers(
          req.params.networkCode,
          req.params.gatewayMac,
          req.params.sensorMac,
          req.query.startDate as string,
          req.query.endDate as string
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
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const rawSensorMacs = req.query.sensorMacs ? req.query.sensorMacs[0] : [];
      const sensorMacs = typeof (rawSensorMacs) === "string" ? rawSensorMacs.split(",") : [];

      res.status(200).json(
        await getNetworkMeasurements(
          req.params["networkCode"],
          sensorMacs, // sensorMac filter array
          req.query.startDate as string,
          req.query.endDate as string
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve statistics for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/stats",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const rawSensorMacs = req.query.sensorMacs ? req.query.sensorMacs[0] : [];
      const sensorMacs = typeof (rawSensorMacs) === "string" ? rawSensorMacs.split(",") : [];

      res.status(200).json(
        await getNetworkStats(
          req.params["networkCode"],
          sensorMacs, // sensorMac filter array
          req.query.startDate as string,
          req.query.endDate as string
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

// Retrieve only outliers for a set of sensors of a specific network
router.get(
  CONFIG.ROUTES.V1_NETWORKS + "/:networkCode/outliers",
  authenticateUser([UserType.Admin, UserType.Operator, UserType.Viewer]),
  async (req, res, next) => {
    try {
      const rawSensorMacs = req.query.sensorMacs ? req.query.sensorMacs[0] : [];
      const sensorMacs = typeof (rawSensorMacs) === "string" ? rawSensorMacs.split(",") : [];

      res.status(200).json(
        await getNetworkOutliers(
          req.params["networkCode"],
          sensorMacs, // sensorMac filter array
          req.query.startDate as string,
          req.query.endDate as string
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

export default router;
