import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Cliente } from '../../cliente/entities/cliente.entity';
import { Producto } from '../../producto/entities/producto.entity';

const decimalNumberTransformer = {
  to: (value: number) => value,
  from: (value: string | number) => Number(value),
};

@Entity()
export class Pedido {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  fecha!: Date;

  @Column({ type: 'varchar', length: 30, default: 'pendiente' })
  estado!: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: decimalNumberTransformer,
  })
  total!: number;

  @ManyToOne(() => Cliente, (cliente) => cliente.pedidos, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  cliente!: Relation<Cliente>;

  @RelationId((pedido: Pedido) => pedido.cliente)
  clienteId!: number;

  @ManyToMany(() => Producto, (producto) => producto.pedidos)
  @JoinTable({
    name: 'pedido_productos',
    joinColumn: { name: 'pedidoId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'productoId', referencedColumnName: 'id' },
  })
  productos!: Relation<Producto[]>;

  @RelationId((pedido: Pedido) => pedido.productos)
  productoIds!: number[];

  @Column({ type: 'jsonb', default: [] })
  detalles!: {
    id: number;
    nombre: string;
    cantidad: number;
    precio: number;
  }[];
}
