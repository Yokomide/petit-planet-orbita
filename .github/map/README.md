# Орбита · карты

Модуль terrain.js собран из исходников [PetitMaker v2.5.882](https://github.com/Stry233/PetitMaker/tree/b334d02681a93476af30f55582883b2c6470b141). Copyright 2026 PetitMaker contributors. На код и конфигурацию карт распространяется [FSL-1.1-ALv2](../../art/world/LICENSE.txt). См. [NOTICE](../../art/world/NOTICE.txt). Иконки и авторские 3D-модели PetitMaker в сборку не входят.

Из этой папки в чистом рабочем каталоге выполните команды ниже. Каталог pm в коммит не включается.

    git clone --depth 1 -b v2.5.882 https://github.com/Stry233/PetitMaker.git pm
    npx --yes esbuild@0.21.5 engine.ts --bundle --global-name=PM --outfile=../../art/world/terrain.js --banner:js="/* PetitMaker v2.5.882 | Copyright 2026 PetitMaker contributors | FSL-1.1-ALv2 | see LICENSE.txt and NOTICE.txt */"

Локальная копия three.min.js взята из npm-пакета three@0.160.1, файл build/three.min.js. [Лицензия MIT](../../art/world/three-license.txt).

