/**
 * 3D Soldier Model — Upgraded Detailed Tactical Soldier
 * Includes full tactical running/combat jog animation, shooting recoil + shell casing kick,
 * distinct 3D weapon silhouettes across weapon classes, weapon-swap flash pop,
 * damage hit reaction animation, and glowing energy shield dome.
 */
(function (global) {
  function createSoldier(scene) {
    const root = new THREE.Group();
    root.scale.set(1.24, 1.24, 1.24);
    scene.add(root);

    const bodyRig = new THREE.Group();
    root.add(bodyRig);

    const materials = {
      uniform: new THREE.MeshStandardMaterial({ color: 0x566b46, roughness: 0.76, metalness: 0.08 }),
      uniformDark: new THREE.MeshStandardMaterial({ color: 0x37442d, roughness: 0.82, metalness: 0.1 }),
      vest: new THREE.MeshStandardMaterial({ color: 0xad9161, roughness: 0.84, metalness: 0.08 }),
      gearDark: new THREE.MeshStandardMaterial({ color: 0x22282d, roughness: 0.68, metalness: 0.25 }),
      canteen: new THREE.MeshStandardMaterial({ color: 0x456b73, roughness: 0.6, metalness: 0.2 }),
      chevron: new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.4, metalness: 0.35 }),
      skin: new THREE.MeshStandardMaterial({ color: 0xdba982, roughness: 0.74, metalness: 0.02 }),
      helmet: new THREE.MeshStandardMaterial({ color: 0x46593a, roughness: 0.62, metalness: 0.2 }),
      visor: new THREE.MeshStandardMaterial({
        color: 0xf4a938,
        emissive: 0x7c4806,
        emissiveIntensity: 0.42,
        roughness: 0.2,
        metalness: 0.78,
      }),
      gunMetal: new THREE.MeshStandardMaterial({ color: 0x23282e, roughness: 0.36, metalness: 0.74 }),
      gunAccent: new THREE.MeshStandardMaterial({ color: 0x8b7355, roughness: 0.5, metalness: 0.38 }),
      gunEnergy: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    };

    const hitFlashMat = new THREE.MeshBasicMaterial({ color: 0xff453a });

    function addPart(parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = false) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.castShadow = cast;
      parent.add(m);
      return m;
    }

    // Soft grounded shadow disc
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 64;
    shadowCanvas.height = 64;
    const sctx = shadowCanvas.getContext("2d");
    const sgrad = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    sgrad.addColorStop(0, "rgba(18, 16, 14, 0.62)");
    sgrad.addColorStop(1, "rgba(18, 16, 14, 0)");
    sctx.fillStyle = sgrad;
    sctx.fillRect(0, 0, 64, 64);
    const blobShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.85, 2.05),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
    );
    blobShadow.rotation.x = -Math.PI / 2;
    blobShadow.position.y = 0.03;
    root.add(blobShadow);

    // Upper torso group
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 1.04, 0);
    torsoGroup.rotation.x = -0.11;
    bodyRig.add(torsoGroup);

    // Pelvis, heavy belt & side pouches
    addPart(torsoGroup, new THREE.BoxGeometry(0.64, 0.25, 0.38), materials.uniformDark, 0, -0.12, 0, 0, 0, 0, true);
    addPart(torsoGroup, new THREE.BoxGeometry(0.7, 0.11, 0.44), materials.gearDark, 0, -0.02, 0);
    addPart(torsoGroup, new THREE.BoxGeometry(0.14, 0.24, 0.2), materials.gearDark, -0.37, -0.12, 0.02);
    addPart(torsoGroup, new THREE.BoxGeometry(0.14, 0.24, 0.2), materials.gearDark, 0.37, -0.12, 0.02);

    // Armored Chest & Plate Carrier
    const chestMesh = addPart(torsoGroup, new THREE.BoxGeometry(0.72, 0.68, 0.42), materials.uniform, 0, 0.32, 0, 0, 0, 0, true);
    addPart(torsoGroup, new THREE.BoxGeometry(0.64, 0.56, 0.47), materials.vest, 0, 0.32, 0);
    addPart(torsoGroup, new THREE.BoxGeometry(0.15, 0.18, 0.45), materials.vest, -0.23, 0.61, 0);
    addPart(torsoGroup, new THREE.BoxGeometry(0.15, 0.18, 0.45), materials.vest, 0.23, 0.61, 0);
    // Chest magazine pouches
    addPart(torsoGroup, new THREE.BoxGeometry(0.14, 0.2, 0.1), materials.gearDark, -0.16, 0.22, -0.26);
    addPart(torsoGroup, new THREE.BoxGeometry(0.14, 0.2, 0.1), materials.gearDark, 0, 0.22, -0.26);
    addPart(torsoGroup, new THREE.BoxGeometry(0.14, 0.2, 0.1), materials.gearDark, 0.16, 0.22, -0.26);

    // Detailed Tactical Backpack (clearly visible from chase camera!)
    addPart(torsoGroup, new THREE.BoxGeometry(0.56, 0.56, 0.3), materials.vest, 0, 0.34, 0.33, 0, 0, 0, true);
    addPart(torsoGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.58, 8), materials.uniformDark, 0, 0.69, 0.33, 0, 0, Math.PI / 2);
    addPart(torsoGroup, new THREE.BoxGeometry(0.14, 0.24, 0.12), materials.gearDark, -0.17, 0.18, 0.48);
    addPart(torsoGroup, new THREE.CylinderGeometry(0.08, 0.08, 0.25, 6), materials.canteen, 0.18, 0.18, 0.48);
    addPart(torsoGroup, new THREE.BoxGeometry(0.15, 0.2, 0.1), materials.gearDark, 0.21, 0.52, 0.47);
    addPart(torsoGroup, new THREE.CylinderGeometry(0.015, 0.02, 0.68, 5), materials.gearDark, 0.25, 0.94, 0.46);
    addPart(torsoGroup, new THREE.BoxGeometry(0.12, 0.06, 0.04), materials.chevron, 0, 0.5, 0.49);

    // Armored Shoulder Pauldrons + Chevron Stripes
    addPart(torsoGroup, new THREE.BoxGeometry(0.3, 0.26, 0.36), materials.uniformDark, -0.48, 0.55, 0);
    addPart(torsoGroup, new THREE.BoxGeometry(0.3, 0.26, 0.36), materials.uniformDark, 0.48, 0.55, 0);
    addPart(torsoGroup, new THREE.BoxGeometry(0.24, 0.07, 0.3), materials.chevron, -0.5, 0.66, 0);
    addPart(torsoGroup, new THREE.BoxGeometry(0.24, 0.07, 0.3), materials.chevron, 0.5, 0.66, 0);

    // Head & Detailed Tactical Helmet
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.76, -0.02);
    torsoGroup.add(headGroup);

    addPart(headGroup, new THREE.CylinderGeometry(0.11, 0.13, 0.14, 6), materials.skin, 0, -0.04, 0);
    addPart(headGroup, new THREE.BoxGeometry(0.36, 0.36, 0.36), materials.skin, 0, 0.18, 0);

    const helmetDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.62),
      materials.helmet
    );
    helmetDome.position.set(0, 0.21, 0.01);
    helmetDome.scale.set(1.06, 0.98, 1.15);
    helmetDome.castShadow = true;
    headGroup.add(helmetDome);

    addPart(headGroup, new THREE.BoxGeometry(0.44, 0.075, 0.48), materials.helmet, 0, 0.22, 0.01);
    addPart(headGroup, new THREE.BoxGeometry(0.22, 0.13, 0.11), materials.gearDark, 0, 0.21, 0.26);
    addPart(headGroup, new THREE.BoxGeometry(0.08, 0.06, 0.04), materials.visor, 0, 0.22, 0.32);
    addPart(headGroup, new THREE.BoxGeometry(0.34, 0.12, 0.1), materials.visor, 0, 0.24, -0.2);

    // Weapon Pivot — supports 5 distinct silhouette modules across the 25 weapons!
    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0.38, 0.35, -0.26);
    torsoGroup.add(weaponPivot);

    addPart(weaponPivot, new THREE.BoxGeometry(0.11, 0.17, 0.76), materials.gunMetal, 0, 0, -0.28);
    const stockPart = addPart(weaponPivot, new THREE.BoxGeometry(0.09, 0.15, 0.36), materials.gunAccent, 0, -0.02, 0.19);
    const shroudPart = addPart(weaponPivot, new THREE.BoxGeometry(0.13, 0.13, 0.44), materials.gunAccent, 0, 0.01, -0.66);
    addPart(weaponPivot, new THREE.BoxGeometry(0.06, 0.14, 0.07), materials.gearDark, 0, -0.1, -0.62);

    const barrelMesh = addPart(
      weaponPivot,
      new THREE.CylinderGeometry(0.028, 0.028, 0.5, 6),
      materials.gunMetal,
      0, 0.02, -1.02, Math.PI / 2, 0, 0
    );
    const muzzleBrake = addPart(
      weaponPivot,
      new THREE.CylinderGeometry(0.048, 0.038, 0.14, 6),
      materials.gunMetal,
      0, 0.02, -1.27, Math.PI / 2, 0, 0
    );
    const twinBarrel = addPart(
      weaponPivot,
      new THREE.CylinderGeometry(0.028, 0.028, 0.54, 6),
      materials.gunMetal,
      0.09, 0.02, -1.02, Math.PI / 2, 0, 0
    );
    twinBarrel.visible = false;

    // Class-specific attachments toggled by weapon tier!
    const heavyDrumMag = addPart(
      weaponPivot,
      new THREE.CylinderGeometry(0.12, 0.12, 0.13, 8),
      materials.gunMetal,
      0, -0.19, -0.4, 0, 0, Math.PI / 2
    );
    heavyDrumMag.visible = false;

    const standardMag = addPart(
      weaponPivot,
      new THREE.BoxGeometry(0.075, 0.25, 0.11),
      materials.gunMetal,
      0, -0.18, -0.38, 0.22, 0, 0
    );

    const railScope = addPart(weaponPivot, new THREE.BoxGeometry(0.09, 0.11, 0.34), materials.gunMetal, 0, 0.14, -0.26);
    const scopeGlow = addPart(weaponPivot, new THREE.BoxGeometry(0.06, 0.055, 0.03), materials.visor, 0, 0.14, -0.08);

    const energyCore = addPart(weaponPivot, new THREE.BoxGeometry(0.15, 0.06, 0.52), materials.gunEnergy, 0, 0.07, -0.68);
    energyCore.visible = false;

    const extinctionWings = new THREE.Group();
    addPart(extinctionWings, new THREE.BoxGeometry(0.28, 0.05, 0.42), materials.gunEnergy, 0, 0.02, -0.78);
    addPart(extinctionWings, new THREE.BoxGeometry(0.06, 0.24, 0.36), materials.gunAccent, 0.16, 0.02, -0.78);
    addPart(extinctionWings, new THREE.BoxGeometry(0.06, 0.24, 0.36), materials.gunAccent, -0.16, 0.02, -0.78);
    extinctionWings.visible = false;
    weaponPivot.add(extinctionWings);

    // 3D Weapon Modification Attachments (visible directly on the soldier's weapon!)
    const modMaterials = {
      redDot: new THREE.MeshBasicMaterial({ color: 0xff3b30 }),
      thermal: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.85 }),
      apBlue: new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.7 }),
      fire: new THREE.MeshBasicMaterial({ color: 0xff6b35 }),
      cryo: new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
      plasma: new THREE.MeshBasicMaterial({ color: 0xc084fc }),
    };

    const modScopeReddot = new THREE.Group();
    addPart(modScopeReddot, new THREE.BoxGeometry(0.11, 0.08, 0.14), materials.gearDark, 0, 0.18, -0.22);
    addPart(modScopeReddot, new THREE.BoxGeometry(0.05, 0.05, 0.03), modMaterials.redDot, 0, 0.19, -0.14);
    modScopeReddot.visible = false;
    weaponPivot.add(modScopeReddot);

    const modScopeAcog = new THREE.Group();
    addPart(modScopeAcog, new THREE.CylinderGeometry(0.055, 0.06, 0.28, 7), materials.gearDark, 0, 0.2, -0.24, Math.PI / 2, 0, 0);
    addPart(modScopeAcog, new THREE.CylinderGeometry(0.065, 0.065, 0.05, 7), modMaterials.gold, 0, 0.2, -0.37, Math.PI / 2, 0, 0);
    modScopeAcog.visible = false;
    weaponPivot.add(modScopeAcog);

    const modScopeThermal = new THREE.Group();
    addPart(modScopeThermal, new THREE.BoxGeometry(0.14, 0.13, 0.34), materials.gearDark, 0, 0.21, -0.26);
    addPart(modScopeThermal, new THREE.BoxGeometry(0.1, 0.08, 0.03), modMaterials.thermal, 0, 0.21, -0.08);
    addPart(modScopeThermal, new THREE.BoxGeometry(0.04, 0.09, 0.14), modMaterials.thermal, 0.08, 0.2, -0.28);
    modScopeThermal.visible = false;
    weaponPivot.add(modScopeThermal);

    const modBarrelComp = new THREE.Group();
    addPart(modBarrelComp, new THREE.CylinderGeometry(0.062, 0.055, 0.18, 6), modMaterials.gold, 0, 0.02, -1.32, Math.PI / 2, 0, 0);
    modBarrelComp.visible = false;
    weaponPivot.add(modBarrelComp);

    const modBarrelHeavy = new THREE.Group();
    addPart(modBarrelHeavy, new THREE.CylinderGeometry(0.065, 0.065, 0.62, 8), materials.gearDark, 0, 0.02, -1.06, Math.PI / 2, 0, 0);
    addPart(modBarrelHeavy, new THREE.BoxGeometry(0.16, 0.1, 0.28), materials.gearDark, 0, -0.03, -0.96);
    modBarrelHeavy.visible = false;
    weaponPivot.add(modBarrelHeavy);

    const modBarrelApRail = new THREE.Group();
    addPart(modBarrelApRail, new THREE.BoxGeometry(0.04, 0.11, 0.72), modMaterials.apBlue, -0.09, 0.02, -1.08);
    addPart(modBarrelApRail, new THREE.BoxGeometry(0.04, 0.11, 0.72), modMaterials.apBlue, 0.09, 0.02, -1.08);
    addPart(modBarrelApRail, new THREE.CylinderGeometry(0.055, 0.045, 0.22, 6), modMaterials.apBlue, 0, 0.02, -1.38, Math.PI / 2, 0, 0);
    modBarrelApRail.visible = false;
    weaponPivot.add(modBarrelApRail);

    const modMagExt = addPart(weaponPivot, new THREE.BoxGeometry(0.085, 0.38, 0.12), materials.gearDark, 0, -0.25, -0.38, 0.2, 0, 0);
    modMagExt.visible = false;
    const modMagDrum = addPart(weaponPivot, new THREE.CylinderGeometry(0.155, 0.155, 0.16, 10), materials.gearDark, 0, -0.21, -0.4, 0, 0, Math.PI / 2);
    modMagDrum.visible = false;
    const modMagEnergy = new THREE.Group();
    addPart(modMagEnergy, new THREE.BoxGeometry(0.1, 0.32, 0.14), materials.gearDark, 0, -0.22, -0.38, 0.18, 0, 0);
    addPart(modMagEnergy, new THREE.BoxGeometry(0.11, 0.24, 0.04), modMaterials.apBlue, 0, -0.22, -0.38, 0.18, 0, 0);
    modMagEnergy.visible = false;
    weaponPivot.add(modMagEnergy);

    const modMechDamper = addPart(weaponPivot, new THREE.BoxGeometry(0.14, 0.07, 0.18), materials.gearDark, 0, 0.09, -0.02);
    modMechDamper.visible = false;
    const modMechGold = addPart(weaponPivot, new THREE.BoxGeometry(0.14, 0.08, 0.24), modMaterials.gold, 0, 0.06, -0.08);
    modMechGold.visible = false;
    const modMechOver = new THREE.Group();
    addPart(modMechOver, new THREE.BoxGeometry(0.16, 0.09, 0.28), modMaterials.gold, 0, 0.06, -0.08);
    addPart(modMechOver, new THREE.BoxGeometry(0.18, 0.035, 0.2), modMaterials.fire, 0, 0.08, -0.08);
    modMechOver.visible = false;
    weaponPivot.add(modMechOver);

    const modSpecFire = addPart(weaponPivot, new THREE.BoxGeometry(0.17, 0.065, 0.36), modMaterials.fire, 0, -0.05, -0.74);
    modSpecFire.visible = false;
    const modSpecCryo = addPart(weaponPivot, new THREE.BoxGeometry(0.17, 0.065, 0.36), modMaterials.cryo, 0, -0.05, -0.74);
    modSpecCryo.visible = false;
    const modSpecPlasma = addPart(weaponPivot, new THREE.BoxGeometry(0.19, 0.08, 0.42), modMaterials.plasma, 0, -0.04, -0.74);
    modSpecPlasma.visible = false;

    // Muzzle Flash Star + secondary halo
    const muzzleFlashMat = new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.96 });
    const muzzleFlash = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), muzzleFlashMat);
    muzzleFlash.position.set(0, 0.02, -1.4);
    muzzleFlash.scale.set(1.1, 1.1, 2.3);
    muzzleFlash.visible = false;
    weaponPivot.add(muzzleFlash);

    const muzzleAnchor = new THREE.Object3D();
    muzzleAnchor.position.set(0, 0.02, -1.42);
    weaponPivot.add(muzzleAnchor);

    // Brass shell casing ejection
    const shellMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.05, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    shellMesh.visible = false;
    weaponPivot.add(shellMesh);

    // Energy Shield Dome
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      wireframe: true,
      depthWrite: false,
    });
    const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(1.34, 10, 8), shieldMat);
    shieldDome.position.set(0, 1.25, 0);
    shieldDome.visible = false;
    root.add(shieldDome);

    // Ground aura pulse ring
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xf5a623,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.12, 18), auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.08;
    root.add(auraRing);

    // Articulated Arms
    const rightArm = new THREE.Group();
    rightArm.position.set(0.45, 0.48, 0.02);
    torsoGroup.add(rightArm);
    addPart(rightArm, new THREE.BoxGeometry(0.19, 0.19, 0.36), materials.uniform, -0.02, -0.1, -0.14, 0.38, 0.12, 0);
    addPart(rightArm, new THREE.BoxGeometry(0.15, 0.15, 0.15), materials.gearDark, -0.06, -0.18, -0.32);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.45, 0.48, 0.02);
    torsoGroup.add(leftArm);
    addPart(leftArm, new THREE.BoxGeometry(0.18, 0.19, 0.64), materials.uniform, 0.21, -0.08, -0.24, 0.14, -0.72, 0);
    addPart(leftArm, new THREE.BoxGeometry(0.16, 0.16, 0.56), materials.uniformDark, 0.6, -0.13, -0.66, 0.05, -0.74, 0);
    addPart(leftArm, new THREE.BoxGeometry(0.15, 0.15, 0.16), materials.gearDark, 0.82, -0.13, -0.88);

    // Articulated Legs with knee pads
    function createLeg(xOffset) {
      const hip = new THREE.Group();
      hip.position.set(xOffset, 0.94, 0);
      bodyRig.add(hip);
      addPart(hip, new THREE.BoxGeometry(0.25, 0.44, 0.28), materials.uniform, 0, -0.22, 0, 0, 0, 0, true);
      addPart(hip, new THREE.BoxGeometry(0.24, 0.15, 0.1), materials.gearDark, 0, -0.44, -0.15);
      const knee = new THREE.Group();
      knee.position.set(0, -0.44, 0);
      hip.add(knee);
      addPart(knee, new THREE.BoxGeometry(0.22, 0.36, 0.24), materials.uniformDark, 0, -0.18, 0);
      addPart(knee, new THREE.BoxGeometry(0.26, 0.18, 0.4), materials.gearDark, 0, -0.4, -0.07);
      return { hip, knee };
    }

    const leftLeg = createLeg(-0.2);
    const rightLeg = createLeg(0.2);

    let runPhase = 0;
    let muzzleTimer = 0;
    let shellTimer = 0;
    let recoilOffset = 0;
    let auraTimer = 0;
    let swapPopTimer = 0;
    let hitStaggerTimer = 0;
    let currentWeaponScale = 1;
    let shieldActive = false;
    let activeModVisuals = {};

    function applyWeaponTier(colorHex, hasTwinBarrel, scaleBoost, tierId) {
      materials.gunAccent.color.setHex(colorHex);
      materials.gunEnergy.color.setHex(colorHex);
      muzzleFlashMat.color.setHex(colorHex);
      const id = tierId || 1;

      twinBarrel.visible = !!hasTwinBarrel;
      barrelMesh.position.x = hasTwinBarrel ? -0.09 : 0;
      muzzleBrake.position.x = hasTwinBarrel ? -0.09 : 0;

      // Distinct silhouettes by weapon tier class
      const isCompact = id <= 3;
      const isHeavy = id >= 9 && id <= 15;
      const isRail = id >= 16 && id <= 21;
      const isUltimate = id >= 22;

      stockPart.visible = !isCompact;
      shroudPart.scale.set(isHeavy || isUltimate ? 1.25 : 1.0, isHeavy ? 1.15 : 1.0, isCompact ? 0.72 : isRail ? 1.18 : 1.0);
      heavyDrumMag.visible = isHeavy || isUltimate;
      standardMag.visible = !heavyDrumMag.visible;
      railScope.visible = id >= 3;
      scopeGlow.visible = id >= 3;
      energyCore.visible = isRail || isUltimate;
      extinctionWings.visible = isUltimate;

      currentWeaponScale = 1 + Math.min(0.32, scaleBoost || 0);
      weaponPivot.scale.set(currentWeaponScale, currentWeaponScale, currentWeaponScale);
      swapPopTimer = 0.32;
      applyWeaponMods(activeModVisuals);
    }

    function applyWeaponMods(visuals) {
      activeModVisuals = visuals && typeof visuals === "object" ? visuals : {};
      const sc = activeModVisuals.scope || "";
      const br = activeModVisuals.barrel || "";
      const mg = activeModVisuals.mag || "";
      const mc = activeModVisuals.mechanism || "";
      const sp = activeModVisuals.special || "";

      modScopeReddot.visible = sc === "reddot";
      modScopeAcog.visible = sc === "acog";
      modScopeThermal.visible = sc === "thermal";

      modBarrelComp.visible = br === "comp";
      modBarrelHeavy.visible = br === "heavy";
      modBarrelApRail.visible = br === "ap_rail";

      modMagExt.visible = mg === "ext";
      modMagDrum.visible = mg === "drum";
      modMagEnergy.visible = mg === "energy";
      if (mg === "ext" || mg === "drum" || mg === "energy") {
        standardMag.visible = false;
        heavyDrumMag.visible = false;
      }

      modMechDamper.visible = mc === "damper";
      modMechGold.visible = mc === "goldbolt";
      modMechOver.visible = mc === "over";

      modSpecFire.visible = sp === "fire";
      modSpecCryo.visible = sp === "cryo";
      modSpecPlasma.visible = sp === "plasma";
    }

    function applySoldierSkin(skinDef) {
      if (!skinDef || typeof skinDef !== "object") return;
      if (typeof skinDef.uniform === "number") materials.uniform.color.setHex(skinDef.uniform);
      if (typeof skinDef.dark === "number") materials.uniformDark.color.setHex(skinDef.dark);
      if (typeof skinDef.helmet === "number") materials.helmet.color.setHex(skinDef.helmet);
      if (typeof skinDef.visor === "number") {
        materials.visor.color.setHex(skinDef.visor);
        materials.visor.emissive.setHex(skinDef.visor);
      }
    }

    function setShieldActive(active) {
      shieldActive = !!active;
      shieldDome.visible = shieldActive;
    }

    function triggerMuzzleFlash() {
      muzzleTimer = 0.06;
      shellTimer = 0.14;
      recoilOffset = 0.17;
      muzzleFlash.visible = true;
      muzzleFlash.rotation.z = Math.random() * Math.PI;
      shellMesh.visible = true;
      shellMesh.position.set(0.12, 0.08, -0.2);
    }

    function triggerDamageHit() {
      hitStaggerTimer = 0.28;
      chestMesh.material = hitFlashMat;
    }

    function pulseBoostAura(colorHex) {
      auraMat.color.setHex(colorHex);
      auraTimer = 0.62;
      auraRing.scale.set(0.9, 0.9, 1);
    }

    function getMuzzleWorldPosition(targetVec) {
      root.updateMatrixWorld(true);
      return muzzleAnchor.getWorldPosition(targetVec);
    }

    function update(dt, lateralVelocity, currentX, isIdleMenu) {
      root.position.x = currentX;

      const animSpeed = isIdleMenu ? 4.2 : 11.4;
      runPhase += dt * animSpeed;
      const swing = Math.sin(runPhase);
      const strideAmp = isIdleMenu ? 0.14 : 0.64;

      leftLeg.hip.rotation.x = swing * strideAmp;
      rightLeg.hip.rotation.x = -swing * strideAmp;
      leftLeg.knee.rotation.x = isIdleMenu ? -0.12 : -Math.max(0.1, Math.sin(runPhase + 0.9) * 0.85);
      rightLeg.knee.rotation.x = isIdleMenu ? -0.12 : -Math.max(0.1, Math.sin(runPhase + Math.PI + 0.9) * 0.85);

      const bounce = Math.abs(swing) * (isIdleMenu ? 0.035 : 0.11);
      bodyRig.position.y = bounce;
      const shadowScale = 1 - bounce * 0.7;
      blobShadow.scale.set(shadowScale, shadowScale, 1);

      // Lateral banking lean on lane switch
      const targetRoll = THREE.MathUtils.clamp(-lateralVelocity * 0.022, -0.25, 0.25);
      const targetYaw = THREE.MathUtils.clamp(-lateralVelocity * 0.016, -0.2, 0.2);
      bodyRig.rotation.z = THREE.MathUtils.lerp(bodyRig.rotation.z, targetRoll, Math.min(1, dt * 15));
      bodyRig.rotation.y = THREE.MathUtils.lerp(bodyRig.rotation.y, targetYaw, Math.min(1, dt * 15));

      // Damage stagger recoil
      let hitTilt = 0;
      if (hitStaggerTimer > 0) {
        hitStaggerTimer -= dt;
        hitTilt = Math.sin(hitStaggerTimer * 35) * 0.18;
        if (hitStaggerTimer <= 0.12) {
          chestMesh.material = materials.uniform;
        }
      }

      // Weapon swap pop animation
      if (swapPopTimer > 0) {
        swapPopTimer = Math.max(0, swapPopTimer - dt);
        const pop = 1 + Math.sin((swapPopTimer / 0.32) * Math.PI) * 0.32;
        const s = currentWeaponScale * pop;
        weaponPivot.scale.set(s, s, s);
      }

      // Recoil kickback + shooting shoulder absorption + subtle run sway
      recoilOffset = Math.max(0, recoilOffset - dt * 1.15);
      torsoGroup.rotation.y = swing * (isIdleMenu ? 0.04 : 0.075);
      torsoGroup.rotation.z = swing * 0.03 + hitTilt;
      torsoGroup.rotation.x = -0.11 + recoilOffset * 0.28 + (hitStaggerTimer > 0 ? 0.2 : 0);
      headGroup.rotation.y = -torsoGroup.rotation.y * 0.6;
      weaponPivot.position.z = -0.26 + recoilOffset;
      weaponPivot.rotation.x = Math.cos(runPhase * 2) * 0.025 + recoilOffset * 0.78;

      if (muzzleTimer > 0) {
        muzzleTimer -= dt;
        if (muzzleTimer <= 0) muzzleFlash.visible = false;
      }

      if (shellTimer > 0) {
        shellTimer -= dt;
        const p = 1 - Math.max(0, shellTimer) / 0.14;
        shellMesh.position.set(0.12 + p * 0.55, 0.08 + Math.sin(p * Math.PI) * 0.28, -0.2 + p * 0.3);
        shellMesh.rotation.x += dt * 18;
        if (shellTimer <= 0) shellMesh.visible = false;
      }

      if (shieldActive) {
        shieldDome.rotation.y += dt * 1.3;
        shieldMat.opacity = 0.2 + Math.sin(runPhase * 0.4) * 0.07;
      }

      if (auraTimer > 0) {
        auraTimer -= dt;
        const progress = 1 - Math.max(0, auraTimer) / 0.62;
        const s = 0.9 + progress * 2.35;
        auraRing.scale.set(s, s, 1);
        auraMat.opacity = (1 - progress) * 0.8;
      } else {
        auraMat.opacity = 0;
      }
    }

    function reset() {
      runPhase = 0;
      muzzleTimer = 0;
      shellTimer = 0;
      recoilOffset = 0;
      auraTimer = 0;
      swapPopTimer = 0;
      hitStaggerTimer = 0;
      chestMesh.material = materials.uniform;
      muzzleFlash.visible = false;
      shellMesh.visible = false;
      auraMat.opacity = 0;
      setShieldActive(false);
      root.position.set(0, 0, 0);
      bodyRig.position.set(0, 0, 0);
      bodyRig.rotation.set(0, 0, 0);
      torsoGroup.position.y = 1.04;
      torsoGroup.rotation.set(-0.11, 0, 0);
      weaponPivot.position.z = -0.26;
      weaponPivot.rotation.set(0, 0, 0);
      applyWeaponTier(0x8b7355, false, 0, 1);
    }

    return {
      root,
      materials,
      applyWeaponTier,
      applyWeaponMods,
      applySoldierSkin,
      setShieldActive,
      triggerMuzzleFlash,
      triggerDamageHit,
      pulseBoostAura,
      getMuzzleWorldPosition,
      update,
      reset,
    };
  }

  global.DesertSoldier = {
    createSoldier,
  };
})(window);
