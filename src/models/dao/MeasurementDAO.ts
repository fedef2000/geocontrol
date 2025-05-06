import { Entity, PrimaryColumn, Column } from "typeorm";
import { Measurement } from "../dto/Measurement";
import { Stats } from "../dto/Stats";

//base on measurementDTO

@Entity("measurement")
export class MeasurementDAO {
  @PrimaryColumn({ nullable: false })
  sensorMacAddress: string;

  @Column({ nullable: false })
  createdAt: Date;

  @Column({ nullable: false })
  value: number;

  @Column({ nullable: false })
  isOutlier: boolean;

  @Column({ nullable: false })
  stats: Stats;

  @Column({ nullable: false })
  measurements: Array<Measurement>;

}
