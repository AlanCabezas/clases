import {
  Column,
  Entity,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Categoria } from '../../categoria/entities/categoria.entity';
import { Pedido } from '../../pedido/entities/pedido.entity';

const decimalNumberTransformer = {
  to: (value: number) => value,
  from: (value: string | number) => Number(value),
};

@Entity()
export class Producto {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 250 })
  nombre!: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: decimalNumberTransformer,
  })
  precio!: number;

  @Column({ type: 'integer', default: 0 })
  stock!: number;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imagen!: string | null;

  @Column({ type: 'text', nullable: true })
  descripcion!: string | null;

  @Column({ type: 'boolean', default: true })
  estado!: boolean;

  @ManyToOne(() => Categoria, (categoria) => categoria.productos, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  categoria!: Relation<Categoria>;

  @RelationId((producto: Producto) => producto.categoria)
  categoriaId!: number;

  @ManyToMany(() => Pedido, (pedido) => pedido.productos)
  pedidos!: Relation<Pedido[]>;
}
