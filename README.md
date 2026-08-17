# Boquetron Blog

> Blog personal de ingeniería electrónica — diseño, prototipado y testeo de dispositivos nuevos.  
> 🌐 [boquetron.com](https://boquetron.com)

Boquetron es un repositorio personal de experiencia en el campo de la electrónica: desde el diseño esquemático y de PCB hasta el prototipado físico y el testeo funcional de dispositivos nuevos. Cada entrada documenta proyectos reales con sus decisiones de diseño, problemas encontrados y soluciones adoptadas.

## Temas principales

- **Diseño de PCB** — esquemáticos, layout, selección de componentes
- **Prototipado** — fabricación, soldadura, primeras pruebas
- **Testeo y validación** — instrumentación, debugging hardware, medidas
- **Embedded / Firmware** — microcontroladores, comunicaciones, periféricos

---

## Estructura del proyecto

```
boquetron-blog/
├── _config.yml        # Configuración principal del sitio
├── _posts/            # Entradas del blog (formato: YYYY-MM-DD-titulo.md)
├── _includes/         # Fragmentos HTML reutilizables
├── _layouts/          # Plantillas de página
├── assets/
│   ├── img/           # Imágenes del sitio y posts
│   ├── css/           # Hojas de estilo personalizadas
│   └── js/            # Scripts personalizados
├── aboutme.md         # Página "Sobre mí"
├── tags.html          # Página de índice de etiquetas
└── index.html         # Página principal (listado de posts)
```

---

## Lanzar en local

### Requisitos previos

macOS incluye Ruby 2.6 del sistema, que **no es compatible** con las dependencias de este proyecto. Es necesario instalar una versión moderna (≥ 3.0) usando **rbenv**.

#### 1. Instalar rbenv

```bash
brew install rbenv ruby-build
```

Añade rbenv a tu shell (solo la primera vez):

```bash
echo '\n# rbenv\nexport PATH="$HOME/.rbenv/bin:$PATH"\neval "$(rbenv init - zsh)"' >> ~/.zshrc
source ~/.zshrc
```

#### 2. Instalar Ruby 3.3.6

```bash
rbenv install 3.3.6
```

> La compilación tarda unos minutos.

#### 3. Fijar la versión en el proyecto

```bash
rbenv local 3.3.6   # crea el fichero .ruby-version
ruby -v             # debe mostrar ruby 3.3.6
```

#### 4. Instalar Bundler y dependencias

```bash
gem install bundler
bundle install
```

### Servidor de desarrollo

Abre un **terminal nuevo** (para que rbenv esté activo) y ejecuta:

```bash
bundle exec jekyll serve
```

El sitio estará disponible en `http://localhost:4000`.

Para incluir borradores (`_drafts/`):

```bash
bundle exec jekyll serve --drafts
```

Para forzar la regeneración completa del sitio:

```bash
bundle exec jekyll serve --force_polling
```

---

## Crear un nuevo post

Los posts van en la carpeta `_posts/` con el formato de nombre:

```
YYYY-MM-DD-titulo-del-post.md
```

Cada post debe incluir el bloque YAML al principio:

```yaml
---
layout: post
title: "Título del post"
subtitle: "Breve descripción"
tags: [pcb, prototipado, stm32]
cover-img: /assets/img/nombre-imagen.jpg
thumbnail-img: /assets/img/nombre-imagen-thumb.jpg
comments: true
---
```

Las etiquetas (`tags`) más usadas en este blog son:

| Etiqueta | Descripción |
|---|---|
| `pcb` | Diseño de circuito impreso |
| `prototipado` | Fabricación y ensamblado físico |
| `testeo` | Medidas y validación funcional |
| `embedded` | Firmware y microcontroladores |
| `hardware` | Electrónica general |

---

## Despliegue

El sitio se despliega automáticamente en [boquetron.com](https://boquetron.com) al hacer push a la rama `main` a través de GitHub Pages.

---

## Tecnología base

Este blog utiliza [Beautiful Jekyll](https://beautifuljekyll.com) como tema, creado por [Dean Attali](https://deanattali.com), sobre el que se han aplicado personalizaciones visuales y de contenido para adaptarlo al propósito de Boquetron.

