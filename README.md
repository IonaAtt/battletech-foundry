# BattleTech (no oficial) para Foundry VTT

Sistema de juego **no oficial** y gratuito de BattleTech Classic para Foundry VTT v14.

> MechWarrior, BattleMech, 'Mech y AeroTech son marcas registradas de The Topps Company, Inc.
> Catalyst Game Labs es marca de InMediaRes Productions, LLC. MechWarrior es copyright de Microsoft.
> Este proyecto no está afiliado ni respaldado por ninguna de ellas.

## Estado (v0.1.0)

- Actor **mech** con blindaje, blindaje trasero y estructura por localización, ranuras de críticos,
  motor, radiadores, movimiento, calor y piloto.
- Objetos **arma**, **munición** y **equipo** con los datos del catálogo de MegaMek.
- **Importador de archivos `.mtf`** de MegaMek: botón "Importar .mtf" en la pestaña de Actores.
- Hoja funcional (la hoja visual tipo MekBay es el siguiente paso).

## Cómo instalarlo a mano

1. Descomprime `battletech-unofficial-0.1.0.zip` dentro de la carpeta `Data/systems/` de Foundry
   (debe quedar `Data/systems/battletech-unofficial/system.json`).
2. Reinicia Foundry y crea un mundo con el sistema "BattleTech (no oficial / unofficial)".
3. En la pestaña de Actores pulsa **Importar .mtf** y elige uno o varios archivos `.mtf`.

Los archivos `.mtf` están en [MegaMek/mm-data](https://github.com/MegaMek/mm-data), en `data/mekfiles/meks/`.

## Instalar desde The Forge o Foundry

Usa esta URL de manifiesto: `https://github.com/IonaAtt/battletech-foundry/releases/latest/download/system.json`

## Publicar una versión nueva

Cambia `version` en `system.json` y súbelo a `main`. La acción de GitHub crea la versión con el zip.

## Desarrollo

- `node tests/parse-corpus.mjs <carpeta con .mtf>`: comprueba el lector con todos los 'Mechs.
- `node tests/build-corpus.mjs <carpeta con .mtf>`: comprueba los datos que se crean en Foundry.
- `python3 -I tools/build-equipment.py <mekbay>/public/online-assets/static/equipment.json data/equipment.json`:
  regenera el catálogo de equipo.

## Licencias

- Código: GPL-3.0-or-later (ver `LICENSE`). Partes de la lógica del importador siguen el código de
  [MekBay](https://github.com/MegaMek/mekbay) (GPL-3.0-or-later, The MegaMek Team).
- `data/equipment.json` y los datos de los 'Mechs proceden de MegaMek Data
  ([mm-data](https://github.com/MegaMek/mm-data)), licencia
  [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Uso no comercial y con atribución.
