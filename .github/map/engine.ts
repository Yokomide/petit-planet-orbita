export {planetTerrain,baseTerrain} from './pm/src/core/model/planet/template'
export {mapChunkAt,chunkName} from './pm/src/core/grid/map-chunks'
export {line4,expandLine,rectCells,ellipseCells,lineCells} from './pm/src/core/grid/shapes'
export {getFootprint,terrainCellsUnder} from './pm/src/core/grid/footprint'
export {rectsOverlap,rectContains} from './pm/src/core/grid/rect'
export {PALETTE,ELEVATION_MAX} from './pm/src/core/game/profile'
import hexia from './pm/src/config/maps/hexia.json'
import tafa from './pm/src/config/maps/tafa.json'
export const maps={hexia,tafa}

