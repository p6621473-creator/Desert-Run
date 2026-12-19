/**
 * Road & Multi-Biome Environment Module — Stationary 3-Lane Combat Highway
 * Clearly separates LEFT (Boosts), MIDDLE (Zombies), and RIGHT (Weapon Barrels)
 * with raised 3D divider curbs, color-coded lane markings, dynamic biome visuals,
 * low-poly clouds, and ambient dust/snow/spore/ash particles.
 */
(function (global) {
  const LANE_WIDTH = 4.3;
  const LANE_COUNT = 3;
  const ROAD_WIDTH = LANE_WIDTH * LANE_COUNT; // 12.9
  const SHOULDER_WIDTH = 1.85;
  const TOTAL_ROAD_WIDTH = ROAD_WIDTH + SHOULDER_WIDTH * 2; // 16.6
  const HIGHWAY_LENGTH = 260;
  const LANE_POSITIONS = [-LANE_WIDTH, 0, LANE_WIDTH]; // [-4.3, 0, +4.3]

  function paintAsphaltCanvas(canvas, biome, texSize) {
    const size = texSize || canvas.width || 256;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    const ctx = canvas.getContext("2d");
    const scale = size / 256;

    ctx.save();
    ctx.fillStyle = biome.asphaltBase;
    ctx.fillRect(0, 0, size, size);

    // High-frequency asphalt grain scaled proportionally to texture resolution
    let seed = 1337;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    const grainCount = Math.min(18000, Math.round(1600 * scale * scale));
    const grainSize = size >= 1024 ? 2 : 1;
    for (let i = 0; i < grainCount; i++) {
      const x = Math.floor(rand() * size);
      const y = Math.floor(rand() * size);
      const alpha = 0.06 + rand() * 0.13;
      ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(x, y, rand() > 0.65 ? grainSize : 1, 1);
    }

    // Draw structural lane markings in crisp virtual 256x256 space scaled to full resolution
    ctx.scale(scale, scale);
    const vSize = 256;
    const pxPerUnit = vSize / TOTAL_ROAD_WIDTH;

    const laneTints = [
      "rgba(56, 189, 248, 0.15)",
      "rgba(224, 82, 70, 0.14)",
      "rgba(245, 166, 35, 0.15)",
    ];
    for (let lane = 0; lane < LANE_COUNT; lane++) {
      const startX = (SHOULDER_WIDTH + LANE_WIDTH * lane) * pxPerUnit;
      const w = LANE_WIDTH * pxPerUnit;
      ctx.fillStyle = laneTints[lane];
      ctx.fillRect(startX, 0, w, vSize);

      const cx = startX + w * 0.5;
      const trackGrad = ctx.createLinearGradient(cx - 30, 0, cx + 30, 0);
      trackGrad.addColorStop(0, "rgba(0,0,0,0)");
      trackGrad.addColorStop(0.5, "rgba(10,12,16,0.22)");
      trackGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = trackGrad;
      ctx.fillRect(cx - 30, 0, 60, vSize);
    }

    const shoulderPx = SHOULDER_WIDTH * pxPerUnit;
    const leftGrad = ctx.createLinearGradient(0, 0, shoulderPx + 14, 0);
    leftGrad.addColorStop(0, biome.shoulderOuter);
    leftGrad.addColorStop(0.68, biome.shoulderInner);
    leftGrad.addColorStop(1, "rgba(61, 66, 71, 0)");
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, shoulderPx + 14, vSize);

    const rightGrad = ctx.createLinearGradient(vSize, 0, vSize - shoulderPx - 14, 0);
    rightGrad.addColorStop(0, biome.shoulderOuter);
    rightGrad.addColorStop(0.68, biome.shoulderInner);
    rightGrad.addColorStop(1, "rgba(61, 66, 71, 0)");
    ctx.fillStyle = rightGrad;
    ctx.fillRect(vSize - shoulderPx - 14, 0, shoulderPx + 14, vSize);

    const edgeInset = SHOULDER_WIDTH * pxPerUnit + 3;
    ctx.fillStyle = biome.edgeLine;
    ctx.fillRect(edgeInset - 2.5, 0, 5, vSize);
    ctx.fillRect(vSize - edgeInset - 2.5, 0, 5, vSize);

    const divLeftX = (SHOULDER_WIDTH + LANE_WIDTH) * pxPerUnit;
    const divRightX = (SHOULDER_WIDTH + LANE_WIDTH * 2) * pxPerUnit;
    ctx.fillStyle = "#F3EFE6";
    ctx.fillRect(divLeftX - 4, 0, 8, vSize);
    ctx.fillRect(divRightX - 4, 0, 8, vSize);
    ctx.restore();
  }

  function paintGroundCanvas(canvas, biome, texSize) {
    const size = texSize || canvas.width || 256;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    const ctx = canvas.getContext("2d");
    const scale = size / 256;

    ctx.save();
    ctx.fillStyle = biome.groundBase;
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    ctx.scale(scale, scale);
    for (let y = 0; y < 256; y += 16) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 16);
      grad.addColorStop(0, biome.groundLight);
      grad.addColorStop(0.5, biome.groundDark);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 256, 16);
    }
    ctx.restore();

    let seed = 4242;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    const grainCount = Math.min(18000, Math.round(1800 * scale * scale));
    const grainW = size >= 1024 ? 3 : size >= 512 ? 2 : 2;
    const grainH = size >= 1024 ? 2 : 1;
    for (let i = 0; i < grainCount; i++) {
      const x = Math.floor(rand() * size);
      const y = Math.floor(rand() * size);
      ctx.fillStyle = rand() > 0.5 ? biome.groundLight : biome.groundDark;
      ctx.fillRect(x, y, grainW, grainH);
    }
    ctx.restore();
  }

  function createZoneLabelTexture(text, borderHex, bgRgba, anisotropy) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 144;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);

    ctx.fillStyle = bgRgba;
    ctx.fillRect(4, 4, 248, 64);
    ctx.lineWidth = 6;
    ctx.strokeStyle = borderHex;
    ctx.strokeRect(7, 7, 242, 58);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 38);

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = Math.max(1, anisotropy || 1);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createRoadSystem(scene) {
    const group = new THREE.Group();
    scene.add(group);

    const envPropsGroup = new THREE.Group();
    group.add(envPropsGroup);

    const cloudGroup = new THREE.Group();
    scene.add(cloudGroup);

    const initBiome = global.DesertEnvironment.getBiomeConfig("desert");
    let currentTexSize = 512;
    let currentAnisotropy = 4;
    let activeParticleCount = 64;

    const asphaltCanvas = document.createElement("canvas");
    asphaltCanvas.width = currentTexSize;
    asphaltCanvas.height = currentTexSize;
    paintAsphaltCanvas(asphaltCanvas, initBiome, currentTexSize);
    const asphaltTex = new THREE.CanvasTexture(asphaltCanvas);
    asphaltTex.wrapS = THREE.ClampToEdgeWrapping;
    asphaltTex.wrapT = THREE.RepeatWrapping;
    asphaltTex.repeat.set(1, 14);
    asphaltTex.minFilter = THREE.LinearMipmapLinearFilter;
    asphaltTex.magFilter = THREE.LinearFilter;
    asphaltTex.anisotropy = currentAnisotropy;
    if (THREE.SRGBColorSpace) asphaltTex.colorSpace = THREE.SRGBColorSpace;
    else asphaltTex.encoding = THREE.sRGBEncoding;

    const groundCanvas = document.createElement("canvas");
    groundCanvas.width = currentTexSize;
    groundCanvas.height = currentTexSize;
    paintGroundCanvas(groundCanvas, initBiome, currentTexSize);
    const groundTex = new THREE.CanvasTexture(groundCanvas);
    groundTex.wrapS = THREE.RepeatWrapping;
    groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(22, 22);
    groundTex.minFilter = THREE.LinearMipmapLinearFilter;
    groundTex.magFilter = THREE.LinearFilter;
    groundTex.anisotropy = currentAnisotropy;
    if (THREE.SRGBColorSpace) groundTex.colorSpace = THREE.SRGBColorSpace;
    else groundTex.encoding = THREE.sRGBEncoding;

    const roadMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.9, metalness: 0.05 });
    const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1.0, metalness: 0.0 });
    const curbMat = new THREE.MeshStandardMaterial({ color: initBiome.curbColor, roughness: 0.92, metalness: 0.04 });
    const distantMat = new THREE.MeshStandardMaterial({ color: initBiome.distantColor, roughness: 1.0 });
    const cloudMat = new THREE.MeshBasicMaterial({ color: initBiome.cloudColor, transparent: true, opacity: 0.72, fog: false });
    const zoneLabelTextures = [];

    const roadCenterZ = -HIGHWAY_LENGTH * 0.42;

    const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(TOTAL_ROAD_WIDTH, HIGHWAY_LENGTH), roadMat);
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(0, 0, roadCenterZ);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(300, HIGHWAY_LENGTH + 80), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.set(0, -0.06, roadCenterZ - 10);
    groundMesh.receiveShadow = true;
    group.add(groundMesh);

    const outerCurbGeo = new THREE.BoxGeometry(0.42, 0.32, HIGHWAY_LENGTH);
    [-1, 1].forEach((side) => {
      const curb = new THREE.Mesh(outerCurbGeo, curbMat);
      curb.position.set(side * (TOTAL_ROAD_WIDTH / 2 + 0.21), 0.1, roadCenterZ);
      curb.receiveShadow = true;
      group.add(curb);
    });

    // Raised 3D lane dividers
    const dividerBaseMat = new THREE.MeshStandardMaterial({ color: 0x2c3338, roughness: 0.72, metalness: 0.25 });
    const boostCapMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0369a1, emissiveIntensity: 0.48, roughness: 0.35 });
    const barrelCapMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, emissive: 0xb45309, emissiveIntensity: 0.48, roughness: 0.35 });
    const postBeaconGeo = new THREE.BoxGeometry(0.24, 0.42, 0.36);

    const dividerXs = [-LANE_WIDTH / 2, LANE_WIDTH / 2];
    dividerXs.forEach((dx, idx) => {
      const accentMat = idx === 0 ? boostCapMat : barrelCapMat;
      const barrierLen = 176;
      const barrierZ = -4.0 - barrierLen / 2;

      const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, barrierLen), dividerBaseMat);
      base.position.set(dx, 0.16, barrierZ);
      base.receiveShadow = true;
      group.add(base);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, barrierLen), accentMat);
      cap.position.set(dx, 0.35, barrierZ);
      group.add(cap);

      for (let pz = -5; pz >= -140; pz -= 11) {
        const bollard = new THREE.Mesh(postBeaconGeo, accentMat);
        bollard.position.set(dx, 0.52, pz);
        group.add(bollard);
      }
    });

    // Zone stencil signs
    const zoneLabelGeo = new THREE.PlaneGeometry(3.35, 0.92);
    zoneLabelGeo.rotateX(-Math.PI / 2);
    const zoneDefs = [
      { x: LANE_POSITIONS[0], text: "БУСТЫ", color: "#38BDF8", bg: "rgba(10,36,52,0.85)" },
      { x: LANE_POSITIONS[1], text: "ЗОМБИ", color: "#E05246", bg: "rgba(52,16,14,0.85)" },
      { x: LANE_POSITIONS[2], text: "ОРУЖИЕ", color: "#F5A623", bg: "rgba(48,30,10,0.85)" },
    ];
    zoneDefs.forEach((zd) => {
      const zTex = createZoneLabelTexture(zd.text, zd.color, zd.bg, currentAnisotropy);
      zoneLabelTextures.push(zTex);
      const sign = new THREE.Mesh(
        zoneLabelGeo,
        new THREE.MeshBasicMaterial({ map: zTex, transparent: true, depthWrite: false })
      );
      sign.position.set(zd.x, 0.025, -4.6);
      group.add(sign);
    });

    // Active lane highlight mat
    const laneHighlightGeo = new THREE.PlaneGeometry(LANE_WIDTH - 0.48, 4.8);
    laneHighlightGeo.rotateX(-Math.PI / 2);
    const laneHighlightMat = new THREE.MeshBasicMaterial({ color: 0xf7b749, transparent: true, opacity: 0.18, depthWrite: false });
    const laneHighlight = new THREE.Mesh(laneHighlightGeo, laneHighlightMat);
    laneHighlight.position.set(0, 0.022, 0.0);
    group.add(laneHighlight);

    // Defense line strip
    const defenseLine = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_WIDTH, 0.24),
      new THREE.MeshBasicMaterial({ color: 0xf5a623, transparent: true, opacity: 0.65 })
    );
    defenseLine.rotation.x = -Math.PI / 2;
    defenseLine.position.set(0, 0.024, -1.65);
    group.add(defenseLine);

    // Reflective roadside posts
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4b4238, roughness: 0.85 });
    const reflectorMat = new THREE.MeshStandardMaterial({ color: 0xf4b23c, emissive: 0xd98a1c, emissiveIntensity: 0.55, roughness: 0.35 });
    const postGeo = new THREE.BoxGeometry(0.2, 1.0, 0.2);
    const reflectorGeo = new THREE.BoxGeometry(0.22, 0.16, 0.12);
    for (let pz = 4; pz >= -170; pz -= 14) {
      [-1, 1].forEach((side) => {
        const px = side * (TOTAL_ROAD_WIDTH / 2 + 0.85);
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(px, 0.44, pz);
        group.add(post);

        const refl = new THREE.Mesh(reflectorGeo, reflectorMat);
        refl.position.set(px, 0.78, pz + 0.1);
        group.add(refl);
      });
    }

    // Low-poly drifting sky clouds
    const cloudGeo = new THREE.BoxGeometry(1, 1, 1);
    const clouds = [];
    const cloudSpots = [
      { x: -58, y: 46, z: -155, s: 1.2 },
      { x: -12, y: 54, z: -185, s: 1.5 },
      { x: 38, y: 44, z: -165, s: 1.15 },
      { x: 64, y: 52, z: -140, s: 1.35 },
      { x: -34, y: 48, z: -120, s: 0.95 },
    ];
    cloudSpots.forEach((c) => {
      const cg = new THREE.Group();
      cg.position.set(c.x, c.y, c.z);
      const b1 = new THREE.Mesh(cloudGeo, cloudMat);
      b1.scale.set(14 * c.s, 3.2 * c.s, 5.5 * c.s);
      cg.add(b1);
      const b2 = new THREE.Mesh(cloudGeo, cloudMat);
      b2.scale.set(9 * c.s, 2.8 * c.s, 4.5 * c.s);
      b2.position.set(-2.6 * c.s, 2.1 * c.s, 0);
      cg.add(b2);
      const b3 = new THREE.Mesh(cloudGeo, cloudMat);
      b3.scale.set(7.5 * c.s, 2.1 * c.s, 4.0 * c.s);
      b3.position.set(4.1 * c.s, 1.5 * c.s, 0.4);
      cg.add(b3);
      cloudGroup.add(cg);
      clouds.push({ g: cg, speed: 0.8 + Math.random() * 0.6 });
    });

    // Distant horizon silhouettes (reshaped per biome!)
    const horizonGroup = new THREE.Group();
    group.add(horizonGroup);

    function rebuildHorizon(biomeId) {
      while (horizonGroup.children.length > 0) horizonGroup.remove(horizonGroup.children[0]);
      const spots = [
        { x: -64, z: -200, r: 42, h: 15, sx: 1.4 },
        { x: -24, z: -222, r: 34, h: 11, sx: 1.7 },
        { x: 28, z: -216, r: 38, h: 13, sx: 1.6 },
        { x: 72, z: -195, r: 45, h: 16, sx: 1.3 },
      ];
      if (biomeId === "abandoned_city" || biomeId === "industrial_zone") {
        // Distant skyline towers / factory silhouettes
        for (let i = -5; i <= 5; i++) {
          const w = 10 + (Math.abs(i * 7) % 8);
          const h = 18 + (Math.abs(i * 13) % 24);
          const b = new THREE.Mesh(cloudGeo, distantMat);
          b.scale.set(w, h, 8);
          b.position.set(i * 19, h * 0.5 - 2, -198 - (Math.abs(i * 5) % 22));
          horizonGroup.add(b);
        }
      } else {
        spots.forEach((d) => {
          const mesh = new THREE.Mesh(
            new THREE.ConeGeometry(d.r, biomeId === "frozen_zone" ? d.h * 2.1 : d.h, biomeId === "frozen_zone" ? 5 : 7),
            distantMat
          );
          mesh.scale.set(d.sx, 1, 0.85);
          mesh.position.set(d.x, (biomeId === "frozen_zone" ? d.h * 0.72 : d.h * 0.34) - 1.2, d.z);
          horizonGroup.add(mesh);
        });
      }
    }

    // Ambient floating dust / snow / spores / ash particle layer (ultra-lightweight Points)
    const AMBIENT_COUNT = 96;
    const ambientPos = new Float32Array(AMBIENT_COUNT * 3);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambientPos[i * 3] = (Math.random() - 0.5) * 38;
      ambientPos[i * 3 + 1] = 0.6 + Math.random() * 14;
      ambientPos[i * 3 + 2] = 6 - Math.random() * 58;
    }
    const ambientGeo = new THREE.BufferGeometry();
    ambientGeo.setAttribute("position", new THREE.BufferAttribute(ambientPos, 3));
    ambientGeo.setDrawRange(0, activeParticleCount);
    const ambientMat = new THREE.PointsMaterial({
      color: initBiome.particleColor,
      size: 0.28,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });
    const ambientParticles = new THREE.Points(ambientGeo, ambientMat);
    scene.add(ambientParticles);

    let currentBiome = initBiome;
    let currentQuality = "high";

    function applyEnvShadowFlags(castEnabled) {
      envPropsGroup.traverse((obj) => {
        if (obj.isMesh && obj.geometry && obj.geometry.type !== "PlaneGeometry") {
          obj.castShadow = castEnabled;
        }
      });
    }

    function applyLocation(locationId) {
      const biome = global.DesertEnvironment.getBiomeConfig(locationId);
      currentBiome = biome;

      paintAsphaltCanvas(asphaltCanvas, biome, currentTexSize);
      asphaltTex.needsUpdate = true;

      paintGroundCanvas(groundCanvas, biome, currentTexSize);
      groundTex.needsUpdate = true;

      curbMat.color.setHex(biome.curbColor);
      distantMat.color.setHex(biome.distantColor);
      cloudMat.color.setHex(biome.cloudColor);
      ambientMat.color.setHex(biome.particleColor);
      ambientMat.size = biome.particleMode === "snow" ? 0.36 : biome.particleMode === "float" ? 0.32 : 0.24;

      rebuildHorizon(biome.id);
      global.DesertEnvironment.populateEnvironment(envPropsGroup, TOTAL_ROAD_WIDTH, biome.id);
      applyEnvShadowFlags(currentQuality === "high");
      return biome;
    }

    function setGraphicsQuality(quality, maxAnisotropy) {
      const q = quality === "low" || quality === "medium" ? quality : "high";
      const safeMaxAniso = Math.max(1, Number(maxAnisotropy) || 1);
      const nextTexSize = q === "low" ? 256 : q === "medium" ? 512 : 1024;
      const nextAniso = q === "low" ? 1 : q === "medium" ? Math.min(4, safeMaxAniso) : Math.min(16, safeMaxAniso);
      activeParticleCount = q === "low" ? 0 : q === "medium" ? 48 : AMBIENT_COUNT;
      ambientGeo.setDrawRange(0, activeParticleCount);

      const texChanged = nextTexSize !== currentTexSize;
      currentQuality = q;
      currentTexSize = nextTexSize;
      currentAnisotropy = nextAniso;

      asphaltTex.anisotropy = nextAniso;
      groundTex.anisotropy = nextAniso;
      for (let i = 0; i < zoneLabelTextures.length; i++) {
        zoneLabelTextures[i].anisotropy = nextAniso;
        zoneLabelTextures[i].needsUpdate = true;
      }

      if (texChanged) {
        paintAsphaltCanvas(asphaltCanvas, currentBiome, currentTexSize);
        paintGroundCanvas(groundCanvas, currentBiome, currentTexSize);
      }
      asphaltTex.needsUpdate = true;
      groundTex.needsUpdate = true;
      applyEnvShadowFlags(q === "high");
      return { textureSize: currentTexSize, anisotropy: currentAnisotropy, particles: activeParticleCount };
    }

    // Initial Desert population
    applyLocation("desert");

    function update(activeLaneX, activeLaneIndex, dt, showParticles) {
      laneHighlight.position.x = activeLaneX;
      if (activeLaneIndex === 0) laneHighlightMat.color.setHex(0x38bdf8);
      else if (activeLaneIndex === 1) laneHighlightMat.color.setHex(0xe05246);
      else laneHighlightMat.color.setHex(0xf5a623);

      const safeDt = dt || 0.016;
      for (let i = 0; i < clouds.length; i++) {
        clouds[i].g.position.x += clouds[i].speed * safeDt;
        if (clouds[i].g.position.x > 88) clouds[i].g.position.x = -88;
      }

      ambientParticles.visible = showParticles !== false && activeParticleCount > 0;
      if (ambientParticles.visible) {
        const mode = currentBiome.particleMode;
        const arr = ambientGeo.attributes.position.array;
        for (let i = 0; i < activeParticleCount; i++) {
          const idx = i * 3;
          if (mode === "snow") {
            arr[idx] += Math.sin(i + performance.now() * 0.001) * safeDt * 0.7;
            arr[idx + 1] -= safeDt * 2.1;
            if (arr[idx + 1] < 0.2) arr[idx + 1] = 14.5;
          } else if (mode === "float" || mode === "ash") {
            arr[idx] += safeDt * 0.45;
            arr[idx + 1] += safeDt * 0.55;
            if (arr[idx + 1] > 14.5) arr[idx + 1] = 0.5;
          } else {
            arr[idx] += safeDt * 1.45;
            arr[idx + 2] += safeDt * 0.65;
          }
          if (arr[idx] > 20) arr[idx] = -20;
          if (arr[idx + 2] > 8) arr[idx + 2] = -52;
        }
        ambientGeo.attributes.position.needsUpdate = true;
      }
    }

    function reset() {
      laneHighlight.position.x = 0;
      laneHighlightMat.color.setHex(0xe05246);
    }

    return {
      LANE_WIDTH,
      LANE_COUNT,
      LANE_POSITIONS,
      ROAD_WIDTH,
      TOTAL_ROAD_WIDTH,
      applyLocation,
      setGraphicsQuality,
      update,
      reset,
    };
  }

  global.DesertRoad = {
    createRoadSystem,
    LANE_WIDTH,
    LANE_COUNT,
    LANE_POSITIONS,
  };
})(window);
