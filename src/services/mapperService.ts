import { Token as TokenDTO } from "@dto/Token";
import { User as UserDTO } from "@dto/User";
import { Network as NetworkDTO } from "@dto/Network";
import { Gateway as GatewayDTO } from "@dto/Gateway";
import { UserDAO } from "@models/dao/UserDAO";
import { ErrorDTO } from "@models/dto/ErrorDTO";
import { Sensor as SensorDTO } from "@dto/Sensor";
import { UserType } from "@models/UserType";
import { NetworkDAO } from "@dao/NetworkDAO";
import { GatewayDAO } from "@dao/GatewayDAO";
import { SensorDAO } from "@dao/SensorDAO";
import { MeasurementDAO } from "@models/dao/MeasurementDAO";
import { Measurement as MeasurementDTO } from "@dto/Measurement";
import { Measurements as MeasurementsDTO } from "@dto/Measurements";

export function createErrorDTO(
  code: number,
  message?: string,
  name?: string
): ErrorDTO {
  return removeNullAttributes({
    code,
    name,
    message
  }) as ErrorDTO;
}

export function createTokenDTO(token: string): TokenDTO {
  return removeNullAttributes({
    token: token
  }) as TokenDTO;
}

export function createUserDTO(
  username: string,
  type: UserType,
  password?: string
): UserDTO {
  return removeNullAttributes({
    username,
    type,
    password
  }) as UserDTO;
}

export function createNetworkDTO(code: string, name?: string, description?: string, gateways?: GatewayDTO[]): NetworkDTO {
  return removeNullAttributes({ code, name, description, gateways }) as NetworkDTO;
}

export function createGatewayDTO(macAddress: string, name?: string, description?: string, sensors?: SensorDTO[]): GatewayDTO {
  return removeNullAttributes({ macAddress, name, description, sensors }) as GatewayDTO;
}

export function createSensorDTO(macAddress: string, name?: string, description?: string, variable?: string, unit?: string): SensorDTO {
  return removeNullAttributes({ macAddress, name, description, variable, unit }) as SensorDTO;
}

export function mapUserDAOToDTO(userDAO: UserDAO): UserDTO {
  return createUserDTO(userDAO.username, userDAO.type);
}

export function mapNetworkDAOToDTO(networkDAO: NetworkDAO): NetworkDTO {
  return createNetworkDTO(
    networkDAO.code,
    networkDAO.name,
    networkDAO.description,
    networkDAO.gateways.length ? networkDAO.gateways.map((gateway) => { return mapGatewayDAOToDTO(gateway) }) : []
  );
}

export function mapGatewayDAOToDTO(gatewayDAO: GatewayDAO): GatewayDTO {
  return createGatewayDTO(
    gatewayDAO.macAddress,
    gatewayDAO.name,
    gatewayDAO.description,
    gatewayDAO.sensors.length ? gatewayDAO.sensors.map((sensor) => { return mapSensorDAOToDTO(sensor) }) : []
  );
}

export function mapSensorDAOToDTO(sensorDao: SensorDAO): SensorDTO {
  return createSensorDTO(
    sensorDao.macAddress,
    sensorDao.name,
    sensorDao.description,
    sensorDao.variable,
    sensorDao.unit
  );
}

function removeNullAttributes<T>(dto: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(dto).filter(
      ([_, value]) =>
        value !== null &&
        value !== undefined &&
        (!Array.isArray(value) || value.length > 0)
    )
  ) as Partial<T>;
}

export function createMeasurementDTO(
  createdAt: Date,
  value: number,
  isOutlier?: boolean
): MeasurementDTO {
  return removeNullAttributes({
    createdAt,
    value,
    isOutlier
  }) as MeasurementDTO;
}


export function mapMeasurementDAOToDTO(measurementDAO: MeasurementDAO): MeasurementDTO {
  return createMeasurementDTO(measurementDAO.createdAt, measurementDAO.value);
}

/*
export function mapMeasurementsToStats(measurements: MeasurementsDTO): MeasurementsDTO {
  return {
    sensorMacAddress: measurements.sensorMacAddress,
    stats: measurements.stats,
  };
}
 */

export function mapMeasurementsToOutliers(measurements: MeasurementsDTO): MeasurementsDTO {
  return {
    sensorMacAddress: measurements.sensorMacAddress,
    stats: measurements.stats,
    measurements: measurements.measurements.filter(x => x.isOutlier)
  }
}