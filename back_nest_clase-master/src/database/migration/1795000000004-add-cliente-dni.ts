import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddClienteDni1795000000004 implements MigrationInterface {
  name = 'AddClienteDni1795000000004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "cliente" ADD "dni" character varying(30)`,
    );
    await queryRunner.query(
      `ALTER TABLE "cliente" ADD CONSTRAINT "UQ_cliente_dni" UNIQUE ("dni")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "cliente" DROP CONSTRAINT "UQ_cliente_dni"`,
    );
    await queryRunner.query(`ALTER TABLE "cliente" DROP COLUMN "dni"`);
  }
}
