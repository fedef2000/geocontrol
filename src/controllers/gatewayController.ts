import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapGatewayDAOToDTO } from "@services/mapperService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { Gateway, Gateway as GatewayDTO } from "@dto/Gateway";
import { findOrThrowNotFound } from "@utils";

export async function getAllGateways(networkCode: string): Promise<GatewayDTO[]> {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const network = findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(networkCode)],
        () => true,
        `Network with code '${networkCode}' not found`
    )
    const gateways = await gatewayRepo.getAllGateways(network);
    return gateways.map(mapGatewayDAOToDTO);
}

export async function createGateway(
    gateway: Gateway,
    networkCode: string
): Promise<void> {
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    const network = findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(networkCode)],
        () => true,
        `Network with code '${networkCode}' not found`
    )
    await gatewayRepo.createGateway(gateway.macAddress, gateway.name, gateway.description, network);
}

export async function getGatewayByMacAddress(networkCode: string, macAddress: string): Promise<GatewayDTO> {
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    const network = await networkRepo.getNetworkByCode(networkCode);
    if (!network) {
        throw new Error(`Network with code '${networkCode}' not found`);
    }
    const gateway = await gatewayRepo.getGatewayByMacAddress(network, macAddress);
    if (!gateway) {
        throw new Error(`Gateway not found`);
    }
    return mapGatewayDAOToDTO(gateway);
}

export async function updateGateway(
    networkCode: string,
    gatewayMacAddress: string,
    updatedGateway: GatewayDTO
): Promise<void> {
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.updateGateway(networkCode, gatewayMacAddress, updatedGateway);
}

export async function deleteGateway(networkCode: string, gatewayMacAddress: string): Promise<void> {
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.deleteGateway(networkCode, gatewayMacAddress);
}