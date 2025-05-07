import { Entity, PrimaryColumn, Column, ManyToOne } from "typeorm";
import { Measurement } from "../dto/Measurement";
import { Stats } from "../dto/Stats";

//base on measurementDTO

@Entity("measurement")
export class MeasurementDAO {
  @PrimaryColumn({ nullable: false })
  // @ManyToOne(() => String)
  sensorMacAddress: String;

  @PrimaryColumn({ nullable: false })
  createdAt: Date;

  @Column({ nullable: false })
  value: number;
}
