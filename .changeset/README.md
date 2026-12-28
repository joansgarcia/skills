# Changesets

Esta carpeta la gestiona [`@changesets/cli`](https://changesets.dev), que calcula la versión y el changelog de la colección.

## Cuándo añadir un changeset

Cualquier PR que toque `skills/**` debe incluir un changeset (`pnpm changeset`). Los cambios en `resources/`, `rules/`, el README o la CI no lo necesitan.

## Qué bump elegir

La colección se versiona como un todo (ver [GLOSSARY.md](../GLOSSARY.md)).

- **major**: se elimina o renombra una skill, o cambia su trigger de forma que deja de activarse donde antes lo hacía.
- **minor**: se añade una skill nueva o se añaden capacidades a una existente.
- **patch**: se corrigen o pulen instrucciones, redacción o ejemplos sin cambiar cuándo ni para qué se usa la skill.

## Cómo se publica

Al llegar changesets a `main`, el workflow `Release` abre o actualiza la PR `chore(release): version packages`. Al fusionarla, crea el tag `vX.Y.Z` y su GitHub Release. No se publica nada en npm.
