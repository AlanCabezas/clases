import { MigrationInterface, QueryRunner } from "typeorm";

export class Tablas1793022551290 implements MigrationInterface {
    name = 'Tablas1793022551290'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user" ("id" SERIAL NOT NULL, "age" integer NOT NULL, "name" character varying, "email" character varying, "password" character varying, CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "categoria" ("id" SERIAL NOT NULL, "nombre" character varying NOT NULL, "detalle_string" character varying NOT NULL, CONSTRAINT "PK_d5f82c2d34491351e8de45e4a36" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "categoria"`);
        await queryRunner.query(`DROP TABLE "user"`);
    }

}
