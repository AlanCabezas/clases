import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { In } from 'typeorm';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Producto } from '../producto/entities/producto.entity';
import { PedidoService } from './pedido.service';
import { Pedido } from './entities/pedido.entity';

describe('PedidoService', () => {
  let service: PedidoService;
  let pedidoRepository: { create: jest.Mock; save: jest.Mock };
  let clienteRepository: { findOneBy: jest.Mock };
  let productoRepository: { findBy: jest.Mock };

  beforeEach(async () => {
    pedidoRepository = {
      create: jest.fn((pedido) => pedido),
      save: jest.fn(async (pedido) => pedido),
    };
    clienteRepository = { findOneBy: jest.fn() };
    productoRepository = { findBy: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PedidoService,
        { provide: getRepositoryToken(Pedido), useValue: pedidoRepository },
        { provide: getRepositoryToken(Cliente), useValue: clienteRepository },
        { provide: getRepositoryToken(Producto), useValue: productoRepository },
      ],
    }).compile();

    service = module.get<PedidoService>(PedidoService);
  });

  it('creates an order and calculates its total from persisted product prices', async () => {
    const cliente = { id: 3, nombre: 'María' };
    const productos = [
      { id: 1, precio: 12.5 },
      { id: 2, precio: 7.25 },
    ];
    clienteRepository.findOneBy.mockResolvedValue(cliente);
    productoRepository.findBy.mockResolvedValue(productos);

    await expect(
      service.create({
        clienteId: 3,
        productoIds: [1, 2],
        estado: 'pendiente',
      }),
    ).resolves.toMatchObject({
      cliente,
      productos,
      estado: 'pendiente',
      total: 19.75,
    });
    expect(productoRepository.findBy).toHaveBeenCalledWith({ id: In([1, 2]) });
  });

  it('rejects orders that reference a missing product', async () => {
    clienteRepository.findOneBy.mockResolvedValue({ id: 3 });
    productoRepository.findBy.mockResolvedValue([]);

    await expect(
      service.create({ clienteId: 3, productoIds: [42] }),
    ).rejects.toThrow('Uno o más productos del pedido no existen.');
    expect(pedidoRepository.save).not.toHaveBeenCalled();
  });
});
