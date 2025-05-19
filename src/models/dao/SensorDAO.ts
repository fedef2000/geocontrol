import {Entity, PrimaryColumn, Column, ManyToOne} from "typeorm";
import { GatewayDAO } from "./GatewayDAO";

@Entity("sensors")
export class SensorDAO {
    @PrimaryColumn({ nullable: false })
    macAddress: string;

    @Column({ nullable: true })
    name: string;

    @Column({ nullable: true })
    description: string;

    @Column({ nullable: true })
    variable: string;

    @Column({ nullable: true })
    unit: string;

    @ManyToOne(() => GatewayDAO, (gateway) => gateway.sensors, { nullable: true, onUpdate: "CASCADE"  })
    gateway: GatewayDAO;

}