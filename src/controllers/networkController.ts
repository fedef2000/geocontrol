import { Network as NetworkDTO } from "@dto/Network";
import { NetworkRepository } from "@repositories/NetworkRepository";
import { mapNetworkDAOToDTO } from "@services/mapperService";
import {deleteGateway} from "@controllers/gatewayController";
import {findOrThrowNotFound} from "@utils";

export async function getAllNetworks(): Promise<NetworkDTO[]> {
    const networkRepo = new NetworkRepository();
    const networks = await networkRepo.getAllNetworks();
    return networks.map(mapNetworkDAOToDTO);
}

export async function getNetworkByCode(code:string): Promise<NetworkDTO> {
    const networkRepo = new NetworkRepository();
    findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(code)],
        () => true,
        `Network with code '${code}' not found`
    )
    const network = await networkRepo.getNetworkByCode(code);
    return mapNetworkDAOToDTO(network);
}

export async function createNetwork(networkDTO: NetworkDTO): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.createNetwork(networkDTO.code, networkDTO.name, networkDTO.description);
}

export async function updateNetwork(code: string, networkDto: NetworkDTO): Promise<void> {
    const networkRepo = new NetworkRepository();
    await networkRepo.updateNetwork(code, networkDto);
}

export async function deleteNetwork(code: string): Promise<void> {
    const networkRepo = new NetworkRepository();
    const network = findOrThrowNotFound(
        [await networkRepo.getNetworkByCode(code)],
        () => true,
        `Network with code '${code}' not found`
    );

    for (const gateway of network.gateways) {
        await deleteGateway(code, gateway.macAddress);
    }

    await networkRepo.deleteNetwork(code);
}
