import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBusinessModules1795000000000 implements MigrationInterface {
  name = 'CreateBusinessModules1795000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "persona" (
        "id" SERIAL NOT NULL,
        "nombre" character varying(100) NOT NULL,
        "apellido" character varying(100) NOT NULL,
        "telefono" character varying(30),
        "direccion" character varying(255),
        "userId" integer,
        CONSTRAINT "UQ_persona_userId" UNIQUE ("userId"),
        CONSTRAINT "PK_persona_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_persona_userId" FOREIGN KEY ("userId")
          REFERENCES "user"("id") ON DELETE SET NULL
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "role" (
        "id" SERIAL NOT NULL,
        "nombre" character varying(50) NOT NULL,
        CONSTRAINT "UQ_role_nombre" UNIQUE ("nombre"),
        CONSTRAINT "PK_role_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "user" ADD "roleId" integer
    `);
    await queryRunner.query(`
      ALTER TABLE "user" ADD CONSTRAINT "FK_user_roleId" FOREIGN KEY ("roleId")
        REFERENCES "role"("id") ON DELETE SET NULL
    `);
    await queryRunner.query(`
      CREATE TABLE "cliente" (
        "id" SERIAL NOT NULL,
        "nombre" character varying(100) NOT NULL,
        "email" character varying(255),
        "telefono" character varying(30),
        "direccion" character varying(255),
        CONSTRAINT "UQ_cliente_email" UNIQUE ("email"),
        CONSTRAINT "PK_cliente_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "producto" (
        "id" SERIAL NOT NULL,
        "nombre" character varying(250) NOT NULL,
        "precio" numeric(10,2) NOT NULL,
        "stock" integer NOT NULL DEFAULT 0,
        "imagen" character varying(500),
        "descripcion" text,
        "estado" boolean NOT NULL DEFAULT true,
        "categoriaId" integer NOT NULL,
        CONSTRAINT "PK_producto_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_producto_categoriaId" FOREIGN KEY ("categoriaId")
          REFERENCES "categoria"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "pedido" (
        "id" SERIAL NOT NULL,
        "fecha" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "estado" character varying(30) NOT NULL DEFAULT 'pendiente',
        "total" numeric(10,2) NOT NULL DEFAULT 0,
        "clienteId" integer NOT NULL,
        CONSTRAINT "PK_pedido_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_pedido_clienteId" FOREIGN KEY ("clienteId")
          REFERENCES "cliente"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "pedido_productos" (
        "pedidoId" integer NOT NULL,
        "productoId" integer NOT NULL,
        CONSTRAINT "PK_pedido_productos" PRIMARY KEY ("pedidoId", "productoId"),
        CONSTRAINT "FK_pedido_productos_pedidoId" FOREIGN KEY ("pedidoId")
          REFERENCES "pedido"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_pedido_productos_productoId" FOREIGN KEY ("productoId")
          REFERENCES "producto"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "pedido_productos"`);
    await queryRunner.query(`DROP TABLE "pedido"`);
    await queryRunner.query(`DROP TABLE "producto"`);
    await queryRunner.query(`DROP TABLE "cliente"`);
    await queryRunner.query(
      `ALTER TABLE "user" DROP CONSTRAINT "FK_user_roleId"`,
    );
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "roleId"`);
    await queryRunner.query(`DROP TABLE "role"`);
    await queryRunner.query(`DROP TABLE "persona"`);
  }
}
