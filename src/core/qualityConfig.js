// src/core/qualityConfig.js —— 正常 (1×) 与 精美 (~3×) 双档画质参数表。
// 精美档全部算力聚焦于核心元素：风沙、泥石流、树、房子、雨、河、水、软阴影与微法线地形。
// 树只换建模精细度（treeDetail），数量与位置两档完全一样。
export const QUALITY_PRESETS = {
  normal: {
    id: 'normal',
    dprCap: 1.5,
    shadowMapSize: 1024,
    shadowSoft: false,
    shaderDetail: 0,
    heightFog: false,
    waterTexSize: 256,
    waterWaveDetail: 0,
    rainMax: 1200,
    splashMax: 100,
    dustMax: 320,
    cloudCount: 64,
    debrisSegments: 140,
    bouldersPerPath: 4,
    treeDetail: 0,
    houseDetail: 0,
    windParticlesPerTick: 240,
  },
  ultra: {
    id: 'ultra',
    dprCap: 2.0,
    shadowMapSize: 2048,
    shadowSoft: true,
    shaderDetail: 1,
    heightFog: true,
    waterTexSize: 512,
    waterWaveDetail: 1,
    rainMax: 3200,
    splashMax: 380,
    dustMax: 1200,
    cloudCount: 200,
    debrisSegments: 280,
    bouldersPerPath: 12,
    treeDetail: 1,
    houseDetail: 1,
    windParticlesPerTick: 680,
  },
};

export function getQualitySpec(id) {
  return QUALITY_PRESETS[id === 'ultra' ? 'ultra' : 'normal'];
}
