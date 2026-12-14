import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedProductCategories1795000000002 implements MigrationInterface {
  name = 'SeedProductCategories1795000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "categoria" ("nombre", "detalle_string")
      VALUES
        ('Tecnología', 'Computadoras, celulares y dispositivos electrónicos'),
        ('Ropa', 'Prendas de vestir para diferentes edades y estilos'),
        ('Hogar', 'Muebles, decoración y artículos para el hogar'),
        ('Deportes', 'Equipamiento, ropa y accesorios deportivos'),
        ('Juguetes', 'Juegos, juguetes y artículos recreativos'),
        ('Libros', 'Libros, revistas y material educativo'),
        ('Accesorios', 'Accesorios y artículos de uso personal')
      ON CONFLICT DO NOTHING
    `);
    await queryRunner.query(`
      DELETE FROM "categoria"
      WHERE "nombre" = 'Comida'
        AND NOT EXISTS (
          SELECT 1 FROM "producto" WHERE "producto"."categoriaId" = "categoria"."id"
        )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "categoria"
      WHERE "nombre" IN (
        'Tecnología', 'Ropa', 'Hogar', 'Deportes', 'Juguetes', 'Libros', 'Accesorios'
      )
        AND NOT EXISTS (
          SELECT 1 FROM "producto" WHERE "producto"."categoriaId" = "categoria"."id"
        )
    `);
  }
}
