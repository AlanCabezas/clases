import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPedidoDetalles1795000000005 implements MigrationInterface {
  name = 'AddPedidoDetalles1795000000005';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "pedido" ADD "detalles" jsonb NOT NULL DEFAULT '[]'::jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "pedido" DROP COLUMN "detalles"`);
  }
}
