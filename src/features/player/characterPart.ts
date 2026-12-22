import type { BufferGeometry } from 'three'
import { buildVoxelGeometry } from '../village/voxel/buildGeometry.ts'
import type { Vec3 } from '../village/voxel/quads.ts'
import { VoxelGrid } from '../village/voxel/VoxelGrid.ts'

/** Tamanho do bloco de todos os personagens, para o visitante e os moradores terem a mesma escala. */
export const CHARACTER_VOXEL = 0.09

export interface CharacterPart {
  geometry: BufferGeometry
  position: Vec3
}

/**
 * Monta uma parte e guarda onde ela fica no corpo. `origin` é o canto da grade em blocos,
 * com o personagem centrado em x = 0, os pés em y = 0 e a frente voltada para -z.
 * A parte gira em torno de `pivot`, também em blocos. Sem ele, gira pelo centro da base.
 */
export function characterPart(origin: Vec3, size: Vec3, draw: (grid: VoxelGrid) => void, pivot?: Vec3): CharacterPart {
  const grid = new VoxelGrid(...size)
  draw(grid)
  const geometry = buildVoxelGeometry(grid, { voxelSize: CHARACTER_VOXEL, floating: true })
  const base: Vec3 = [origin[0] + size[0] / 2, origin[1], origin[2] + size[2] / 2]
  const center = pivot ?? base
  if (pivot)
    geometry.translate(
      (base[0] - pivot[0]) * CHARACTER_VOXEL,
      (base[1] - pivot[1]) * CHARACTER_VOXEL,
      (base[2] - pivot[2]) * CHARACTER_VOXEL,
    )
  return {
    geometry,
    position: [center[0] * CHARACTER_VOXEL, center[1] * CHARACTER_VOXEL, center[2] * CHARACTER_VOXEL],
  }
}
