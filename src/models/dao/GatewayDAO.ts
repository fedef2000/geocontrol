import { Entity, PrimaryColumn, Column, ManyToOne, OneToMany } from "typeorm";
import { SensorDAO } from "./SensorDAO";
import { NetworkDAO } from "./NetworkDAO";

@Entity("gateways")
export class GatewayDAO {
    @PrimaryColumn({ nullable: false })
    macAddress: string;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    description: string;

    @OneToMany(() => SensorDAO, (sensor) => sensor.gateway, { cascade: true })
    sensors: SensorDAO[];

    @ManyToOne(() => NetworkDAO, (network) => network.gateways, { nullable: true, onDelete:"CASCADE",onUpdate: "CASCADE" })
    network: NetworkDAO;
}