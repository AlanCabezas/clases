<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Aplicación web

El backend NestJS utiliza PostgreSQL y expone la API en `http://localhost:3000`.
La aplicación Angular está en `frontend/` y se conecta a ese API; no se conecta
directamente a PostgreSQL.

1. Copia la plantilla y edita `.env.development` con los datos de tu PostgreSQL.
   No compartas ni subas ese archivo:

   ```powershell
   Copy-Item env.development.example .env.development -Force
   notepad .env.development
   ```

   Genera un valor para `SECRET_JWT` con:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Pega el resultado en `.env.development`. La base de datos configurada debe
   existir en PostgreSQL antes de aplicar las migraciones.

2. Aplica las migraciones a la base de datos:

   ```bash
   npm run migration:run
   ```

3. Inicia el backend en modo desarrollo:

   ```bash
   npm install
   npm run start:dev
   ```

4. En otra terminal, inicia Angular:

   ```bash
   cd frontend
   npm install
   npm start
   ```

   Abre `http://localhost:4200/auth/login`. Si el puerto 4200 ya está ocupado,
   inicia Angular con `npm start -- --port 4300` y abre
   `http://localhost:4300/auth/login`. En desarrollo, Angular envía las
   peticiones al API en `http://localhost:3000`; NestJS permite ambos puertos
   locales mediante CORS.

### Inicio de sesión, registro y contraseñas

- En `/auth/login`, **Recuérdame** conserva la sesión durante 30 días en este
  dispositivo. Sin marcarlo, la sesión queda en `sessionStorage` y el token
  vence en una hora. La contraseña nunca se guarda en el navegador; si se
  recuerda la cuenta, solo se conserva el correo.
- El formulario de `/auth/register` crea una cuenta mediante
  `POST /auth/register`.
- **¿Olvidaste tu contraseña?** abre `/auth/forgot-password`. Para que el enlace
  de restablecimiento llegue al usuario, configura `SMTP_HOST`, `SMTP_PORT`,
  `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` y `FRONTEND_URL` en
  `.env.development` (o en `.env.production`). Usa las variables SMTP de
  `env.development.example` como guía; no subas credenciales al repositorio.
- El enlace aleatorio de un solo uso vence en 30 minutos. La base de datos solo
  guarda el hash del token; aplica la migración
  `1795000000003-add-password-reset-fields` con `npm run migration:run`.
- Con sesión iniciada, el icono de llave de la barra superior abre
  `/auth/change-password`; la API verifica la contraseña actual antes de
  actualizarla.

#### Guía breve para defender la implementación

1. **Interfaz:** `frontend/src/app/auth/components/login/` contiene el login.
   `login.ts` valida el formulario y pasa la preferencia de persistencia a
   `AuthService`; `login.html` muestra Recuérdame y los enlaces de recuperación
   y registro.
2. **Persistencia de sesión:** `frontend/src/app/auth.service.ts` guarda el
   token y datos públicos de usuario en `localStorage` o `sessionStorage`. No
   persiste contraseñas. `auth.interceptor.ts` adjunta el token a las peticiones
   y `auth.guard.ts` protege rutas.
3. **Registro:** `frontend/src/app/auth/components/register/` presenta el
   formulario; el backend valida con `RegisterAuthDto` y crea el usuario en
   `src/modules/auth/auth.service.ts`, guardando la contraseña con bcrypt.
4. **Recuperación y cambio:** las vistas están en
   `frontend/src/app/auth/components/password-management/`; sus rutas se
   registran en `auth-routing-module.ts`. El backend expone
   `POST /auth/forgot-password`, `POST /auth/reset-password` y
   `POST /auth/change-password` desde `src/modules/auth/auth.controller.ts`.
5. **Seguridad y correo:** `src/modules/auth/auth.service.ts` genera un token
   aleatorio, guarda únicamente su hash y establece una expiración. El envío
   SMTP está en `src/modules/auth/auth-email.service.ts`; su configuración se
   lee en `src/config/config.service.ts`.
6. **Base de datos:** `src/modules/users/entities/user.entity.ts` mapea los
   campos temporales del token. La migración
   `src/database/migration/1795000000003-add-password-reset-fields.ts` añade
   esas columnas a PostgreSQL.

El registro solicita nombre, correo, edad y contraseña. Las contraseñas se
almacenan con hash y las operaciones de usuarios y categorías requieren iniciar
sesión.

### Módulos del API

Además de autenticación, usuarios y categorías, el backend expone CRUD protegido
mediante JWT para personas, productos, clientes, pedidos y roles. La
migración `1795000000000-create-business-modules` crea las tablas y relaciones:

- Una persona puede estar asociada a un usuario.
- Un usuario puede tener un rol; al eliminar el rol, el usuario queda sin rol.
- Cada producto pertenece a una categoría, que no se puede eliminar mientras
  tenga productos.
- Un pedido pertenece a un cliente y contiene productos; su total se calcula
  sumando el precio de cada producto incluido.
- Un cliente con pedidos no se puede eliminar.
- La migración de roles iniciales crea `Administrador` y `Usuario`; se puede
  asignar uno desde el perfil.

Los endpoints y sus esquemas aparecen en Swagger (`http://localhost:3000/api`).
Usa **Authorize** con el token obtenido en `/auth/login` para probar las rutas
protegidas. El formulario de productos del frontend aún usa datos locales de
demostración; estos endpoints están disponibles en el backend.

### Cómo se refleja la Clase 13

- Login y registro usan `ReactiveFormsModule` con validaciones antes de enviar.
- En Angular 20, `provideHttpClient()` en `frontend/src/app/app.config.ts`
  habilita las peticiones HTTP para toda la aplicación; no hace falta importar
  `HttpClientModule` por separado en `AuthModule`.
- `AuthService` centraliza las peticiones a NestJS (`POST /auth/login` y
  `POST /auth/register`) y se comparte mediante `providedIn: 'root'`.
- JSONPlaceholder es solo una prueba intermedia de las diapositivas. El flujo
  final de este proyecto se conecta directamente a NestJS.
- La vista del login muestra el estado válido del formulario, pero oculta la
  contraseña en la previsualización. El token de autenticación tampoco se
  imprime en consola.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
