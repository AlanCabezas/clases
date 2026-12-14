import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedDefaultRoles1795000000001 implements MigrationInterface {
  name = 'SeedDefaultRoles1795000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "role" ("nombre")
      VALUES ('Administrador'), ('Usuario')
      ON CONFLICT ("nombre") DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "role"
      WHERE "nombre" IN ('Administrador', 'Usuario')
        AND NOT EXISTS (
          SELECT 1 FROM "user" WHERE "user"."roleId" = "role"."id"
        )
    `);
  }
}
