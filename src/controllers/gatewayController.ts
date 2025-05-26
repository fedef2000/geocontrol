import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapGatewayDAOToDTO } from "@services/mapperService";
import { GatewayRepository } from "@repositories/GatewayRepository";
import { Gateway, Gateway as GatewayDTO } from "@dto/Gateway";
import { findOrThrowNotFound } from "@utils";

export async function getAllGateways(networkCode: string): Promise<GatewayDTO[]> {
    networkCode = networkCode.toUpperCase();
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    // const network = findOrThrowNotFound(
    //     [await networkRepo.getNetworkByCode(networkCode)],
    //     () => true,
    //     `Network with code '${networkCode}' not found`
    // )
    const network = await networkRepo.getNetworkByCode(networkCode);
    const gateways = await gatewayRepo.getAllGateways(network);
    return gateways.map(mapGatewayDAOToDTO);
}

export async function createGateway(gateway: Gateway, networkCode: string): Promise<void> {
    networkCode = networkCode.toUpperCase();
    gateway.macAddress = gateway.macAddress.toUpperCase();
    const networkRepo = new NetworkRepository();
    const gatewayRepo = new GatewayRepository();
    // const network = findOrThrowNotFound(
    //     [await networkRepo.getNetworkByCode(networkCode)],
    //     () => true,
    //     `Network with code '${networkCode}' not found`
    // )
    const network = await networkRepo.getNetworkByCode(networkCode);
    await gatewayRepo.createGateway(gateway.macAddress.toUpperCase(), gateway.name, gateway.description, network);
}

export async function getGatewayByMacAddress(networkCode: string, macAddress: string): Promise<GatewayDTO> {
    networkCode = networkCode.toUpperCase();
    macAddress = macAddress.toUpperCase();
    const gatewayRepo = new GatewayRepository();
    const networkRepo = new NetworkRepository();
    // const network = findOrThrowNotFound(
    //     [await networkRepo.getNetworkByCode(networkCode)],
    //     () => true,
    //     `Network with code '${networkCode}' not found`
    // )
    const network = await networkRepo.getNetworkByCode(networkCode);
    const gateway = findOrThrowNotFound(
        [await gatewayRepo.getGatewayByMacAddress(network, macAddress)],
        () => true,
        `Gateway with macAddress '${macAddress}' not found`
    )
    return mapGatewayDAOToDTO(gateway);
}

export async function updateGateway(
    networkCode: string,
    gatewayMacAddress: string,
    updatedGateway: GatewayDTO
): Promise<void> {
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();
    updatedGateway.macAddress = updatedGateway.macAddress.toUpperCase();
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.updateGateway(networkCode, gatewayMacAddress, updatedGateway);
}

export async function deleteGateway(networkCode: string, gatewayMacAddress: string): Promise<void> {
    networkCode = networkCode.toUpperCase();
    gatewayMacAddress = gatewayMacAddress.toUpperCase();
    const gatewayRepo = new GatewayRepository();
    await gatewayRepo.deleteGateway(networkCode, gatewayMacAddress);
}