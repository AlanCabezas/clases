# Clase 13

## Diapositiva 1
CLASE 13
Proyecto parte 7 - Módulos ReactiveFormsModule y HttpClientModule

## Diapositiva 2
Proyecto
En app.routes.ts, agregamos la siguiente línea de código
Está creada la ruta admin, y esta cargando un módulo AdminModule

## Diapositiva 3
Proyecto
El módulo cargado esta en admin y es admin.module.ts y a la vez este habilita a AdminRoutingModule donde están las rutas de configuración del proyecto

## Diapositiva 4
Proyecto
Abrimos el archivo admin-routing.module.ts y configuramos una nueva ruta

## Diapositiva 5
Proyecto
Creamos la ruta categoría
¿Por qué aparece al final?

## Diapositiva 6
Proyecto
En app.component.html, eliminamos todo el codigo excepto la ultima línea <router-outlet/> que es la que se encarga de cargar los componentes hijos (children)

## Diapositiva 7
Proyecto
Creamos el componente layout, dentro de admin
Y a este componente layout vamos a habilitar en las rutas de administración para que pueda cargar todos los componentes hijos (children)
Cambiamos el archivo layout.component.html por:

## Diapositiva 8
Proyecto
Habilitamos en admin-routing.module.ts como una ruta vacía
Si llamo a perfil debería estar dentro del  template ADMIN, pero no es así por el momento

## Diapositiva 9
Proyecto
Configuramos como children a perfil y categoría
Y en layout.componente.html  agregamos la instrucción <router-outlet/>

## Diapositiva 10
Proyecto
Si queremos navegar por las diferentes rutas agregamos el siguiente código en layout.component.html

## Diapositiva 11
Proyecto
Ahora configuramos la ruta para layout en app.routes.ts
Auth esta llamando a AuthModule, en auth-routing.modules.ts, habilitamos las rutas para login y registro

## Diapositiva 12
Proyecto
En el caso de que el path de auth este vacío, debe redireccionar a login

## Diapositiva 13
Proyecto
Si están tratando de acceder a una ruta que no existe en login, podemos configurar para que siempre vaya a login

## Diapositiva 14
Proyecto
Realizamos el proceso de autenticación, en login.component.html agregamos las siguientes instrucciones
Vamos a diseñar formularios reactivos (igual lo encontramos en la documentación)

## Diapositiva 15
Proyecto
En auth.module.ts activamos en la sección de imports ReactiveFormsModule

## Diapositiva 16
Proyecto
Como lo utilizamos, dentro de login.component.ts agregamos

## Diapositiva 17
Proyecto
Habilitamos el formulario en login.component.html
Cuando uso formControlName =“xxxx”, debo tener cuidado que los nombres sean idénticos a los escritos en login.component.ts
Para visualizar usamos {{loginForm.Value}}, pero me aparece como objeto, debemos convertirle a un string JSON

## Diapositiva 18
Proyecto
Agregamos:
Como es un formulario reactivo, podemos cambiar los valores de email y password y se observan estos cambios

## Diapositiva 19
Proyecto
Ese JSON es el que se debe enviar a NestJS para que valide la información y se puede autenticar
El botón ingresar debería estar desactivado si el email no tiene formato de correo o si el password esta vacío, para esto en login.component.ts creamos la función  funIngresar()

## Diapositiva 20
Proyecto
Programamos el botón ingresar en login.component.html
Ahora validamos cuando se activa el botón ingresar, para esto quitamos los valores por defecto que ingresamos

## Diapositiva 21
Proyecto
En login.component.ts

## Diapositiva 22
Proyecto
En login.component.ts, email y password lo validamos como obligatorio

## Diapositiva 23
Proyecto
Agregamos en login.component.html la instrucción para validar
Si se cumple todo el objeto es true

## Diapositiva 24
Proyecto
Ahora deshabilitamos el botón Ingresar

## Diapositiva 25
Proyecto
Ahora debemos hacer peticiones con el modulo HttpClientModule. En auth.module.ts importamos HttpClientModule

## Diapositiva 26
Proyecto
En login.component.ts creamos una inyección de dependencia

## Diapositiva 27
Proyecto
En app.config.ts habilitamos el proveedor

## Diapositiva 28
Proyecto
Al presionar ingresar me debe solicitar datos

## Diapositiva 29
Proyecto
Lo que nos debe mostrar por consola es el resultado de haber ingresado a jsonplacehoder.typicode.com

## Diapositiva 30
Proyecto
Probamos y observamos los valores por consola

## Diapositiva 31
Proyecto
Si queremos todos los datos eliminamos el 1 de http://jsonplaceholder.typicode.com/todos/1

## Diapositiva 32
Proyecto
Nos aparece

## Diapositiva 33
Proyecto
Esta funcionando

## Diapositiva 34
Proyecto
Por temas de arquitectura del proyecto debemos organizarlo mejor, para esto creamos un servicio dentro de la carpeta services de auth que contendrá todos los servicios de autenticación
Llevamos la inyección de login.component.ts al servicio auth.service.ts (quitamos de aquí)

## Diapositiva 35
Proyecto
La petición get, la vamos hacer en el servicio

## Diapositiva 36
Proyecto
En login.component.ts inyectamos AuthService

## Diapositiva 37
Proyecto
Si probamos en el navegador nos dará un error ya que falta un paso mas

## Diapositiva 38
Proyecto
En el auth.module.ts tenemos que indicar que el proveedor será AuthService

## Diapositiva 39
Proyecto
Ahora si funciona

## Diapositiva 40
Proyecto
Hasta el momento hemos probado con una urlBase de pruebas y hemos visto que funciona. Ahora debemos conectarnos con NestJS.
En auth.service.ts, realizamos los siguientes cambios

## Diapositiva 41
Proyecto
Probamos y no da un error, debido a que no hemos inicializado el BackEnd

## Diapositiva 42
Proyecto
Inicializamos el servidor de Backend

## Diapositiva 43
Proyecto
Nos marca un problema de CORS (que ya pueden solucionarlo)

## Diapositiva 44
Proyecto
En BACK_NEST_ANGULAR, en main.ts, agregamos la línea del CORS

## Diapositiva 45
Proyecto
Solución errores, validar

## Diapositiva 46
Proyecto
Para hace las pruebas ingresamos con formato correo y un password entre 6 y 25 caracteres como lo configuramos en el Backend, se genera el token
Hemos conectado Angular con NestJS

## Diapositiva 47
Proyecto
Generamos environments con el siguiente comando

## Diapositiva 48
Proyecto
Se crean dos archivos, uno para desarrollo y otro para producción
Trabajamos sobre environment.development.ts
Y lo llamamos en el servicio de Auth en auth.service.ts

## Diapositiva 49
Proyecto
Debe seguir funcionando

