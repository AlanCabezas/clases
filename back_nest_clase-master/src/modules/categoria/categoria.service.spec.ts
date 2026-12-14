import { Test, TestingModule } from '@nestjs/testing';
import { CategoriaService } from './categoria.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Categoria } from './entities/categoria.entity';
import { Producto } from '../producto/entities/producto.entity';

describe('CategoriaService', () => {
  let service: CategoriaService;
  let categoriaRepository: {
    create: jest.Mock;
    findOneBy: jest.Mock;
    remove: jest.Mock;
    save: jest.Mock;
  };
  let productoRepository: { countBy: jest.Mock };

  beforeEach(async () => {
    categoriaRepository = {
      create: jest.fn(),
      findOneBy: jest.fn(),
      remove: jest.fn(),
      save: jest.fn(),
    };
    productoRepository = { countBy: jest.fn().mockResolvedValue(0) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        {
          provide: getRepositoryToken(Categoria),
          useValue: categoriaRepository,
        },
        { provide: getRepositoryToken(Producto), useValue: productoRepository },
        CategoriaService,
      ],
    }).compile();

    service = module.get<CategoriaService>(CategoriaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates and persists a category', async () => {
    const dto = { nombre: 'Juguetes', detalle_string: 'Lego' };
    const entity = { id: 1, ...dto };
    categoriaRepository.create.mockReturnValue(entity);
    categoriaRepository.save.mockResolvedValue(entity);

    await expect(service.create(dto)).resolves.toEqual(entity);
    expect(categoriaRepository.create).toHaveBeenCalledWith(dto);
    expect(categoriaRepository.save).toHaveBeenCalledWith(entity);
  });

  it('updates and persists an existing category', async () => {
    const category = { id: 1, nombre: 'Ropa', detalle_string: 'Ropa dama' };
    const update = { nombre: 'Ropa infantil' };
    categoriaRepository.findOneBy.mockResolvedValue(category);
    categoriaRepository.save.mockImplementation(async (value) => value);

    await expect(service.update(1, update)).resolves.toEqual({
      ...category,
      ...update,
    });
    expect(categoriaRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    expect(categoriaRepository.save).toHaveBeenCalledWith(category);
  });

  it('deletes an existing category', async () => {
    const category = { id: 1, nombre: 'Ropa', detalle_string: 'Ropa dama' };
    categoriaRepository.findOneBy.mockResolvedValue(category);
    categoriaRepository.remove.mockResolvedValue(category);

    await expect(service.remove(1)).resolves.toEqual({ id: 1, deleted: true });
    expect(categoriaRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    expect(categoriaRepository.remove).toHaveBeenCalledWith(category);
  });

  it('prevents deleting a category that still has products', async () => {
    categoriaRepository.findOneBy.mockResolvedValue({ id: 1, nombre: 'Ropa' });
    productoRepository.countBy.mockResolvedValue(1);

    await expect(service.remove(1)).rejects.toThrow(
      'No se puede eliminar una categoría que tiene productos.',
    );
    expect(categoriaRepository.remove).not.toHaveBeenCalled();
  });
});
