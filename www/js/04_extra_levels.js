      function makeMetroSign(title, sub, bg, fgColor) {
        const sc = document.createElement('canvas');
        sc.width = 512; sc.height = 140;
        const sg = sc.getContext('2d');
        sg.fillStyle = bg;
        sg.fillRect(0, 0, 512, 140);
        sg.strokeStyle = fgColor;
        sg.lineWidth = 6;
        sg.strokeRect(8, 8, 496, 124);
        sg.fillStyle = fgColor;
        sg.font = 'bold 42px sans-serif';
        sg.textAlign = 'center';
        sg.fillText(title, 256, 66);
        sg.font = 'bold 24px sans-serif';
        sg.fillStyle = '#e2e8f0';
        sg.fillText(sub, 256, 110);
        return new THREE.CanvasTexture(sc);
      }

      // --- BUILD 3D ABANDONED METRO STATION LOBBY ("TASHLANDIQ METRO — XAVFSIZ LOBBI") ---
      const metroPortalL0 = { x: 0, z: 5.7 };
      const metroTrainDoor = { x: 0, z: -1.4 };
      const metroFlickLights = [];
      const metroTrain = { group: null, doorL: null, doorR: null, openAmt: 0 };

      (function buildAbandonedMetroLobby() {
        // 1. Grimy subway tile wall texture
        const tc = document.createElement('canvas');
        tc.width = 512; tc.height = 512;
        const tg = tc.getContext('2d');
        tg.fillStyle = '#8b9088';
        tg.fillRect(0, 0, 512, 512);
        // Subway brick tiles
        tg.strokeStyle = '#4e544e';
        tg.lineWidth = 3;
        for (let y = 0; y < 512; y += 32) {
          const off = ((y / 32) % 2) * 32;
          for (let x = -32; x < 544; x += 64) {
            const shade = ((x * 7 + y * 13) % 18) - 9;
            tg.fillStyle = `rgb(${132 + shade}, ${137 + shade}, ${128 + shade})`;
            tg.fillRect(x + off + 2, y + 2, 60, 28);
            tg.strokeRect(x + off, y, 64, 32);
          }
        }
        // Faded dark-teal metro station stripe
        tg.fillStyle = 'rgba(30, 68, 72, 0.72)';
        tg.fillRect(0, 180, 512, 46);
        tg.fillStyle = 'rgba(202, 138, 4, 0.65)';
        tg.fillRect(0, 226, 512, 8);
        // Grime & water stain gradient
        const wg = tg.createLinearGradient(0, 0, 0, 512);
        wg.addColorStop(0, 'rgba(18, 22, 20, 0.55)');
        wg.addColorStop(0.25, 'rgba(0,0,0,0)');
        wg.addColorStop(0.8, 'rgba(0,0,0,0)');
        wg.addColorStop(1, 'rgba(22, 20, 16, 0.62)');
        tg.fillStyle = wg;
        tg.fillRect(0, 0, 512, 512);
        const tileTex = new THREE.CanvasTexture(tc);
        tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
        tileTex.repeat.set(5, 1);

        // 2. Cracked concrete platform floor texture
        const fc = document.createElement('canvas');
        fc.width = 512; fc.height = 512;
        const fg = fc.getContext('2d');
        fg.fillStyle = '#5c6064';
        fg.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 4500; i++) {
          fg.fillStyle = i % 2 === 0 ? 'rgba(35,38,42,0.22)' : 'rgba(128,132,136,0.16)';
          fg.fillRect((i * 83) % 512, (i * 151) % 512, 4, 4);
        }
        fg.strokeStyle = 'rgba(32, 35, 38, 0.55)';
        fg.lineWidth = 4;
        for (let i = 0; i <= 512; i += 128) {
          fg.beginPath(); fg.moveTo(i, 0); fg.lineTo(i, 512); fg.stroke();
          fg.beginPath(); fg.moveTo(0, i); fg.lineTo(512, i); fg.stroke();
        }
        const platTex = new THREE.CanvasTexture(fc);
        platTex.wrapS = platTex.wrapT = THREE.RepeatWrapping;
        platTex.repeat.set(7, 3);

        const tileMat = new THREE.MeshLambertMaterial({ map: tileTex });
        const platMat = new THREE.MeshLambertMaterial({ map: platTex });
        const concreteMat = new THREE.MeshLambertMaterial({ color: 0x3b4046 });
        const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x262b30, roughness: 0.6, metalness: 0.55 });
        const rustMat = new THREE.MeshStandardMaterial({ color: 0x523426, roughness: 0.82, metalness: 0.35 });

        // makeMetroSign hoisted to global window scope

        const procStationGroup = new THREE.Group();
        metroLobbyGroup.add(procStationGroup);

        // Main concrete passenger platform (28m x 8.4m, z: -1.8 to +6.6)
        const platform = new THREE.Mesh(new THREE.BoxGeometry(28, 1.2, 8.4), platMat);
        platform.position.set(0, -0.6, 2.4);
        procStationGroup.add(platform);

        // Iconic Yellow Tactile Safety Strip along platform edge (z = -1.55)
        const safetyStrip = new THREE.Mesh(
          new THREE.BoxGeometry(28, 0.04, 0.42),
          new THREE.MeshLambertMaterial({ color: 0xca8a04 })
        );
        safetyStrip.position.set(0, 0.01, -1.56);
        procStationGroup.add(safetyStrip);

        // Recessed Dark Track Pit (z: -7.2 to -1.8, y = -1.15)
        const trackBed = new THREE.Mesh(
          new THREE.PlaneGeometry(40, 6.2),
          new THREE.MeshLambertMaterial({ color: 0x1b1d1f })
        );
        trackBed.rotation.x = -Math.PI / 2;
        trackBed.position.set(0, -1.15, -4.6);
        procStationGroup.add(trackBed);

        // Wooden Railway Sleepers (Shpallar) & 2 Rusted Steel Rails
        const sleeperGeo = new THREE.BoxGeometry(0.28, 0.12, 2.4);
        const sleeperMat = new THREE.MeshLambertMaterial({ color: 0x3b2c22 });
        for (let sx = -18; sx <= 18; sx += 0.95) {
          const sl = new THREE.Mesh(sleeperGeo, sleeperMat);
          sl.position.set(sx, -1.08, -4.2);
          procStationGroup.add(sl);
        }
        [-3.45, -4.95].forEach((rz) => {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(40, 0.14, 0.1), rustMat);
          rail.position.set(0, -0.96, rz);
          procStationGroup.add(rail);
        });

        // Back Tiled Wall (z = +6.6), Far Track Wall (z = -7.2), and Tunnel End Walls (x = +-14)
        const backWall = new THREE.Mesh(new THREE.PlaneGeometry(28, 5.2), tileMat);
        backWall.rotation.y = Math.PI;
        backWall.position.set(0, 2.6, 6.6);
        procStationGroup.add(backWall);

        const farWall = new THREE.Mesh(new THREE.PlaneGeometry(34, 6.4), tileMat);
        farWall.position.set(0, 2.0, -7.2);
        procStationGroup.add(farWall);

        [-14, 14].forEach((wx) => {
          const endW = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 6.4), concreteMat);
          endW.rotation.y = wx < 0 ? Math.PI / 2 : -Math.PI / 2;
          endW.position.set(wx, 2.0, -0.3);
          procStationGroup.add(endW);
          // Dark arched tunnel portal mouth over the tracks
          const tunnelMouth = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 4.9, 5.6),
            new THREE.MeshBasicMaterial({ color: 0x050608 })
          );
          tunnelMouth.position.set(wx + (wx < 0 ? 0.15 : -0.15), 1.35, -4.4);
          procStationGroup.add(tunnelMouth);
        });

        // Arched Vaulted Metro Ceiling & Concrete Support Ribs
        const metroCeil = new THREE.Mesh(new THREE.PlaneGeometry(30, 14.5), concreteMat);
        metroCeil.rotation.x = Math.PI / 2;
        metroCeil.position.set(0, 5.1, -0.3);
        procStationGroup.add(metroCeil);

        for (let rx = -12; rx <= 12; rx += 4) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.45, 14.4), darkMetalMat);
          rib.position.set(rx, 4.92, -0.3);
          procStationGroup.add(rib);
        }

        // Hanging Flickering Fluorescent Tube Fixtures along platform
        [-9, -3, 3, 9].forEach((lx, idx) => {
          const housing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.34), darkMetalMat);
          housing.position.set(lx, 4.65, 2.2);
          procStationGroup.add(housing);
          const tubeMat = new THREE.MeshBasicMaterial({ color: 0xe6f2ec });
          const tube = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.16), tubeMat);
          tube.position.set(lx, 4.56, 2.2);
          procStationGroup.add(tube);
          if (idx === 1 || idx === 2) {
            const pl = new THREE.PointLight(0xeef6f2, 1.25, 22, 1.3);
            pl.position.set(lx, 4.1, 2.2);
            metroLobbyGroup.add(pl);
            metroFlickLights.push({ light: pl, mat: tubeMat, phase: idx * 2.1 });
          }
        });

        // Heavy Tiled Metro Support Pillars along center of platform (with solid collision!)
        [-8, -2.8, 2.8, 8].forEach((px) => {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, 5.1, 0.85), tileMat);
          pil.position.set(px, 2.55, 2.1);
          procStationGroup.add(pil);
          metroBoxes.push({ x: px, z: 2.1, halfX: 0.48, halfZ: 0.48 });
        });

        // Real 3D GLB Metro Waiting Benches (bench.glb with collision!)
        [-5.4, 5.4].forEach((bx) => {
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup('bench.glb', procStationGroup, { x: bx, y: 0, z: 4.9, rotY: Math.PI, targetH: 0.92 });
          }
          metroBoxes.push({ x: bx, z: 4.9, halfX: 1.15, halfZ: 0.42 });
        });

        // Metro Station Upgrade: Ticket Turnstiles + Wall Tile Trim + Glowing Station Lightboxes
        const trimBand = new THREE.Mesh(new THREE.BoxGeometry(28, 0.24, 0.08), new THREE.MeshBasicMaterial({ color: 0xca8a04 }));
        trimBand.position.set(0, 2.2, 6.55);
        procStationGroup.add(trimBand);
        [-10.5, -9.2, -7.9].forEach((tx) => {
          const gate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 1.15), darkMetalMat);
          gate.position.set(tx, 0.52, 5.4);
          const ind = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
          ind.position.set(tx, 1.07, 4.95);
          procStationGroup.add(gate, ind);
          metroBoxes.push({ x: tx, z: 5.4, halfX: 0.18, halfZ: 0.62 });
        });
        if (typeof loadGlbIntoGroup === 'function') {
          loadGlbIntoGroup('vending_machine.glb', procStationGroup, { x: 11.4, y: 0, z: 5.4, rotY: -Math.PI / 2, targetH: 2.05 });
          metroBoxes.push({ x: 11.4, z: 5.4, halfX: 0.65, halfZ: 0.65 });
        }

        // Hyper-Detailed 3D Abandoned Metro Subway Carriage on the rails (z = -4.2)
        const trainGroup = new THREE.Group();
        trainGroup.position.set(0, -0.92, -4.55);

        // Corrugated weathered stainless-steel subway siding texture with grime, rust & blue-amber stripe
        const trc = document.createElement('canvas');
        trc.width = 512; trc.height = 256;
        const trg = trc.getContext('2d');
        trg.fillStyle = '#626c75';
        trg.fillRect(0, 0, 512, 256);
        // Horizontal brushed steel fluting ribs (classic subway car siding)
        for (let y = 0; y < 256; y += 8) {
          trg.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(15,23,42,0.16)';
          trg.fillRect(0, y, 512, 3);
        }
        // Metro livery stripe (weathered teal-blue + amber-rust)
        trg.fillStyle = '#1e4d5c';
        trg.fillRect(0, 128, 512, 30);
        trg.fillStyle = '#b45309';
        trg.fillRect(0, 158, 512, 10);
        // Rust streaks & grime along bottom skirt
        for (let i = 0; i < 600; i++) {
          trg.fillStyle = i % 3 === 0 ? 'rgba(92,48,26,0.28)' : 'rgba(18,22,26,0.22)';
          trg.fillRect((i * 71) % 512, 168 + (i * 19) % 88, 4 + (i % 8), 8 + (i % 18));
        }
        const trainSkinTex = new THREE.CanvasTexture(trc);
        trainSkinTex.wrapS = trainSkinTex.wrapT = THREE.RepeatWrapping;
        trainSkinTex.repeat.set(3, 1);

        const bodyMat = new THREE.MeshStandardMaterial({ map: trainSkinTex, color: 0xb8c2cc, roughness: 0.56, metalness: 0.48 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b424b, roughness: 0.72, metalness: 0.35 });
        const chassisMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.8, metalness: 0.5 });
        const doorSteelMat = new THREE.MeshStandardMaterial({ color: 0x7b8691, roughness: 0.42, metalness: 0.62 });
        const rubberMat = new THREE.MeshLambertMaterial({ color: 0x111317 });
        const glassMat = new THREE.MeshStandardMaterial({ color: 0x16222c, emissive: 0x1c2f2a, emissiveIntensity: 0.45, roughness: 0.15, metalness: 0.35 });
        const poleMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.6 });

        // Undercarriage steel chassis + 2 Bogie Wheel Trucks resting directly on the steel rails!
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.38, 2.55), chassisMat);
        chassis.position.y = 0.46;
        trainGroup.add(chassis);
        [-5.8, 5.8].forEach((bx) => {
          const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 1.95), chassisMat);
          bogie.position.set(bx, 0.22, 0);
          trainGroup.add(bogie);
          [-0.85, 0.85].forEach((wx) => {
            [-0.78, 0.78].forEach((wz) => {
              const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 14), rustMat);
              wheel.rotation.x = Math.PI / 2;
              wheel.position.set(bx + wx, 0.24, wz);
              trainGroup.add(wheel);
            });
          });
        });

        // Main subway carriage hull (18.2m long, 2.8m tall, 2.75m wide)
        const trainBody = new THREE.Mesh(new THREE.BoxGeometry(18.2, 2.75, 2.75), bodyMat);
        trainBody.position.y = 2.02;
        trainGroup.add(trainBody);

        // Rounded vaulted subway roof + 3 roof AC / ventilation units
        const roofArch = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 18.1, 14, 1, false, 0, Math.PI), roofMat);
        roofArch.rotation.z = Math.PI / 2;
        roofArch.scale.set(0.32, 1, 1);
        roofArch.position.y = 3.38;
        trainGroup.add(roofArch);
        // High-detail 3D Metro Station split into 3 parts (<20MB each for GitHub upload) with raw GitHub fallback
        const RAW_GLB_BASE = 'https://raw.githubusercontent.com/revilend/backrooms-game/main/models/';
        const loadGlbWithFallback = (fname, onOk, onErr) => {
          if (typeof gltfLoader === 'undefined') { if (onErr) onErr(); return; }
          gltfLoader.load(REPO_GLB_BASE + fname, onOk, undefined, () => {
            gltfLoader.load(RAW_GLB_BASE + fname, onOk, undefined, () => { if (onErr) onErr(); });
          });
        };
        if (typeof gltfLoader !== 'undefined') {
          const stRoot = new THREE.Group();
          metroLobbyGroup.add(stRoot);
          const onMetroGlb = (gltf) => {
            try {
              const st = gltf.scene;
              if (typeof stripGltfLights === 'function') stripGltfLights(st);
              st.updateMatrixWorld(true);
              const _tb = new THREE.Box3();
              st.traverse((o) => {
                if (o.isMesh) {
                  const nm = o.name || '';
                  if (/subway_car|trains_01|seats\.|railing_v/i.test(nm)) {
                    o.visible = false;
                    return;
                  }
                  if (!/road_rails|tile_tile|tiles|concrete|tactile/i.test(nm)) {
                    _tb.setFromObject(o);
                    // Hide ALL 86 parked-train meshes (doors, glass, seats, handrails, chassis) inside exact train track volume
                    if (_tb.min.x >= -10.1 && _tb.max.x <= -5.7 && _tb.max.y <= -0.1 && _tb.min.z >= 24.0 && _tb.max.z <= 49.0) {
                      o.visible = false;
                      return;
                    }
                  }
                }
                if (o.isMesh && o.material) {
                  o.frustumCulled = false;
                  const mats = Array.isArray(o.material) ? o.material : [o.material];
                  mats.forEach((mt) => {
                    if (mt.metalness !== undefined && mt.metalness > 0.35) mt.metalness = 0.2;
                    if (mt.roughness !== undefined && mt.roughness < 0.4) mt.roughness = 0.65;
                    mt.side = mt.transparent ? THREE.DoubleSide : THREE.FrontSide;
                    if (!mt.transparent) mt.depthWrite = true;
                    mt.needsUpdate = true;
                  });
                }
              });
              stRoot.add(st);
              // Exact 1:1 alignment verified from Elbolillo metro.glb (22.8m x 13.0m x 67.0m):
              // rotY = -PI/2 maps (x, y, z) -> (-z, y, x):
              // Platform floor y=-4.05 + 4.05 => Y=0.00m | Track x=-7.64 + 3.09 => Z=-4.55m (exact trainGroup.z!)
              // Yellow edge x=-4.81 + 3.09 => Z=-1.72m | Back tiled wall x=+3.15 + 3.09 => Z=+6.24m
              stRoot.scale.setScalar(1.0);
              stRoot.rotation.y = -Math.PI / 2;
              stRoot.position.set(16.0, 4.05, 3.09);
              // Hide 100% of procedural station geometry so ONLY the real metro.glb + animated train are visible!
              procStationGroup.visible = false;
              // Clean platform boundaries matching real metro.glb platform (X: -20..+20, Z: -1.8..+5.9)
              metroBoxes.length = 0;
              metroBoxes.push({ x: 0, z: 6.15, halfX: 22.0, halfZ: 0.45 });       // Back tiled wall
              metroBoxes.push({ x: -12.0, z: -2.05, halfX: 9.6, halfZ: 0.40 });   // Track edge left of doors
              metroBoxes.push({ x: 12.0, z: -2.05, halfX: 9.6, halfZ: 0.40 });    // Track edge right of doors
              metroBoxes.push({ x: 0, z: -5.85, halfX: 9.2, halfZ: 0.35 });       // Train far interior wall
              metroBoxes.push({ x: -8.6, z: -4.2, halfX: 0.4, halfZ: 2.0 });      // Train left interior end
              metroBoxes.push({ x: 8.6, z: -4.2, halfX: 0.4, halfZ: 2.0 });       // Train right interior end
              metroBoxes.push({ x: -20.5, z: 2.0, halfX: 0.6, halfZ: 5.0 });      // Left tunnel/stairs end
              metroBoxes.push({ x: 20.5, z: 2.0, halfX: 0.6, halfZ: 5.0 });       // Right tunnel end
              // Auto-extract solid collision boxes for EVERY pillar, trash can (chelak), bench & column inside metro.glb!
              stRoot.updateMatrixWorld(true);
              const _mb = new THREE.Box3(), _msz = new THREE.Vector3(), _mctr = new THREE.Vector3();
              st.traverse((o) => {
                if (!o.isMesh || !o.visible) return;
                const nm = (o.name || '').toLowerCase();
                if (/floor|ground|tile_tile|tactile|rail|track|ceil|roof|wire|cable|lamp|light|sign|poster|decal/.test(nm)) return;
                _mb.setFromObject(o);
                _mb.getSize(_msz); _mb.getCenter(_mctr);
                if (!isFinite(_mctr.x) || !isFinite(_mctr.z)) return;
                if (_mb.min.y > 1.75 || _mb.max.y < 0.38) return;
                if (_mctr.z < -1.75 || _mctr.z > 5.95 || Math.abs(_mctr.x) > 19.6) return;
                if (_msz.x > 2.8 || _msz.z > 2.8 || (_msz.x < 0.22 && _msz.z < 0.22)) return;
                if (Math.hypot(_mctr.x - 0, _mctr.z - 1.8) < 1.25) return;
                metroBoxes.push({
                  x: _mctr.x,
                  z: _mctr.z,
                  halfX: Math.min(1.25, Math.max(0.28, _msz.x * 0.46)),
                  halfZ: Math.min(1.25, Math.max(0.28, _msz.z * 0.46)),
                  isProp: true
                });
              });
              // Warm overhead subway ceiling lights along the 44m platform
              if (!stRoot.userData.lightsAdded) {
                stRoot.userData.lightsAdded = true;
                [[-12, 4.1, 1.5], [-4, 4.1, 1.5], [4, 4.1, 1.5], [12, 4.1, 1.5]].forEach(([lx, ly, lz]) => {
                  const hl = new THREE.PointLight(0xeef6f2, 1.15, 22, 1.35);
                  hl.position.set(lx, ly, lz);
                  metroLobbyGroup.add(hl);
                });
              }
              if (trainGroup) trainGroup.position.y = -1.45;
              window.__zulmatMetroGlbReady = true;
              const stOvEl = document.getElementById('start-overlay');
              if (stOvEl) stOvEl.classList.add('glb-ready');
            } catch (e) {}
          };
          loadGlbWithFallback('metro.glb', onMetroGlb, () => {});
        }
        if (typeof gltfLoader !== 'undefined') {
          loadGlbWithFallback('subway_train.glb', (gltf) => {
            const tm = gltf.scene;
            stripGltfLights(tm);
            // Hide floating "Please Read!" sign plane inside Transperth A-series GLB (creator credited in Credits)
            let isTransperth = false;
            const _toRemove = [];
            tm.traverse((o) => {
              const nm = o.name || '';
              if (/please.?read|^plane$|pantograph/i.test(nm) || (o.material && o.material.name && /please.?read/i.test(o.material.name))) {
                o.visible = false;
                _toRemove.push(o);
                isTransperth = true;
              }
              if (o.isMesh) {
                o.frustumCulled = false;
                if (o.material) {
                  const mats = Array.isArray(o.material) ? o.material : [o.material];
                  mats.forEach((mt) => {
                    mt.side = mt.transparent ? THREE.DoubleSide : THREE.FrontSide;
                    if (!mt.transparent) mt.depthWrite = true;
                    if (mt.metalness !== undefined && mt.metalness > 0.35) mt.metalness = 0.22;
                    mt.needsUpdate = true;
                  });
                }
              }
            });
            // Physically remove Plane (at Z=+9.4m) & pantograph BEFORE Box3 calculation so train is centered on tracks, not pushed into the wall!
            _toRemove.forEach((o) => { if (o.parent) o.parent.remove(o); });
            const clip0 = (gltf.animations && gltf.animations[0]) ? gltf.animations[0] : null;
            if (clip0 && clip0.name === 'Doors') isTransperth = true;
            tm.updateMatrixWorld(true);
            const tb = new THREE.Box3().setFromObject(tm);
            const tsz = new THREE.Vector3(); tb.getSize(tsz);
            if (tsz.z > tsz.x) tm.rotation.y = Math.PI / 2;
            // Rotate 180 deg so the intact exterior wall faces the platform (+Z) and the intact car end faces +X
            tm.rotation.y += Math.PI;
            tm.updateMatrixWorld(true);
            const tb2 = new THREE.Box3().setFromObject(tm);
            const tsz2 = new THREE.Vector3(); tb2.getSize(tsz2);
            // Transperth A-series has tall roof pantograph (6.18m total -> 0.80 scale puts car roof at 3.2m inside 4.7m tunnel)
            const sc = isTransperth ? 0.96 : (3.05 / Math.max(0.1, tsz2.y));
            tm.scale.setScalar(sc);
            tm.updateMatrixWorld(true);
            const tb3 = new THREE.Box3().setFromObject(tm);
            const tctr = new THREE.Vector3(); tb3.getCenter(tctr);
            // Align door doorway cleanly with platform center X=0
            tm.position.set(-tctr.x + (isTransperth ? 4.2 : 0), 0.08 - tb3.min.y, -tctr.z);
            tm.updateMatrixWorld(true);
            const tbCab = new THREE.Box3().setFromObject(tm);
            trainGroup.children.forEach((c) => { c.visible = false; });
            trainGroup.add(tm);
            // Solid Driver Cab End Caps on both ends of the GLB train so neither front nor rear ever looks open/sliced
            try {
              const cabW = Math.min(3.05, Math.max(2.35, tbCab.max.z - tbCab.min.z));
              const cabH = Math.min(3.35, Math.max(2.55, tbCab.max.y - tbCab.min.y));
              const cabY = tbCab.min.y + cabH * 0.5;
              const cabZ = (tbCab.min.z + tbCab.max.z) * 0.5;
              [
                { ex: tbCab.max.x, dir: 1 },
                { ex: tbCab.min.x, dir: -1 }
              ].forEach(({ ex, dir }) => {
                const cabGrp = new THREE.Group();
                cabGrp.position.set(ex - dir * 0.12, cabY, cabZ);
                const nose = new THREE.Mesh(new THREE.BoxGeometry(0.46, cabH * 0.94, cabW * 0.96), bodyMat);
                const roofCap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, cabW * 0.92), roofMat);
                roofCap.position.y = cabH * 0.48;
                const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.42, cabW * 0.94), chassisMat);
                skirt.position.y = -cabH * 0.40;
                const wind = new THREE.Mesh(new THREE.BoxGeometry(0.10, cabH * 0.34, cabW * 0.72), glassMat);
                wind.position.set(dir * 0.22, cabH * 0.14, 0);
                cabGrp.add(nose, roofCap, skirt, wind);
                [-cabW * 0.30, cabW * 0.30].forEach((hz) => {
                  const hl = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.13, 0.13, 0.10, 12),
                    new THREE.MeshBasicMaterial({ color: dir > 0 ? 0xfef08a : 0xef4444 })
                  );
                  hl.rotation.z = Math.PI / 2;
                  hl.position.set(dir * 0.24, -cabH * 0.22, hz);
                  cabGrp.add(hl);
                });
                const cpl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.44), rustMat);
                cpl.position.set(dir * 0.36, -cabH * 0.44, 0);
                cabGrp.add(cpl);
                trainGroup.add(cabGrp);
              });
            } catch (_cabErr) {}
            // Wire built-in GLB door-opening animation (Transperth Doors: 0.0->1.50s | Legacy: 3.875->4.250s)
            metroTrain.doorT0 = isTransperth ? 0.0 : 3.875;
            metroTrain.doorT1 = isTransperth ? 1.50 : 4.250;
            if (clip0) {
              const mixer = new THREE.AnimationMixer(tm);
              const act = mixer.clipAction(clip0);
              act.play();
              metroTrain.glbMixer = mixer;
              metroTrain.glbAction = act;
              mixer.setTime(metroTrain.doorT0 + (metroTrain.doorT1 - metroTrain.doorT0) * (metroTrain.openAmt || 0));
            }
            const cabLight = new THREE.PointLight(0xfffbeb, 0.72, 16);
            cabLight.position.set(0, 2.55, 0);
            trainGroup.add(cabLight);
            // Diegetic 3D Glowing Touchscreen Panel mounted inside the train right beside the doorway!
            if (!metroTrain.touchPanel) {
              const tpGrp = new THREE.Group();
              tpGrp.position.set(1.65, 2.45, 0.55);
              tpGrp.rotation.y = -0.42;
              const bezel = new THREE.Mesh(
                new THREE.BoxGeometry(0.68, 0.46, 0.06),
                new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.7 })
              );
              const scCv = document.createElement('canvas');
              scCv.width = 512; scCv.height = 320;
              const scCtx = scCv.getContext('2d');
              scCtx.fillStyle = '#04121c';
              scCtx.fillRect(0, 0, 512, 320);
              scCtx.strokeStyle = '#38bdf8';
              scCtx.lineWidth = 6;
              scCtx.strokeRect(10, 10, 492, 300);
              scCtx.fillStyle = 'rgba(56,189,248,0.16)';
              scCtx.fillRect(22, 22, 468, 52);
              scCtx.fillStyle = '#7dd3fc';
              scCtx.font = 'bold 24px monospace';
              scCtx.textAlign = 'center';
              scCtx.fillText('ZULMAT METRO // TERMINAL', 256, 56);
              scCtx.fillStyle = '#facc15';
              scCtx.font = 'bold 38px sans-serif';
              scCtx.fillText('BEKAT TANLASH', 256, 152);
              scCtx.fillStyle = 'rgba(34,197,94,0.22)';
              scCtx.fillRect(86, 194, 340, 68);
              scCtx.strokeStyle = '#4ade80';
              scCtx.lineWidth = 4;
              scCtx.strokeRect(86, 194, 340, 68);
              scCtx.fillStyle = '#86efac';
              scCtx.font = 'bold 26px monospace';
              scCtx.fillText('[ SENSORLI PANEL ]', 256, 238);
              const scTex = new THREE.CanvasTexture(scCv);
              const screenMesh = new THREE.Mesh(
                new THREE.PlaneGeometry(0.60, 0.38),
                new THREE.MeshBasicMaterial({ map: scTex })
              );
              screenMesh.position.z = 0.036;
              screenMesh.name = 'metro_touch_screen';
              const tpGlow = new THREE.PointLight(0x38bdf8, 0.9, 4.5);
              tpGlow.position.set(0, 0, 0.35);
              tpGrp.add(bezel, screenMesh, tpGlow);
              trainGroup.add(tpGrp);
              metroTrain.touchPanel = screenMesh;
              metroTrain.touchPanelGroup = tpGrp;
            }
          });
        }
        [-5.2, 0, 5.2].forEach((ax) => {
          const acUnit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, 1.55), darkMetalMat);
          acUnit.position.set(ax, 3.84, 0);
          trainGroup.add(acUnit);
        });

        // 3 Sets of Double Sliding Subway Doors + Rubber Seals + Recessed Passenger Windows + Interior Grab Poles!
        [-5.6, 0, 5.6].forEach((dx) => {
          // Recessed dark doorway interior cavity (visible when center doors slide open!)
          const dFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 2.25, 0.1), rubberMat);
          dFrame.position.set(dx, 1.76, 1.34);
          trainGroup.add(dFrame);
          if (dx === 0) {
            // Warm dim interior carriage backdrop so open center doors look inviting & deep
            const cabBg = new THREE.Mesh(
              new THREE.PlaneGeometry(1.58, 2.16),
              new THREE.MeshBasicMaterial({ color: 0x263238 })
            );
            cabBg.position.set(0, 1.76, 1.395);
            trainGroup.add(cabBg);
          }
          // Left & Right sliding steel door leaves with tall vertical windows
          [-0.4, 0.4].forEach((leaf) => {
            const leafGrp = new THREE.Group();
            leafGrp.position.set(dx + leaf, 1.76, 1.40);
            const dLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.15, 0.08), doorSteelMat);
            leafGrp.add(dLeaf);
            const dWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.10), glassMat);
            dWin.position.set(0, 0.40, 0.01);
            leafGrp.add(dWin);
            trainGroup.add(leafGrp);
            if (dx === 0) {
              if (leaf < 0) metroTrain.doorL = leafGrp;
              else metroTrain.doorR = leafGrp;
            }
          });
          // Yellow subway safety handrail visible inside door window
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.9, 8), poleMat);
          pole.position.set(dx, 1.85, 1.24);
          trainGroup.add(pole);
        });

        // Large panoramic passenger side windows between doors (with dark rubber gaskets)
        [-2.8, 2.8, -8.0, 8.0].forEach((wx) => {
          const wW = Math.abs(wx) > 6 ? 1.45 : 2.95;
          const wGasket = new THREE.Mesh(new THREE.BoxGeometry(wW + 0.12, 1.12, 0.08), rubberMat);
          wGasket.position.set(wx, 2.28, 1.36);
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(wW, 0.98, 0.1), glassMat);
          wPane.position.set(wx, 2.28, 1.37);
          trainGroup.add(wGasket, wPane);
        });

        // Front & Rear Driver Cab Windows, Dual Glowing Warm Headlights, Red Tail Lights & Steel Couplers!
        [-9.12, 9.12].forEach((ex) => {
          const dir = ex > 0 ? 1 : -1;
          const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 1.9), glassMat);
          cabWin.position.set(ex, 2.38, 0);
          trainGroup.add(cabWin);
          // Headlights
          [-0.75, 0.75].forEach((hz) => {
            const hl = new THREE.Mesh(
              new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12),
              new THREE.MeshBasicMaterial({ color: dir > 0 ? 0xfef08a : 0xef4444 })
            );
            hl.rotation.z = Math.PI / 2;
            hl.position.set(ex + dir * 0.02, 1.18, hz);
            trainGroup.add(hl);
          });
          // Heavy steel rail coupler bumper
          const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.48), rustMat);
          coupler.position.set(ex + dir * 0.32, 0.56, 0);
          trainGroup.add(coupler);
        });

        // Glowing LED Destination Route Board above center doors: "LEVEL 1: POYEZD"
        const trainSign = new THREE.Mesh(
          new THREE.PlaneGeometry(3.4, 0.82),
          new THREE.MeshBasicMaterial({ map: makeMetroSign('METRO POYEZDI', 'BEKAT: LEVEL 0 -> LEVEL 1', '#0f172a', '#38bdf8') })
        );
        trainSign.position.set(0, 3.65, 1.42);
        trainGroup.add(trainSign);
        const trainGlow = new THREE.PointLight(0x38bdf8, 0.55, 8);
        trainGlow.position.set(0, 2.6, 2.0);
        trainGroup.add(trainGlow);
        metroTrain.group = trainGroup;
        metroLobbyGroup.add(trainGroup);

        // Station Main Overhead Nameplate Sign ("TASHLANDIQ METRO • XAVFSIZ LOBBI")
        const mainSign = new THREE.Mesh(
          new THREE.PlaneGeometry(4.6, 1.05),
          new THREE.MeshBasicMaterial({ map: makeMetroSign('TASHLANDIQ METRO', 'BACKROOMS XAVFSIZ LOBBI', '#111827', '#facc15') })
        );
        mainSign.position.set(0, 4.35, 6.52);
        mainSign.rotation.y = Math.PI;
        procStationGroup.add(mainSign);

        // Ascending Concrete Exit Staircase (Tepaga ko'tariladigan zina, x = 0, z = 5.4..8.4)
        const stairGrp = new THREE.Group();
        const stepMat = new THREE.MeshLambertMaterial({ color: 0x6b7280 });
        const railMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
        const stairBackGlow = new THREE.Mesh(
          new THREE.PlaneGeometry(2.8, 3.6),
          new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
        );
        stairBackGlow.rotation.y = Math.PI;
        stairBackGlow.position.set(0, 2.3, 8.6);
        stairGrp.add(stairBackGlow);
        for (let si = 0; si < 10; si++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.34), stepMat);
          step.position.set(0, 0.12 + si * 0.24, 5.55 + si * 0.30);
          stairGrp.add(step);
        }
        [-1.36, 1.36].forEach((rx) => {
          const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 3.2), concreteMat);
          sideWall.position.set(rx, 1.4, 7.0);
          stairGrp.add(sideWall);
          const handRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.3), railMat);
          handRail.position.set(rx * 0.92, 1.85, 6.95);
          handRail.rotation.x = -0.66;
          stairGrp.add(handRail);
        });
        const stairLight = new THREE.PointLight(0xfde68a, 1.35, 11);
        stairLight.position.set(0, 3.1, 7.6);
        stairGrp.add(stairLight);
        procStationGroup.add(stairGrp);
        if (window.__zulmatMakeGraffitiTex) {
          const mg1 = new THREE.Mesh(
            new THREE.PlaneGeometry(2.0, 2.0),
            new THREE.MeshBasicMaterial({ map: window.__zulmatMakeGraffitiTex('bacteria'), transparent: true, opacity: 0.72, depthWrite: false })
          );
          mg1.position.set(-7.6, 1.85, 6.53); mg1.rotation.y = Math.PI;
          const mg2 = new THREE.Mesh(
            new THREE.PlaneGeometry(2.0, 2.0),
            new THREE.MeshBasicMaterial({ map: window.__zulmatMakeGraffitiTex('noexit'), transparent: true, opacity: 0.72, depthWrite: false })
          );
          mg2.position.set(7.6, 1.85, 6.53); mg2.rotation.y = Math.PI;
          procStationGroup.add(mg1, mg2);
        }

        // Platform Boundary Collisions (keep player safely on the 28m x 8.4m platform!)
        metroBoxes.push({ x: 0, z: 6.85, halfX: 14.5, halfZ: 0.45 });     // Back wall
        // Track drop-off edge with open boarding gap at train doors (x: -2.2 .. +2.2) so player can walk inside!
        metroBoxes.push({ x: -8.35, z: -2.05, halfX: 6.15, halfZ: 0.45 });
        metroBoxes.push({ x: 8.35, z: -2.05, halfX: 6.15, halfZ: 0.45 });
        metroBoxes.push({ x: 0, z: -4.15, halfX: 8.5, halfZ: 0.35 });     // Train far interior wall
        metroBoxes.push({ x: -7.8, z: -3.1, halfX: 0.4, halfZ: 1.4 });     // Train left interior end
        metroBoxes.push({ x: 7.8, z: -3.1, halfX: 0.4, halfZ: 1.4 });      // Train right interior end
        metroBoxes.push({ x: -13.9, z: 2.4, halfX: 0.5, halfZ: 5.0 });    // Left tunnel wall
        metroBoxes.push({ x: 13.9, z: 2.4, halfX: 0.5, halfZ: 5.0 });     // Right tunnel wall

        // --- Load REAL Internet 3D Metro Station Props (KhronosGroup glTF-Sample-Assets + Webaverse via jsDelivr!) ---
        const METRO_PROPS = [
          // Vintage standing station street lanterns flanking the platform
          { url: REPO_GLB_BASE + 'streetlamp.glb', h: 3.1, spots: [{ x: -11.4, z: 0.2, rot: 0.4 }, { x: 11.4, z: 0.2, rot: -0.4 }], solid: true },
          // Abandoned metro drinks vending coolers along back tiled wall
          { url: REPO_GLB_BASE + 'vending_machine.glb', h: 2.15, spots: [{ x: -9.8, z: 5.75, rot: 0 }, { x: 9.8, z: 5.75, rot: 0 }], solid: true },
          // Industrial hanging metal station lamps above platform
          { url: REPO_GLB_BASE + 'streetlamp.glb', h: 0.85, ceiling: true, spots: [{ x: -9, z: 2.2, rot: 0 }, { x: -3, z: 2.2, rot: 0 }, { x: 3, z: 2.2, rot: 0 }, { x: 9, z: 2.2, rot: 0 }] },
          // Abandoned explorer tripod camera left on the platform
          { url: REPO_GLB_BASE + 'crt_pc.glb', h: 1.55, spots: [{ x: -4.2, z: 0.6, rot: 2.4 }], solid: true },
          // Abandoned supply chest & retro boombox near benches
          { url: REPO_GLB_BASE + 'cabinet.glb', h: 0.85, spots: [{ x: 4.1, z: 5.5, rot: 2.9 }, { x: -11.8, z: 4.6, rot: 1.2 }], solid: true },
          { url: REPO_GLB_BASE + 'crt_pc.glb', h: 0.42, yOffset: 0.56, spots: [{ x: -5.4, z: 4.78, rot: 0.2 }] },
          // Damaged explorer helmet & metal water bottle on the right metro bench
          { url: REPO_GLB_BASE + 'cabinet.glb', h: 0.36, yOffset: 0.58, spots: [{ x: 5.1, z: 4.78, rot: 0.5 }] },
          { url: REPO_GLB_BASE + 'almond_water.glb', h: 0.28, yOffset: 0.56, spots: [{ x: 5.7, z: 4.75, rot: 0 }] },
          // Abandoned waiting chair near left station wall
          { url: REPO_GLB_BASE + 'bench.glb', h: 1.05, spots: [{ x: -7.5, z: 5.65, rot: 0.3 }, { x: 7.4, z: 5.65, rot: -0.35 }], solid: true }
        ];

        METRO_PROPS.forEach((item) => {
          try {
            gltfLoader.load(
              item.url,
              (gltf) => {
                const srcObj = gltf.scene;
                stripGltfLights(srcObj);
                srcObj.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(srcObj);
                const sz = new THREE.Vector3(), ctr = new THREE.Vector3();
                box.getSize(sz); box.getCenter(ctr);
                const sc = item.h / (sz.y || 1);
                item.spots.forEach((sp) => {
                  const cl = srcObj.clone();
                  cl.scale.setScalar(sc);
                  const baseY = item.ceiling
                    ? (4.95 - sz.y * sc)
                    : ((-box.min.y * sc) + (item.yOffset || 0));
                  cl.position.set(sp.x - ctr.x * sc, baseY, sp.z - ctr.z * sc);
                  cl.rotation.y = sp.rot || 0;
                  procStationGroup.add(cl);
                  if (item.solid) {
                    cl.updateMatrixWorld(true);
                    const pb = new THREE.Box3().setFromObject(cl);
                    const psz = new THREE.Vector3(), pctr = new THREE.Vector3();
                    pb.getSize(psz); pb.getCenter(pctr);
                    metroBoxes.push({
                      x: pctr.x,
                      z: pctr.z,
                      halfX: Math.min(1.1, Math.max(0.32, psz.x * 0.44)),
                      halfZ: Math.min(1.1, Math.max(0.32, psz.z * 0.44))
                    });
                  }
                });
              },
              undefined,
              () => {}
            );
          } catch (e) {}
        });
      })();

      // =========================================================================
      // BUILD LEVEL 1: HABITABLE ZONE (2 Massive Concrete Parking Garages + Connected East Concrete Maze + 6 Generators + Intense Blackouts!)
      // =========================================================================
      const l1Generators = [];
      const l1FuelCans = [];
      const l1Lockers = [];
      const l1Exit = { x: 0, z: -64.5, unlocked: true, doorPivot: null, signMat: null, light: null };
      const l1Spawn = new THREE.Vector3(0, 1.65, 26);
      const l1MonsterSpawn = new THREE.Vector3(44, 0, -6);

      function buildLevel1HabitableZone() {
        setTimeout(() => {
          spawnVentDuct(level1Group, l1Boxes, -12, 14, 6.2, 0);
          spawnVentDuct(level1Group, l1Boxes, 16, -24, 5.8, Math.PI / 2);
          spawnJumpLedge(level1Group, 'level1', 12, -16, 2.8, 2.8, 1.05);
        }, 0);
        l1Boxes.length = 0; l1FuelCans.length = 0; l1Generators.length = 0; l1Lockers.length = 0;
        const H = 4.6;
        const l1WallMat = new THREE.MeshLambertMaterial({ map: l1WallTex });
        const l1BeamMat = new THREE.MeshLambertMaterial({ color: 0x374151 });
        const crateMat = new THREE.MeshLambertMaterial({ map: (window.__zulmatMakeCrateTex ? window.__zulmatMakeCrateTex() : null), color: window.__zulmatMakeCrateTex ? 0xffffff : 0x7c5c3a });
        const pipeMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.45 });
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
        const lampHousingMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
        const lampTubeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
        const l1CeilLights = [];

        function addWall(x, z, w, d) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), l1WallMat);
          m.position.set(x, H / 2, z);
          level1Group.add(m);
          l1Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        }

        const floorTexBig = l1FloorTex.clone();
        floorTexBig.needsUpdate = true;
        floorTexBig.repeat.set(26, 26);
        const ceilTexBig = l1CeilTex.clone();
        ceilTexBig.needsUpdate = true;
        ceilTexBig.repeat.set(26, 26);

        const l1Floor = new THREE.Mesh(new THREE.PlaneGeometry(116, 112), new THREE.MeshLambertMaterial({ map: floorTexBig }));
        l1Floor.rotation.x = -Math.PI / 2;
        l1Floor.position.set(18, 0, -18);
        l1Floor.receiveShadow = true;
        level1Group.add(l1Floor);

        const l1Ceil = new THREE.Mesh(new THREE.PlaneGeometry(116, 112), new THREE.MeshLambertMaterial({ map: ceilTexBig }));
        l1Ceil.rotation.x = Math.PI / 2;
        l1Ceil.position.set(18, H, -18);
        level1Group.add(l1Ceil);

        // --- OUTER PERIMETER WALLS OF THE 3-WING CONCRETE WAREHOUSE ---
        addWall(18, 32, 102, 1.2);      // South wall (Main Garage + East Maze)
        addWall(-32, -18, 1.2, 102);    // West wall (Main Garage + North 2nd Garage)
        addWall(0, -68, 66, 1.2);       // North far wall (2nd Garage Exit wall)
        addWall(68, 0, 1.2, 66);        // East far wall (Maze outer wall)
        addWall(50, -32, 38, 1.2);      // North wall of East Maze
        addWall(32, -50, 1.2, 38);      // East wall of North 2nd Garage

        // --- DIVIDER WALLS WITH REINFORCED ARCHWAY HEADERS ---
        addWall(-26, -32, 12, 1.4);
        addWall(0, -32, 22, 1.4);
        addWall(26, -32, 12, 1.4);
        [-15.5, 15.5].forEach((ax) => {
          const hdr = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.1, 1.5), l1BeamMat);
          hdr.position.set(ax, H - 0.55, -32);
          level1Group.add(hdr);
        });

        addWall(32, 25, 1.4, 14);
        addWall(32, -1, 1.4, 22);
        addWall(32, -26, 1.4, 12);
        [14, -16].forEach((az) => {
          const hdr = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 9.0), l1BeamMat);
          hdr.position.set(32, H - 0.55, az);
          level1Group.add(hdr);
        });

        // --- OVERHEAD INDUSTRIAL RED SPRINKLER PIPES & FLUORESCENT LIGHT FIXTURES ---
        const redPipeMat = new THREE.MeshLambertMaterial({ color: 0xb91c1c });
        [-18, 0, 18, 48].forEach((px) => {
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 92, 8), redPipeMat);
          pipe.rotation.x = Math.PI / 2;
          pipe.position.set(px, H - 0.28, -18);
          level1Group.add(pipe);
        });
        [
          [0, 22], [-14, 6], [14, 6], [-14, -14], [14, -14],
          [-14, -44], [14, -44], [0, -58], [46, 14], [54, -12]
        ].forEach(([lx, lz], idx) => {
          const fix = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.45), lampHousingMat);
          fix.position.set(lx, H - 0.16, lz);
          const tube = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.3), lampTubeMat);
          tube.position.set(lx, H - 0.22, lz);
          level1Group.add(fix, tube);
          if (idx % 2 === 0) {
            const pl = new THREE.PointLight(0xdbeafe, 0, 20);
            pl.position.set(lx, H - 0.55, lz);
            level1Group.add(pl);
            l1CeilLights.push(pl);
          }
        });

        // --- GARAGE FLOOR LANE STRIPES ---
        [[-8, 0, 0.24, 52], [8, 0, 0.24, 52], [-8, -48, 0.24, 28], [8, -48, 0.24, 28]].forEach(([sx, sz, sw, sd]) => {
          const st = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), stripeMat);
          st.rotation.x = -Math.PI / 2;
          st.position.set(sx, 0.02, sz);
          level1Group.add(st);
        });

        // Hazard stripe band texture for concrete garage pillars
        const hzc = document.createElement('canvas'); hzc.width = 128; hzc.height = 64;
        const hzg = hzc.getContext('2d');
        hzg.fillStyle = '#eab308'; hzg.fillRect(0, 0, 128, 64);
        hzg.fillStyle = '#111827';
        for (let hx = -64; hx < 192; hx += 32) {
          hzg.beginPath(); hzg.moveTo(hx, 64); hzg.lineTo(hx + 16, 64); hzg.lineTo(hx + 48, 0); hzg.lineTo(hx + 32, 0); hzg.closePath(); hzg.fill();
        }
        const hazBandMat = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(hzc) });
        // --- WING A: MAIN GARAGE CONCRETE PILLARS ---
        for (let px = -22; px <= 22; px += 11) {
          for (let pz = -20; pz <= 20; pz += 10) {
            if (Math.abs(px) < 4 && pz > 18) continue;
            addWall(px, pz, 1.6, 1.6);
            const hb = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.56, 1.66), hazBandMat);
            hb.position.set(px, 1.15, pz); level1Group.add(hb);
          }
        }

        // --- WING B: SECOND NORTH GARAGE (x: -32..32, z: -68..-32) ---
        for (let px = -20; px <= 20; px += 10) {
          for (let pz = -58; pz <= -40; pz += 9) {
            if (Math.abs(px) < 4 && pz < -55) continue;
            addWall(px, pz, 1.7, 1.7);
            const hb = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.56, 1.76), hazBandMat);
            hb.position.set(px, 1.15, pz); level1Group.add(hb);
          }
        }
        addWall(-14, -49, 14, 1.1);
        addWall(14, -49, 14, 1.1);
        addWall(0, -40, 1.1, 10);

        // --- WING C: CONNECTED EAST CONCRETE WAREHOUSE MAZE (x: 32..68, z: -32..32) ---
        addWall(42, 20, 1.1, 18);
        addWall(54, 24, 16, 1.1);
        addWall(52, 12, 20, 1.1);
        addWall(60, 4, 1.1, 16);
        addWall(44, 2, 14, 1.1);
        addWall(40, -10, 1.1, 18);
        addWall(52, -8, 16, 1.1);
        addWall(58, -19, 1.1, 16);
        addWall(46, -22, 14, 1.1);

        // Warehouse Wooden Supply Crates across all 3 wings
        [
          [-16, 14], [16, 14], [-16, -6], [16, -6], [-6, 4], [7, -14],
          [-24, -42], [24, -42], [-22, -58], [22, -58],
          [38, 26], [62, 18], [46, -2], [62, -26]
        ].forEach(([cx, cz]) => {
          const cr = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.35, 1.6), crateMat);
          cr.position.set(cx, 0.68, cz);
          level1Group.add(cr);
          l1Boxes.push({ x: cx, z: cz, halfX: 0.85, halfZ: 0.85, isProp: true });
        });

        window.__zulmatL1Lights = { tubeMat: lampTubeMat, points: l1CeilLights };
        // 6 Diesel Generators (3 require Gasoline Cans!) — turn all ON to restore warehouse power & unlock Exit
        const genCoords = [
          [-25, 16], [24, -18],
          [62, 26], [62, -12],
          [-25, -60], [25, -60]
        ];
        const genYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.35 });
        const genDark = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6, metalness: 0.55 });
        genCoords.forEach(([gx, gz]) => {
          const gg = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 0.95), genYellow);
          body.position.y = 0.58;
          const eng = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 0.72), genDark);
          eng.position.set(0.15, 1.18, 0);
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.65, 8), genDark);
          pipe.position.set(-0.55, 1.42, 0);
          const lampMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
          const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), lampMat);
          beacon.position.set(0, 1.65, 0);
          const gLight = new THREE.PointLight(0xef4444, 0.85, 8);
          gLight.position.set(0, 1.85, 0);
          gg.add(body, eng, pipe, beacon, gLight);
          gg.position.set(gx, 0, gz);
          level1Group.add(gg);
          const needsFuel = (l1Generators.length % 2 === 1);
          l1Generators.push({ x: gx, z: gz, active: false, needsFuel, lampMat, light: gLight, mesh: gg });
          spawnRepoProp(gg, 'generator.glb', 0, 0, 0, 1.38, 0, { centerXZ: true, hideOldChildren: true });
          l1Boxes.push({ x: gx, z: gz, halfX: 0.85, halfZ: 0.55, isProp: true });
        });

        // 3 Red Gasoline Fuel Cans ("Benzin kanistrasi") across the 3 wings
        const fuelMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.45, roughness: 0.35 });
        [[-22, -4], [48, 22], [18, -56]].forEach(([fx, fz]) => {
          const fg = new THREE.Group();
          const can = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), fuelMat);
          can.position.y = 0.28;
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          cap.position.set(0.1, 0.62, 0);
          fg.add(can, cap);
          fg.position.set(fx, 0, fz);
          level1Group.add(fg);
          l1FuelCans.push({ x: fx, z: fz, mesh: fg, taken: false });
          spawnRepoProp(fg, 'jerrycan.glb', 0, 0, 0, 0.72, 0.4, { centerXZ: true, hideOldChildren: true });
        });

        // 10 Metal Hiding Lockers distributed across all 3 wings for survival
        [
          [-10, 24], [10, 24], [-28, 0], [26, 6],
          [38, 16], [54, 4], [48, -16],
          [-28, -46], [28, -46], [0, -56]
        ].forEach(([lx, lz]) => {
          const lg = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.35, 0.9), lockerBodyMat);
          body.position.y = 1.18;
          lg.add(body);
          lg.position.set(lx, 0, lz);
          level1Group.add(lg);
          const lkObj = { x: lx, z: lz, mesh: lg };
          l1Lockers.push(lkObj);
          l1Boxes.push({ x: lx, z: lz, halfX: 0.58, halfZ: 0.52, lockerRef: lkObj, isProp: true });
          spawnRepoProp(lg, 'locker.glb', 0, 0, 0, 2.35, 0, { centerXZ: true, hideOldChildren: true });
        });

        // Abandoned Cars parked INSIDE the Level 1 Concrete Garages (car.glb)
        [[-22, 18, 0.22], [22, -46, -Math.PI + 0.15]].forEach(([cx, cz, ry]) => {
          spawnRepoProp(level1Group, 'car.glb', cx, 0, cz, 2.45, ry, { centerXZ: true });
          l1Boxes.push({ x: cx, z: cz, halfX: 1.5, halfZ: 1.5, isProp: true });
        });

        // Level 1 Emergency Warehouse Exit Door at far North end of 2nd Garage (z = -67.2) - Always Open!
        const exG = new THREE.Group();
        exG.position.set(l1Exit.x, 0, -67.2);
        const steelM = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 });
        const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.45), steelM);
        frame.position.y = 1.7;
        exG.add(frame);
        const dPiv = new THREE.Group();
        dPiv.position.set(-1.3, 0, 0.1);
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 0.16), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.5 }));
        doorLeaf.position.set(1.3, 1.5, 0);
        dPiv.add(doorLeaf);
        exG.add(dPiv);
        const signM = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const signMesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 0.2), signM);
        signMesh.position.set(0, 3.65, 0.18);
        exG.add(signMesh);
        const eL = new THREE.PointLight(0xef4444, 1.1, 10);
        eL.position.set(0, 3.2, 0.8);
        exG.add(eL);
        level1Group.add(exG);
        l1Exit.z = -66.2;
        l1Exit.unlocked = false;
        l1Exit.doorPivot = dPiv;
        spawnRepoProp(dPiv, 'metal_door.glb', 1.1, 0, 0, 2.9, 0, { centerXZ: true, flatZ: true, hideOldChildren: true });
        l1Exit.signMat = signM;
        l1Exit.light = eL;
      }

      // =========================================================================
      // BUILD LEVEL 37: DON'T SPLASH (110m Flooded Poolrooms Obby + Dry Platforms, Sinking Blocks, Moving Bridges, Pebbles & Blind Sound-Hunting Monster "IT"!)
      // =========================================================================
      const l37Platforms = [];
      const l37Pebbles = [];
      const l37Switches = [];
      const l37Ripples = [];
      const l37Exit = { x: 0, z: -226, unlocked: true, portalMat: null, light: null };
      const l37Spawn = new THREE.Vector3(0, 2.55, 14);
      const l37MonsterSpawn = new THREE.Vector3(8, 0, -28);
      let l37WaterMesh = null;

      function buildLevel37DontSplash() {
        l37Boxes.length = 0; l37Pebbles.length = 0; l37Platforms.length = 0; l37Switches.length = 0;
        const W = 800, LEN = 800, H = 7.6;
        const pWallM = new THREE.MeshLambertMaterial({ map: pWallTex });
        const pFloorTexBig = pFloorTex.clone(); pFloorTexBig.needsUpdate = true; pFloorTexBig.repeat.set(72, 64);
        const pFloorM = new THREE.MeshLambertMaterial({ map: pFloorTexBig });
        const pCeilTexBig = pCeilTex.clone(); pCeilTexBig.needsUpdate = true; pCeilTexBig.repeat.set(72, 64);
        const pCeilM = new THREE.MeshLambertMaterial({ map: pCeilTexBig });
        const dryTileMat = new THREE.MeshLambertMaterial({ map: pWallTex, color: 0xe6f4f7 });
        const sinkTileMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
        const moveTileMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8 });
        const safeTileMat = new THREE.MeshLambertMaterial({ color: 0x34d399 });

        // Submerged pool floor (y = 0)
        const poolFloor = new THREE.Mesh(new THREE.PlaneGeometry(W, LEN), pFloorM);
        poolFloor.rotation.x = -Math.PI / 2;
        poolFloor.position.set(0, 0, -110);
        level37Group.add(poolFloor);

        // Translucent rippling turquoise water (y = 0.44m — touching it triggers a SPLASH!)
        l37WaterMesh = new THREE.Mesh(
          new THREE.PlaneGeometry(W, LEN),
          new THREE.MeshLambertMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.36 })
        );
        l37WaterMesh.rotation.x = -Math.PI / 2;
        l37WaterMesh.position.set(0, 0.44, -110);
        level37Group.add(l37WaterMesh);

        // Tall vaulted Poolrooms ceramic ceiling + bright skylights
        const poolCeil = new THREE.Mesh(new THREE.PlaneGeometry(W, LEN), pCeilM);
        poolCeil.rotation.x = Math.PI / 2;
        poolCeil.position.set(0, H, -110);
        level37Group.add(poolCeil);

        const skyMat = new THREE.MeshBasicMaterial({ color: 0xe6fbff });
        for (let sz = 10; sz >= -232; sz -= 14) {
          const sky = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), skyMat);
          sky.rotation.x = Math.PI / 2;
          sky.position.set(0, H - 0.04, sz);
          level37Group.add(sky);
        }

        // Outer Poolrooms walls + tall decorative side columns
        [
          { x: 0, z: 290, w: W, d: 1.5 },
          { x: 0, z: -510, w: W, d: 1.5 },
          { x: -W / 2, z: -110, w: 1.5, d: LEN },
          { x: W / 2, z: -110, w: 1.5, d: LEN }
        ].forEach((pw) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(pw.w, H, pw.d), pWallM);
          m.position.set(pw.x, H / 2, pw.z);
          level37Group.add(m);
          l37Boxes.push({ x: pw.x, z: pw.z, halfX: pw.w / 2, halfZ: pw.d / 2 });
        });
        for (let cz = 24; cz >= -248; cz -= 20) {
          [-13.5, 13.5, -48, 48, -96, 96, -144, 144].forEach((cx) => {
            const col = new THREE.Mesh(new THREE.BoxGeometry(3.2, H, 3.2), pWallM);
            col.position.set(cx, H / 2, cz);
            level37Group.add(col);
            l37Boxes.push({ x: cx, z: cz, halfX: 1.62, halfZ: 1.62 });
          });
        }

        // Helper to add Dry Raised Poolrooms Platform (static, sinking, or moving!)
        function addPlatform(x, z, w, d, topY = 0.9, type = 'static', moveAmp = 0, moveSpd = 0, phase = 0) {
          const mat = type === 'sink' ? sinkTileMat.clone() : (type === 'move' ? moveTileMat : (type === 'safe' ? safeTileMat : dryTileMat));
          const h = topY + 0.25;
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          mesh.position.set(x, topY - h / 2, z);
          level37Group.add(mesh);
          l37Platforms.push({
            mesh, x, z, baseX: x, baseTopY: topY, topY, w, d, h, type,
            moveAmp, moveSpd, phase, sinkTimer: 0, sinking: false
          });
        }

        // --- STAGE 1 (z: +18 .. -14): Dry Start Island + Stepping Stones + Narrow Balance Beam ---
        addPlatform(0, 14, 9.0, 7.5, 0.9, 'safe');
        addPlatform(0, 6.2, 3.2, 3.0, 0.9, 'static');
        addPlatform(-3.0, 0.6, 3.0, 3.0, 0.9, 'static');
        addPlatform(2.4, -4.8, 3.0, 3.0, 0.9, 'static');
        addPlatform(0, -11.5, 1.7, 7.0, 0.9, 'static'); // Narrow balance beam!

        // --- STAGE 2 (z: -18 .. -44): Sinking Amber Blocks + Safe Checkpoint Island #1 ---
        addPlatform(0, -18.5, 6.4, 4.4, 0.9, 'safe');
        addPlatform(-3.2, -24.5, 3.2, 3.2, 0.9, 'sink');
        addPlatform(2.6, -29.8, 3.2, 3.2, 0.9, 'sink');
        addPlatform(-2.4, -35.2, 3.2, 3.2, 0.9, 'sink');
        addPlatform(0, -41.5, 7.2, 4.8, 0.9, 'safe'); // Safe Island #1

        // --- STAGE 3 (z: -48 .. -72): Moving Sliding Cyan Bridges + Safe Checkpoint Island #2 ---
        addPlatform(0, -48.5, 3.8, 3.4, 0.9, 'move', 6.0, 1.35, 0);
        addPlatform(0, -55.0, 3.8, 3.4, 0.9, 'move', 6.5, 1.55, 2.2);
        addPlatform(0, -61.5, 3.8, 3.4, 0.9, 'move', 6.0, 1.45, 4.4);
        addPlatform(0, -68.5, 7.2, 4.8, 0.9, 'safe'); // Safe Island #2

        // --- STAGE 4 (z: -75 .. -118): Zigzag Balance Beams + Side Switch Island #1 & #2 ---
        addPlatform(-3.4, -74.5, 2.8, 2.8, 0.9, 'sink');
        addPlatform(2.8, -79.8, 2.8, 2.8, 0.9, 'static');
        addPlatform(0, -85.5, 3.6, 3.2, 0.9, 'move', 5.2, 1.65, 1.1);
        addPlatform(0, -94.0, 8.0, 5.2, 0.9, 'safe'); // Safe Island #3
        // Side detour islands with Dry-Island Gate Switches!
        addPlatform(-9.5, -41.5, 4.0, 3.6, 0.9, 'safe'); // Switch #1 island (left of Safe Island #1)
        addPlatform(-5.6, -41.5, 2.8, 2.0, 0.9, 'sink');
        addPlatform(9.5, -94.0, 4.0, 3.6, 0.9, 'safe');  // Switch #2 island (right of Safe Island #3)
        addPlatform(5.6, -94.0, 2.8, 2.0, 0.9, 'sink');

        // --- STAGE 5 & 6 (z: -100 .. -166): Deep Poolrooms Sprint -> Switch #3 -> Radiant Exit! ---
        addPlatform(-2.8, -101.5, 1.8, 7.5, 0.9, 'static');
        addPlatform(2.8, -110.5, 1.8, 7.5, 0.9, 'static');
        addPlatform(0, -119.5, 3.8, 3.4, 0.9, 'move', 6.8, 1.75, 0.5);
        addPlatform(0, -126.5, 3.8, 3.4, 0.9, 'move', 6.8, 1.85, 3.4);
        addPlatform(0, -134.5, 7.4, 5.0, 0.9, 'safe'); // Safe Island #4 (Switch #3!)
        addPlatform(-3.4, -141.5, 3.0, 3.0, 0.9, 'sink');
        addPlatform(3.0, -147.2, 3.0, 3.0, 0.9, 'sink');
        addPlatform(0, -153.5, 3.8, 3.4, 0.9, 'move', 5.8, 1.9, 1.7);

        // --- MASSIVE MULTI-DIRECTIONAL LABYRINTH BRANCHES (Left, Right, Diagonal, Cross-Bridges & Decoy Islands) ---
        // Dense confusing Poolrooms platform web extending +-32m left & right across the entire 175m flooded hall!
        const mazeBranches = [
          // Left wing branching paths & confusing loops (x: -6 .. -30)
          [-6.2, 11.5, 3.0, 2.8, 'static'], [-10.8, 9.2, 2.8, 2.8, 'static'], [-15.4, 11.8, 3.2, 3.0, 'sink'],
          [-19.8, 7.5, 3.0, 6.2, 'static'], [-15.2, 3.2, 2.8, 2.8, 'static'], [-10.4, 2.2, 3.0, 2.6, 'sink'],
          [-7.5, -3.5, 2.6, 5.8, 'static'], [-12.5, -7.2, 3.2, 3.0, 'static'], [-18.0, -4.5, 3.0, 3.0, 'sink'],
          [-23.2, -8.5, 4.4, 4.0, 'safe'],  [-23.0, -15.5, 2.6, 6.4, 'static'], [-17.5, -18.5, 3.4, 3.0, 'static'],
          [-11.8, -18.5, 4.2, 2.2, 'static'], [-6.5, -18.5, 3.0, 2.2, 'sink'],
          [-9.8, -26.2, 3.0, 3.0, 'static'], [-15.6, -28.0, 3.2, 3.0, 'sink'], [-21.5, -26.5, 3.6, 3.4, 'static'],
          [-27.0, -32.0, 4.2, 4.0, 'static'], [-21.2, -35.8, 2.8, 6.0, 'static'], [-15.4, -39.0, 3.2, 3.0, 'sink'],
          [-14.8, -46.5, 3.0, 3.0, 'static'], [-20.5, -49.5, 3.4, 3.2, 'sink'], [-26.2, -53.5, 4.0, 4.0, 'safe'],
          [-20.0, -58.5, 2.6, 6.8, 'static'], [-14.2, -62.5, 3.2, 3.0, 'static'], [-8.5, -67.5, 3.6, 2.4, 'sink'],
          [-10.5, -76.0, 3.0, 3.0, 'static'], [-16.8, -79.5, 3.2, 3.2, 'sink'], [-22.8, -83.0, 4.4, 4.2, 'static'],
          [-17.2, -89.5, 2.8, 6.2, 'static'], [-11.5, -94.0, 3.8, 2.6, 'static'], [-6.4, -94.0, 2.8, 2.2, 'sink'],
          [-10.2, -104.0, 3.2, 3.2, 'sink'], [-16.4, -108.0, 3.4, 3.2, 'static'], [-22.4, -114.5, 4.2, 4.0, 'safe'],
          [-16.8, -121.0, 2.8, 6.6, 'static'], [-11.0, -128.0, 3.2, 3.0, 'sink'], [-7.2, -134.5, 3.4, 2.4, 'static'],
          [-11.8, -142.5, 3.0, 3.0, 'static'], [-18.2, -146.5, 3.4, 3.2, 'sink'], [-12.5, -152.5, 3.2, 3.0, 'static'],

          // Right wing branching paths & confusing loops (x: +6 .. +30)
          [6.2, 11.5, 3.0, 2.8, 'static'],  [10.8, 9.0, 2.8, 2.8, 'sink'],   [15.6, 11.4, 3.4, 3.0, 'static'],
          [20.2, 6.8, 3.0, 6.4, 'static'],  [15.4, 1.8, 3.0, 2.8, 'static'], [10.2, 0.5, 2.8, 2.6, 'sink'],
          [7.4, -5.2, 2.6, 5.8, 'static'],  [12.8, -9.2, 3.2, 3.0, 'static'], [18.5, -6.8, 3.0, 3.0, 'sink'],
          [23.8, -11.5, 4.4, 4.0, 'safe'],  [23.2, -18.5, 2.6, 6.4, 'static'], [17.4, -21.2, 3.4, 3.0, 'static'],
          [11.6, -18.5, 4.2, 2.2, 'static'], [6.4, -18.5, 3.0, 2.2, 'sink'],
          [9.6, -27.5, 3.0, 3.0, 'static'], [15.4, -30.5, 3.2, 3.0, 'sink'], [21.8, -29.0, 3.6, 3.4, 'static'],
          [27.4, -35.0, 4.2, 4.0, 'static'], [21.0, -39.2, 2.8, 6.2, 'static'], [14.8, -41.5, 3.4, 2.8, 'static'],
          [8.6, -41.5, 3.8, 2.2, 'sink'],   [15.2, -48.8, 3.0, 3.0, 'static'], [21.2, -52.5, 3.4, 3.2, 'sink'],
          [26.8, -56.5, 4.2, 4.0, 'safe'],  [20.4, -62.0, 2.6, 6.8, 'static'], [14.4, -66.5, 3.2, 3.0, 'static'],
          [8.4, -68.5, 3.8, 2.4, 'sink'],   [10.8, -77.5, 3.0, 3.0, 'static'], [17.2, -81.5, 3.2, 3.2, 'sink'],
          [23.4, -86.0, 4.4, 4.2, 'static'], [17.6, -92.0, 2.8, 6.2, 'static'],
          [10.6, -103.5, 3.2, 3.2, 'sink'], [16.8, -108.5, 3.4, 3.2, 'static'], [22.8, -115.0, 4.2, 4.0, 'safe'],
          [17.0, -122.5, 2.8, 6.6, 'static'], [11.2, -129.5, 3.2, 3.0, 'sink'], [7.4, -134.5, 3.4, 2.4, 'static'],
          [12.0, -143.0, 3.0, 3.0, 'static'], [18.4, -147.0, 3.4, 3.2, 'sink'], [12.8, -153.0, 3.2, 3.0, 'static']
        ];
        mazeBranches.forEach(([bx, bz, bw, bd, bt]) => addPlatform(bx, bz, bw, bd, 0.9, bt));
        // Extra moving side bridges connecting outer wings back into the maze
        [[-15, -33, 4.2, 1.3, 0.4], [15, -34, 4.2, 1.4, 2.0], [-16, -72, 4.5, 1.5, 1.1], [16, -73, 4.5, 1.45, 3.1], [-15, -114, 4.8, 1.6, 0.8], [15, -115, 4.8, 1.6, 2.6]].forEach(([mx, mz, amp, spd, ph]) => {
          addPlatform(mx, mz, 3.2, 3.0, 0.9, 'move', amp, spd, ph);
        });
        addPlatform(0, -162.5, 7.6, 5.0, 0.9, 'safe'); // Safe Island #5 (Switch #4!)
        addPlatform(-9.5, -162.5, 4.0, 3.6, 0.9, 'safe');
        addPlatform(-5.6, -162.5, 2.8, 2.0, 0.9, 'sink');
        // --- STAGE 7 & 8 (z: -169 .. -230): High-Speed Moving Bridges + Zigzag Sinking Stairs -> Final Exit! ---
        addPlatform(0, -170.5, 3.6, 3.2, 0.9, 'move', 7.2, 2.0, 0.4);
        addPlatform(0, -177.5, 3.6, 3.2, 0.9, 'move', 7.2, 2.1, 3.2);
        addPlatform(-3.6, -184.5, 2.8, 2.8, 0.9, 'sink');
        addPlatform(3.2, -190.5, 2.8, 2.8, 0.9, 'sink');
        addPlatform(0, -197.5, 7.6, 5.0, 0.9, 'safe'); // Safe Island #6 (Switch #5!)
        addPlatform(2.6, -205.0, 1.7, 7.5, 0.9, 'static');
        addPlatform(-2.6, -214.0, 1.7, 7.5, 0.9, 'static');
        addPlatform(0, -226.5, 9.5, 7.5, 0.9, 'safe'); // Final Exit Island!

        // 3 Dry-Island Pool Gate Switches (must activate all 3 to unlock the Poolrooms Exit Portal!)
        const swPedMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
        [[-9.5, -41.5], [9.5, -94.0], [0, -134.5], [-9.5, -162.5], [0, -197.5]].forEach(([sx, sz]) => {
          const sg = new THREE.Group();
          const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.1, 10), swPedMat);
          ped.position.y = 0.55;
          const orbMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
          const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), orbMat);
          orb.position.y = 1.32;
          const sl = new THREE.PointLight(0xef4444, 0.85, 8);
          sl.position.y = 1.6;
          sg.add(ped, orb, sl);
          sg.position.set(sx, 0.9, sz);
          level37Group.add(sg);
          l37Switches.push({ x: sx, z: sz, active: false, orb, orbMat, light: sl });
        });

        // Collectible Distraction Pebbles ("TOSHCHA") on Safe Islands!
        const pebMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.7, roughness: 0.3 });
        [[2.2, 12.2], [-1.8, -18.5], [2.0, -41.5], [-2.0, -68.5]].forEach(([px, pz]) => {
          const pm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), pebMat);
          pm.position.set(px, 1.32, pz);
          level37Group.add(pm);
          l37Pebbles.push({ x: px, z: pz, mesh: pm, taken: false });
        });

        // Radiant Glowing Exit Archway at z = -97.2
        const archG = new THREE.Group();
        archG.position.set(0, 0.9, -230.2);
        const pMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const portal = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), pMat);
        portal.position.set(0, 2.1, 0.12);
        const pL = new THREE.PointLight(0x22c55e, 1.4, 15);
        pL.position.set(0, 2.8, 1.4);
        archG.add(portal, pL);
        if (typeof loadGlbIntoGroup === 'function') { loadGlbIntoGroup('metal_door.glb', archG, { x: 0, y: 0, z: 0.25, rotY: 0, targetH: 3.1, flatZ: true }); loadGlbIntoGroup('exit_sign.glb', archG, { x: 0, y: 3.25, z: 0.4, rotY: 0, targetH: 0.44 }); }
        level37Group.add(archG);
        l37Exit.z = -227.5;
        l37Exit.portalMat = pMat;
        if (typeof gltfLoader !== 'undefined') {
          gltfLoader.load(REPO_GLB_BASE + 'level_37_flooded_tiled_complex.glb', (gltf) => {
            const pm = gltf.scene;
            pm.traverse((o) => {
              if (!o.isMesh) return;
              o.frustumCulled = false;
              const mats = Array.isArray(o.material) ? o.material : [o.material];
              mats.forEach((m) => { if (m) { m.side = THREE.DoubleSide; m.needsUpdate = true; } });
            });
            pm.updateMatrixWorld(true);
            const bx = new THREE.Box3().setFromObject(pm);
            const ctr = bx.getCenter(new THREE.Vector3());
            pm.position.set(-ctr.x - 38, -bx.min.y - 0.15, -ctr.z + 8);
            level37Group.add(pm);
          }, undefined, () => {});
        }
        l37Exit.light = pL;
      }

      function spawnWaterRipple(rx, rz) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.2, 0.45, 24),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(rx, 0.48, rz);
        level37Group.add(ring);
        l37Ripples.push({ mesh: ring, age: 0 });
      }

      function pickRandomFarExitCell(cells, sp) {
        if (!cells || !cells.length) return { x: 40, z: 40 };
        const sx = sp ? sp.x : cells[0].x, sz = sp ? sp.z : cells[0].z;
        const all = cells.map((c) => ({ c, d: Math.hypot(c.x - sx, c.z - sz) }));
        const ideal = all.filter((item) => item.d >= 65 && item.d <= 165);
        if (ideal.length) return ideal[Math.floor(Math.random() * ideal.length)].c;
        const ranked = all.sort((a, b) => b.d - a.d);
        const poolLen = Math.max(1, Math.floor(ranked.length * 0.30));
        return ranked[Math.floor(Math.random() * poolLen)].c;
      }

      // --- Reusable Deterministic Winding Backrooms Labyrinth Generator (DFS + Loops + Open Chambers) ---
      function generateWindingMaze(rows, cols, seedVal, loopChance = 0.14) {
        if (rows === 101 && cols === 101) { rows = 51; cols = 51; }
        const lc = (loopChance > 0.5) ? 0.16 : loopChance;
        let s = ((Math.floor((seedVal || 1) * 99991) ^ Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0) || 1337;
        function rNext() {
          s = (s * 1664525 + 1013904223) >>> 0;
          return s / 4294967296;
        }
        const g = Array.from({ length: rows }, () => Array(cols).fill('#'));
        const stack = [[1, 1]];
        g[1][1] = '.';
        while (stack.length > 0) {
          const [r, c] = stack[stack.length - 1];
          const dirs = [[0, 2], [0, -2], [2, 0], [-2, 0]].sort(() => rNext() - 0.5);
          let moved = false;
          for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && g[nr][nc] === '#') {
              g[r + dr / 2][c + dc / 2] = '.';
              g[nr][nc] = '.';
              stack.push([nr, nc]);
              moved = true;
              break;
            }
          }
          if (!moved) stack.pop();
        }
        // Carve disorienting loops & occasional small chambers so players wonder "Have I been here before?!"
        for (let r = 2; r < rows - 2; r++) {
          for (let c = 2; c < cols - 2; c++) {
            if (g[r][c] === '#' && rNext() < lc) {
              const horiz = (g[r][c - 1] === '.' && g[r][c + 1] === '.');
              const vert = (g[r - 1][c] === '.' && g[r + 1][c] === '.');
              if (horiz || vert) g[r][c] = '.';
            }
          }
        }
        // Carve varied Backrooms room sizes: huge 7x7 pillar halls, 5x5 rooms, 3x5 offices & long narrow corridors!
        if (rows >= 25 && cols >= 25) {
          const numRooms = Math.min(28, Math.max(10, Math.floor((rows * cols) / 180)));
          const archetypes = [
            { h: 7, w: 7, pillars: [[2, 2], [2, 4], [4, 2], [4, 4]] },
            { h: 7, w: 5, pillars: [[3, 2]] },
            { h: 5, w: 7, pillars: [[2, 3]] },
            { h: 5, w: 5, pillars: [[2, 2]] },
            { h: 3, w: 6, pillars: [] },
            { h: 6, w: 3, pillars: [] },
            { h: 4, w: 4, pillars: [] }
          ];
          for (let i = 0; i < numRooms; i++) {
            const arch = archetypes[i % archetypes.length];
            const r0 = 2 + Math.floor(rNext() * Math.max(1, rows - arch.h - 4));
            const c0 = 2 + Math.floor(rNext() * Math.max(1, cols - arch.w - 4));
            for (let r = r0; r < r0 + arch.h && r < rows - 1; r++) {
              for (let c = c0; c < c0 + arch.w && c < cols - 1; c++) {
                const isPillar = arch.pillars.some(([pr, pc]) => (r === r0 + pr && c === c0 + pc));
                g[r][c] = isPillar ? '#' : '.';
              }
            }
          }
          // Carve 3 long straight narrow corridor shafts for deep perspective sightlines
          for (let sIdx = 0; sIdx < 3; sIdx++) {
            const horiz = (sIdx % 2 === 0);
            const rS = 3 + Math.floor(rNext() * (rows - 6));
            const cS = 3 + Math.floor(rNext() * (cols - 6));
            const lenS = 7 + Math.floor(rNext() * 8);
            for (let k = 0; k < lenS; k++) {
              const rr = horiz ? rS : Math.min(rows - 2, rS + k);
              const cc = horiz ? Math.min(cols - 2, cS + k) : cS;
              g[rr][cc] = '.';
            }
          }
        }
        return g;
      }

      // =========================================================================
      // BUILD LEVEL 2: PIPE DREAMS (REAL 29x29 = 122m x 122m Winding Steam-Pipe Labyrinth + 5 Sequence Breakers + Steam Traps!)
      // =========================================================================
      const l2Breakers = [];
      const l2SteamVents = [];
      const l2Lockers = [];
      const l2OpenCells = [];
      const l2Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      const l2Spawn = new THREE.Vector3(0, 1.65, 0);
      const l2MonsterSpawn = new THREE.Vector3(0, 0, 0);
      const L2_SEQ_NAMES = ['#1 QIZIL', '#2 SARIQ', '#3 KO\'K', '#4 YASHIL', '#5 BINAFSHA', '#6 OQ', '#7 ZANGORI'];
      const L2_SEQ_COLORS = [0xef4444, 0xfacc15, 0x38bdf8, 0x22c55e, 0xa855f7, 0xf8fafc, 0x06b6d4];

      function buildLevel2PipeDreams() {
        setTimeout(() => { spawnVentDuct(level2Group, l2Boxes, 0, 12, 6.0, Math.PI / 2); spawnJumpLedge(level2Group, 'level2', 0, -14, 2.6, 2.6, 0.95); }, 0);
        l2Boxes.length = 0; l2Breakers.length = 0; l2Lockers.length = 0; l2OpenCells.length = 0; l2SteamVents.length = 0;
        const ROWS = 119, COLS = 119, C = 6.2, H = 4.4;
        const maze = generateWindingMaze(ROWS, COLS, 22291, 0.13);
        function cellToW(r, c) { return { x: (c - COLS / 2 + 0.5) * C, z: (r - ROWS / 2 + 0.5) * C }; }

        const wc = document.createElement('canvas'); wc.width = 256; wc.height = 256;
        const wg = wc.getContext('2d');
        wg.fillStyle = '#47413c'; wg.fillRect(0, 0, 256, 256);
        wg.strokeStyle = '#26211d'; wg.lineWidth = 3;
        for (let y = 0; y < 256; y += 32) {
          const o = ((y / 32) % 2) * 32;
          for (let x = -32; x < 288; x += 64) wg.strokeRect(x + o, y, 64, 32);
        }
        // Horizontal rusted industrial pipe stripe painted along wall
        wg.fillStyle = '#5c3a28'; wg.fillRect(0, 38, 256, 20);
        wg.fillStyle = '#334155'; wg.fillRect(0, 68, 256, 14);
        wg.fillStyle = 'rgba(120, 53, 15, 0.35)'; wg.fillRect(0, 195, 256, 61);
        const wTex = new THREE.CanvasTexture(wc);
        wTex.wrapS = wTex.wrapT = THREE.RepeatWrapping;
        try {
          const im2W = new Image();
          im2W.onload = function() {
            const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 512;
            const g2 = c2.getContext('2d');
            wTex.image = c2;
            window.__zulmatDrawHd(g2, im2W, wTex, () => {
              const gr = g2.createLinearGradient(0, 0, 0, 512);
              gr.addColorStop(0, 'rgba(10, 8, 6, 0.55)');
              gr.addColorStop(0.2, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(1, 'rgba(8, 6, 4, 0.65)');
              g2.fillStyle = gr; g2.fillRect(0, 0, 512, 512);
            });
          };
          im2W.src = window.__zulmatRegImg('hd_011', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDBAAG/8QAKBAAAgICAQMDBQEBAQAAAAAAAQIAEQMhEhMiMUFRcQQyYYGRwVLh/8QAFwEBAQEBAAAAAAAAAAAAAAAAAQACA//EABYRAQEBAAAAAAAAAAAAAAAAAAABEf/aAAwDAQACEQMRAD8A8jxcrzLdw8ai9NSDdk37xTnbjTJuAFwTzoH/AJM5umw5UqmzutSYFiydH0hOYMaJFjVRWspXBhxGyBchbDYVDcjy8eLh5d3dsbOpFGdRSk0TvU4hy4AB8WPiK1q4uU5lu4eNRempBuyb94pzsFpk2fWAFwe+gf8Ak+YHYcqQmzZrUmBagk6PpCcoJqwSuorWUriwobIFyFsNhAbkeXjxcPKm7tjZ1IIzqKBNE71CQ5cAA7Fj4itXbGxyKR6tUmUK5P36xhlHb+D/AJGylbVhKsxHCKfqZRa3R+ZtxBThzcCO69SSMrIEZa7r0fxHRQiv5AYzNrUHOgVFIH4gGTmSao0APidlvJ9MSp2G8fqTXMvSKkd3iblFhWxscikerVJlCuT9+scZR23qj/kbKV7WB2YURDCOL9TKLW6PzN2EKcObgR3Xr2kVZTjCMtd16jooVXGwG9pm1qGzoFRSB41cC5OZJrdAD4nZQcn0xINkN4/UmmZTiKle7xNyixPpA+Cxkmdr2Lr3mhauga/cjlAIHEWYHBVgxXQHwI+MvyoZCO6quKq0g8/3xFCEMORpSYYMaMhbpALkcWbIEz9I8hbEA7lm1xUf33geroGpQ4XpXsFjIs7XsXXvNK1ejX5upHKL+0WYqwVYMV1XwI+MuGoOfNVcVV7P/fEUIbBJpSYYsaHLdMKuRxZsiZ+mQ33GjKtrio/vvA1XV1KLD8WK8ie4fiL01o3Z37xTmbjRTc4ch95APsZHYYqQncdgaiVYu9HdQtlB7bBK6qK1lPsYUNmrkrYbCA3I348XO5d3dsb8SKM6igTRO9QkOXAAOxrURrSFYryvuH4i9NaN2d+8U5WC0U3OHIfcQD7QOw7KQgs7A1JgWLvR3U5soOrBI1A1lPtYUPIFyVsNhAbkb0PFw8u48tjfiQRnUUCaJ3qEhy4AB2LHxEau2NjkUj1apNlIyfv1jjIO38H/ACHKV7WHrKsxHCKfqZBa3v5m3EFOHLxI7r1JIVKBHWu69esdFCq42Axha1HZlCopA/Fzhk5knwaAHxOygv8ATHj5DeP1ETMvSKsvd6ampRYQ42LqR6tUmykPX59Y65Pt/B/yNlK9rD1hREMIp+pkBK3v5m7EFOHKUI7r1JIVbGEZa7r8x0UKrjYBPpM2tR2ZAqKQPGrgD8rPg6H6jZbf6a18hvH6k1zKcRUr3eJuUWJdIHYJMkzNe917zQvnzI5QDXEXA2CrBiNAfAjozhqDnz4ihaUDd1/IoU8hZoEwwY0ZCemAHYAmyJn6ZsWxoyp1Sj+wNV1cocDpDyCTJMzXvde80L5EjlANcdxVgqwYjQHwI6M4bTnz4iqtL6+P5FCEMLNAmGDGjIT0wFdhZsiZ+meQ2aO5U6pR/YGoGrlDj//Z', im2W);
        } catch (e) {}
        const wMat = new THREE.MeshLambertMaterial({ map: wTex });
        const _ptc = document.createElement('canvas'); _ptc.width = 256; _ptc.height = 256;
        const _ptg = _ptc.getContext('2d');
        _ptg.fillStyle = '#5a3b2a'; _ptg.fillRect(0, 0, 256, 256);
        for (let py = 0; py < 256; py += 64) {
          _ptg.fillStyle = '#332218'; _ptg.fillRect(0, py, 256, 10);
          _ptg.fillStyle = '#7c533c'; _ptg.fillRect(0, py + 10, 256, 5);
          for (let rx = 8; rx < 256; rx += 24) {
            _ptg.fillStyle = '#9ca3af'; _ptg.fillRect(rx, py + 3, 4, 4);
          }
        }
        for (let ri = 0; ri < 180; ri++) {
          _ptg.fillStyle = ri % 2 === 0 ? 'rgba(138, 62, 24, 0.36)' : 'rgba(22, 18, 16, 0.28)';
          _ptg.fillRect((ri * 53) % 256, (ri * 79) % 256, 6 + (ri % 12), 14 + (ri % 24));
        }
        const _pipeTex = new THREE.CanvasTexture(_ptc);
        _pipeTex.wrapS = _pipeTex.wrapT = THREE.RepeatWrapping;
        _pipeTex.repeat.set(1, 2);
        const pipeMat = new THREE.MeshLambertMaterial({ map: _pipeTex, color: 0xd6c7b8 });
        const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.6 });

        const W = COLS * C, D = ROWS * C;
        const fc2 = document.createElement('canvas'); fc2.width = 512; fc2.height = 512;
        const fg2 = fc2.getContext('2d'); fg2.fillStyle = '#2b2824'; fg2.fillRect(0, 0, 512, 512);
        const flTex = new THREE.CanvasTexture(fc2);
        flTex.wrapS = flTex.wrapT = THREE.RepeatWrapping;
        flTex.repeat.set(ROWS, COLS);
        try {
          const im2F = new Image();
          im2F.onload = function() { window.__zulmatDrawHd(fg2, im2F, flTex); };
          im2F.src = window.__zulmatRegImg('hd_012', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAQAG/8QALBAAAgIBAwMCBQUBAQAAAAAAAQIAESEDEjFBUWEicQSBkaHREzKxweEjQv/EABYBAQEBAAAAAAAAAAAAAAAAAAECAP/EABgRAQEBAQEAAAAAAAAAAAAAAAABESEx/9oADAMBAAIRAxEAPwDyzJbcdYGotpS1ft4jAy2KOfl3mMVKdKrx2kKJRQHtun5linKdqkqVuI/9A304lKgAI5v0iq7TRqNFsucZbp/c3VAtc8jM74XWTXVy2CGN+J29dR2oWLoN+IpDW5cG4ZbHEMAKKr5xT5axxFmsRRzWJFqjGADnxKyQV+0k1KqieDn6yaqN0wKwPt4jCDf+SfTcKc1xiq7R9ijkfaBc5F+luvkTFrblvlzHtSLRIz94bKGF0pxVkCODSDpoumbPqJ5v7Qv1EdDdjoYrURP0yCApAJU1zN1CEA23ms9Jpw+lauqvwutWnpiiLbmUhgFAqgBxfEmLFlI9V1QvPT3gjeCbzzVj/ZtGLWdQPS2OuZ29doG4eKk4KqotTfQqfM4vX7RR7kx0YcxxdjHQTX0xqpvRwKAJF1cUupuWnHXvOdQu1QAbrI4k7q5MYNJVOWYnveJo5oH6zl0lKAsqn5eI1dNaodPEcTrN4OoELAsue1eZVoV+oARg4zxJdD4ddKyfVqHkxygBgDdeIpIfG9aHUZ9oDZAFHniU6yrvNNuB6yetmoBmj3hVRiKBfU9anOLxdEdY0YU9u8AlmoV0mxtKOigrA+kSVC0cHHjtKrY4z9TA1LGn5A5z2mYsNbEYNiukYWJChjZXp4uLFk7gDz58RpBoGslq4PeCjFrYD/BhIHvcBjvBTHyh6rkJvQXfCjqTKiKYvF3cBt13GHHIwIL5F1QmAWFrg3iKZL4z14jAwPpJ5NTEBG4XeDxMWotivH2gKFslSCJo1Dp2wxWQYjQZl0uNzXfvZmA79Yrm5hG5DYwfxCa8XUwMFTpx47SaolVrVpqB/wBEMtb44Df3MIBewLOITBQ+OrZmUaArJR4jh6iKk6tXBx2jdOtw95URR6moNtqwqLbVVlosvvJ9wU/t57ccwTqZoCvnjibWxQtE2llROLFVYgXjIEX+pg7l6j9uIOsSdN1TjbzxUJTZjjrf8SQOTXPSdoDcikm837QEH6fweRmr/EboMTpJx39ogx6GD78mKrn+7lK0wFqDyOBBZFajtvocQw6UFQIzEktihf1g6wJCspBBNgg5jdbSTUWnABHDgcYi9TV2kAKLxwIYqXWaZYUCrfQxocA/uHzMQp3C6PzmbX3HIo9CYxNjTprxtFX4iigToKHt2lak3V/zB1B6G9vMzEKbbuTjpH2q6ZtLG26J5iFPUWaP4lVVpObslcfSaNSmSvhCr9F5EL4VSqC+O0ayhkIbK46zTgisAdIpU6WlpsupsNFRYFxTLtN3djjtAViNWx0jdTp7RYk503BPIPMm1reiwzdX2Erw3WjxJGsLm6vzJqoDSzweOmO0cwDA5H8wNC7OTWIxjtrz+Jmf/9k=', im2F);
        } catch (e) {}
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: flTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level2Group.add(fl);
        const clTex2 = l1CeilTex.clone(); clTex2.needsUpdate = true; clTex2.repeat.set(ROWS, COLS);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: clTex2, color: 0x9ca3af }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; level2Group.add(cl);

        const wallPts = [];
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const p = cellToW(r, c);
            if (maze[r][c] === '#') {
              wallPts.push(p);
              l2Boxes.push({ x: p.x, z: p.z, halfX: C / 2, halfZ: C / 2 });
            } else {
              l2OpenCells.push(p);
            }
          }
        }
        const wInst = new THREE.InstancedMesh(new THREE.BoxGeometry(C, H, C), wMat, wallPts.length);
        wInst.frustumCulled = false;
        wInst.frustumCulled = false;
        const dObj = new THREE.Object3D();
        wallPts.forEach((p, idx) => {
          dObj.position.set(p.x, H / 2, p.z); dObj.updateMatrix();
          wInst.setMatrixAt(idx, dObj.matrix);
        });
        wInst.instanceMatrix.needsUpdate = true;
        level2Group.add(window.__zulmatBakeInstanced ? window.__zulmatBakeInstanced(wInst) : wInst);

        // Overhead steam pipes spanning BOTH axes of the labyrinth ceiling + dense wall-mounted 3-tier Pipe Dreams stacks!
        for (let i = -72; i <= 72; i += 10) {
          const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, W - 4, 8), pipeMat);
          ph.rotation.z = Math.PI / 2; ph.position.set(0, H - 0.30, i);
          level2Group.add(ph);
          const pv = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, D - 4, 8), steelMat);
          pv.rotation.x = Math.PI / 2; pv.position.set(i, H - 0.56, 0);
          level2Group.add(pv);
        }
        // Wall-mounted 3-tier stacked rusty pipes along maze corridor walls (single InstancedMesh for 60 FPS!)
        const wallPipePos = [];
        for (let r = 1; r < ROWS - 1; r++) {
          for (let c = 1; c < COLS - 1; c++) {
            if (maze[r][c] !== '#') continue;
            const wp = cellToW(r, c);
            if (maze[r][c + 1] !== '#') wallPipePos.push({ x: wp.x + C / 2 + 0.18, z: wp.z, alongZ: true });
            if (maze[r][c - 1] !== '#') wallPipePos.push({ x: wp.x - C / 2 - 0.18, z: wp.z, alongZ: true });
            if (maze[r + 1][c] !== '#') wallPipePos.push({ x: wp.x, z: wp.z + C / 2 + 0.18, alongZ: false });
            if (maze[r - 1][c] !== '#') wallPipePos.push({ x: wp.x, z: wp.z - C / 2 - 0.18, alongZ: false });
          }
        }
        const tierYs = [1.15, 1.95, 2.75];
        const wpGeo = new THREE.CylinderGeometry(0.22, 0.22, C, 8);
        const wpInst = new THREE.InstancedMesh(wpGeo, pipeMat, wallPipePos.length * tierYs.length);
        wpInst.frustumCulled = false;
        wpInst.frustumCulled = false;
        let wpIdx = 0;
        wallPipePos.forEach((wp) => {
          tierYs.forEach((ty) => {
            dObj.position.set(wp.x, ty, wp.z);
            dObj.rotation.set(wp.alongZ ? Math.PI / 2 : 0, 0, wp.alongZ ? 0 : Math.PI / 2);
            dObj.scale.set(1, 1, 1);
            dObj.updateMatrix();
            wpInst.setMatrixAt(wpIdx++, dObj.matrix);
          });
        });
        wpInst.instanceMatrix.needsUpdate = true;
        level2Group.add(wpInst);

        // Spawn at (1,1), Exit at far opposite open corner, Monster in middle!
        const sp0 = cellToW(1, 1);
        l2Spawn.set(sp0.x, 1.65, sp0.z);
        const exCell = pickRandomFarExitCell(l2OpenCells, l2Spawn);
        l2Exit.x = exCell.x; l2Exit.z = exCell.z;
        const midCell = l2OpenCells[Math.floor(l2OpenCells.length * 0.5)];
        l2MonsterSpawn.set(midCell.x, 0, midCell.z);

        // Place 5 Color-Sequence Breakers spread deep across the 122m labyrinth!
        const brFracs = [0.12, 0.24, 0.38, 0.52, 0.65, 0.78, 0.90];
        brFracs.forEach((fr, idx) => {
          const p = l2OpenCells[Math.floor(l2OpenCells.length * fr)];
          const bg = new THREE.Group();
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.55), steelMat);
          box.position.y = 1.25;
          const col = L2_SEQ_COLORS[idx];
          const lMat = new THREE.MeshBasicMaterial({ color: col });
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lMat);
          bulb.position.set(0, 2.1, 0);
          const pl = new THREE.PointLight(col, 0.9, 10);
          pl.position.set(0, 2.2, 0.4);
          bg.add(box, bulb, pl);
          bg.position.set(p.x, 0, p.z);
          level2Group.add(bg);
          l2Breakers.push({ x: p.x, z: p.z, seqIdx: idx, color: col, active: false, lMat, light: pl });
        });

        // 10 Scalding Steam Traps placed strictly in open labyrinth corridors
        const steamMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 });
        for (let i = 0; i < 16; i++) {
          const p = l2OpenCells[Math.floor(l2OpenCells.length * (0.06 + i * 0.056))];
          const cloud = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.4, 3.6, 10), steamMat.clone());
          cloud.position.set(p.x, 1.8, p.z);
          cloud.visible = false;
          level2Group.add(cloud);
          l2SteamVents.push({ x: p.x, z: p.z, mesh: cloud, phase: i * 1.3, active: false });
        }

        // 10 Hiding Lockers placed strictly in open labyrinth cells
        for (let i = 0; i < 10; i++) {
          const p = l2OpenCells[Math.floor(l2OpenCells.length * (0.06 + i * 0.092))];
          const lg = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.35, 0.9), lockerBodyMat);
          body.position.y = 1.18; lg.add(body);
          lg.position.set(p.x, 0, p.z);
          level2Group.add(lg);
          const lkObj = { x: p.x, z: p.z, mesh: lg };
          l2Lockers.push(lkObj);
        }

        // Heavy Blast Hatch Exit in far open corner
        const exG = new THREE.Group();
        exG.position.set(l2Exit.x, 0, l2Exit.z);
        const hatch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 0.5), steelMat);
        hatch.position.y = 1.55;
        const sMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const sBox = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.25), sMat);
        sBox.position.set(0, 3.35, 0.2);
        const eL = new THREE.PointLight(0xef4444, 1.1, 12);
        eL.position.set(0, 2.9, 1.0);
        exG.add(hatch, sBox, eL);
        level2Group.add(exG);
        // Boiler Pump Stations inside Level 2's carved chambers
        [[6, 6], [Math.floor(ROWS / 2), Math.floor(COLS / 2) - 1]].forEach(([pr, pc], idx) => {
          const pp = cellToW(pr, pc);
          spawnRepoProp(level2Group, 'generator.glb', pp.x, 0, pp.z, 1.45, idx * 1.57, { centerXZ: true });
        });
        l2Exit.signMat = sMat; l2Exit.light = eL;
        spawnRepoProp(exG, 'metal_door.glb', 0, 0, 0.32, 3.1, 0, { centerXZ: true, flatZ: true });
      }

      // =========================================================================
      // BUILD LEVEL ! ("RUN FOR YOUR LIFE!" — 240-METER RED HOSPITAL SPRINT CORRIDOR!)
      // =========================================================================
      const lRunExit = { x: 0, z: -592 };
      const lRunSpawn = new THREE.Vector3(0, 1.65, 0);
      const lRunAlarmLights = [];

      function buildLevelRunForYourLife() {
        lRunAlarmLights.length = 0; lRunBoxes.length = 0;
        const LEN = 616, W = 7.4, H = 4.0;
        // Sterile cracked hospital tile wall texture stained red by emergency lights
        const hc = document.createElement('canvas'); hc.width = 256; hc.height = 256;
        const hg = hc.getContext('2d');
        hg.fillStyle = '#c8c4c0'; hg.fillRect(0, 0, 256, 256);
        hg.fillStyle = '#7f1d1d'; hg.fillRect(0, 120, 256, 22);
        hg.strokeStyle = 'rgba(60, 40, 40, 0.35)'; hg.lineWidth = 2;
        for (let y = 144; y < 256; y += 28) {
          for (let x = 0; x < 256; x += 32) hg.strokeRect(x, y, 32, 28);
        }
        const hWallTex = new THREE.CanvasTexture(hc);
        hWallTex.wrapS = hWallTex.wrapT = THREE.RepeatWrapping;
        hWallTex.repeat.set(68, 1);
        try {
          const imRW = new Image();
          imRW.onload = function() {
            const cR = document.createElement('canvas'); cR.width = 512; cR.height = 512;
            const gR = cR.getContext('2d');
            hWallTex.image = cR;
            window.__zulmatDrawHd(gR, imRW, hWallTex, () => {
              const gr = gR.createLinearGradient(0, 0, 0, 512);
              gr.addColorStop(0, 'rgba(18, 6, 8, 0.55)');
              gr.addColorStop(0.22, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(1, 'rgba(18, 6, 8, 0.65)');
              gR.fillStyle = gr; gR.fillRect(0, 0, 512, 512);
            });
          };
          imRW.src = window.__zulmatRegImg('hd_013', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAAMBAAAAAAAAAAAAAAAAAQADBAL/xAAoEAABAwQBBAIBBQAAAAAAAAABAAIRAyExQRIEIlFhE3GBMkKRseH/xAAXAQEBAQEAAAAAAAAAAAAAAAAAAQID/8QAGBEBAQEBAQAAAAAAAAAAAAAAAAERITH/2gAMAwEAAhEDEQA/AMKgJsZIPpQXuDgKHSyjd0ha5hc5xc4H93lZHuc6oXOPdOtLmSJAc4T4MIFhCLqSS9xJuTK5ADTA2ZTiScLkXfIwg7Q79KnIHF0EGAiI3JUaCHHMlIPlDwS2GmJOUVTQaW1n8heM+bq9uwNIhrNQ0CExJlIW6ORBgRBMLtrXFwDZJOoTUZTDWcTy5TlX9G4MZVdBkCY3CGMsnxB2PCUVKgqPfUII5SR96UJxf/URTVqAOa0zOSq6T3VOoJkho0h7S+sQ3OPpX0qQp2yTkrPtdeSLBMXj8KQmOPaZkaKgytOQgFSCMKR3KXlBHXBUiQQo7BSyCRJA9oCBlT+VFCYCAcLFDzxaXTBAskzgW9+Fy5pceE2SrBSp8ZcTycRcq8cQ5rjE7EYVYhvaD+PSQhb1e4ip1UzILtqypSNYuLWgPGfayb+lq6KsGuc2q68jiT/SEZuBZYgt3dGr5W7qj8jI211lhMhxbF9ymlgzIS3CBkqNcDInFkQoJspynF0GbBAtyhshxnPlIN7oeCWw0xJyiqaDS2s/kLxnzdXjYGkdrPTQITEmZSFulQTmSD6QL3BmAk6RG3o4LCSS5wP7vKyvc51Qlx7p1pcAkYc4T4MKYCYuiSXuJuSZQGhptsynEkrkXfIwg6EweUfhEJgt7TMjykZwiOYCkEYTtSboB0EGQmLQocFRsE3IHtBzyIMCIJgrtrXF0CTOoTUZThnE8uWZV/SODGVHBpkCY3CLjMCYuIOx4SuX1A91R5B7pI+9IJ/Tf/URXVqBrg05yVVRe6p1BMkNGkPaX1iBnH0r6VMUzFyTkrPtdOSNbj8nVTMguyVZUpfKXloHMX8SFlOVp6OqGlzajjJI4k/0rWIz8CwRBG7o8Tlbep7xG2ugLES4O48b7lXSwZBS3CBkqNIMgHFkRIEyp7SocIOXYKH9rS7BAsl0mwMe1yWk9s2KLBSp8SXF3JxFytDQz5GOJHu2FU0BvaP49JHvSFvX/9k=', imRW);
        } catch (e) {}

        const fcR = document.createElement('canvas'); fcR.width = 512; fcR.height = 512;
        const fgR = fcR.getContext('2d'); fgR.fillStyle = '#332929'; fgR.fillRect(0, 0, 512, 512);
        const hFloorTex = new THREE.CanvasTexture(fcR);
        hFloorTex.wrapS = hFloorTex.wrapT = THREE.RepeatWrapping;
        hFloorTex.repeat.set(2, 140);
        try {
          const imRF = new Image();
          imRF.onload = function() { window.__zulmatDrawHd(fgR, imRF, hFloorTex); };
          imRF.src = window.__zulmatRegImg('hd_014', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQABAQEBAQEAAAAAAAAAAAAAAQIAAwQF/8QAIxAAAgIDAAIBBQEAAAAAAAAAAAECESExQRJRcQMiMmGB8P/EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/xAAXEQEBAQEAAAAAAAAAAAAAAAAAAQIR/9oADAMBAAIRAxEAPwD4NGY9yLMog3SmgooDcKaAiprAxHSGKAy9GBoQjbBCl0aQGSMy9EywAGQOjFDRqwOhawSt5grBtFNY/ZJF1OB6RkNFOP2KXGVhJWKrxz7BRGgjpKODlJHeVVtHGWwIwbo1RnooyYphwxG46P8AHBFWN2ayRvaHj2y224petMKKRXJUUinGkDpL9naVKHLCIVKKOTKqrzZLA5yV4BsXgltYCqXwZGTXCk10jeYMUFjwv6ah4T8vySwwtSUicXXDRdsrk6wq80dU46aTXs89WdIx8l/ABNNfw5sXohsAlsNjl8J6A/JSSIW0PCNyqNzBNgylXYr/AFkWVFhh1gl1naCio23k4RZeHFp0B57B2TY2BrfXkNUZsG8AUvYPRlom7AR+QwOGrsBwUnghCgOkZFOVM4t1VFN4QH//2Q==', imRF);
        } catch (e) {}

        const hWallMat = new THREE.MeshLambertMaterial({ map: hWallTex });
        const hFloorMat = new THREE.MeshLambertMaterial({ map: hFloorTex });
        const hCeilTex = l1CeilTex.clone(); hCeilTex.needsUpdate = true; hCeilTex.repeat.set(2, 120);
        const hCeilMat = new THREE.MeshLambertMaterial({ map: hCeilTex, color: 0x9f7a7a });

        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, LEN), hFloorMat);
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true;
        fl.position.set(0, 0, -298);
        levelRunGroup.add(fl);

        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W, LEN), hCeilMat);
        cl.rotation.x = Math.PI / 2;
        cl.position.set(0, H, -298);
        levelRunGroup.add(cl);

        // Long 250m left & right hospital corridor walls
        [-W / 2, W / 2].forEach((wx) => {
          const wall = new THREE.Mesh(new THREE.PlaneGeometry(LEN, H), hWallMat);
          wall.rotation.y = wx < 0 ? Math.PI / 2 : -Math.PI / 2;
          wall.position.set(wx, H / 2, -298);
          levelRunGroup.add(wall);
          lRunBoxes.push({ x: wx + (wx < 0 ? -0.5 : 0.5), z: -298, halfX: 0.55, halfZ: LEN / 2 });
        });
        // Start back wall & far Exit wall
        lRunBoxes.push({ x: 0, z: 8, halfX: W, halfZ: 0.6 });
        lRunBoxes.push({ x: 0, z: -602, halfX: W, halfZ: 0.6 });

        // Flashing Red Emergency Siren Ceiling Beacons every 18m!
        for (let z = -12; z >= -588; z -= 18) {
          const bMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
          const beacon = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.45), bMat);
          beacon.position.set(0, H - 0.08, z);
          levelRunGroup.add(beacon);
          lRunAlarmLights.push({ mat: bMat, phase: z * 0.15 });
        }

        // Overturned Hospital Gurneys / Medical Obstacles to dodge while sprinting 240m!
        const gurneyMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.35 });
        const mattressMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
        for (let z = -22; z >= -578; z -= 14) {
          const idxB = Math.round(Math.abs(z + 22) / 14);
          const side = (idxB % 3 === 2) ? 0 : (idxB % 2 === 0 ? -1.85 : 1.85);
          const gg = new THREE.Group();
          const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.95), gurneyMat);
          frame.position.y = 0.45;
          const pad = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.18, 0.92), mattressMat);
          pad.position.y = 0.94;
          gg.add(frame, pad);
          gg.position.set(side, 0, z);
          frame.visible = false; pad.visible = false;
          spawnRepoProp(gg, 'hospital_bed.glb', 0, 0, 0, 2.15, Math.PI / 2, { centerXZ: true, useMaxDim: true });
          levelRunGroup.add(gg);
          lRunBoxes.push({ x: side, z, halfX: 1.08, halfZ: 0.52, isProp: true });
        }

        // Blinding Bright Green EXIT Door at z = -236m!
        const exRunG = new THREE.Group();
        exRunG.position.set(0, 0, -596);
        const exDoor = new THREE.Mesh(
          new THREE.PlaneGeometry(4.2, 3.6),
          new THREE.MeshBasicMaterial({ color: 0x4ade80 })
        );
        exDoor.position.set(0, 1.8, 0);
        exRunG.add(exDoor);
        if (typeof loadGlbIntoGroup === 'function') {
          loadGlbIntoGroup('double_door.glb', exRunG, { x: 0, y: 0, z: 0.22, rotY: 0, targetH: 3.4, flatZ: true });
          loadGlbIntoGroup('exit_sign.glb', exRunG, { x: 0, y: 3.55, z: 0.35, rotY: 0, targetH: 0.48 });
        }
        levelRunGroup.add(exRunG);
        const exL = new THREE.PointLight(0x22c55e, 1.6, 18);
        exL.position.set(0, 2.5, -592);
        levelRunGroup.add(exL);
      }

      // =========================================================================
      // BUILD LEVEL FUN =) (REAL 27x27 = 113m x 113m Winding Party Hall Labyrinth + Balloons + Cakes + 10 Gift Boxes + Yellow Partygoer =))
      // =========================================================================
      const lFunGifts = [];
      const lFunBalloons = [];
      const lFunLockers = [];
      const lFunOpenCells = [];
      const lFunExit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      const lFunSpawn = new THREE.Vector3(0, 1.65, 0);
      const lFunMonsterSpawn = new THREE.Vector3(0, 0, 0);
      const partygoerGroup = new THREE.Group();

      function buildLevelFun() {
        lFunBalloons.length = 0; lFunBoxes.length = 0; lFunGifts.length = 0; lFunLockers.length = 0; lFunOpenCells.length = 0;
        const ROWS = 119, COLS = 119, C = 6.2, H = 4.4;
        const maze = generateWindingMaze(ROWS, COLS, 99771, 0.15);
        function cellToW(r, c) { return { x: (c - COLS / 2 + 0.5) * C, z: (r - ROWS / 2 + 0.5) * C }; }

        const wc = document.createElement('canvas'); wc.width = 512; wc.height = 512;
        const wg = wc.getContext('2d');
        wg.fillStyle = '#e8d58c'; wg.fillRect(0, 0, 512, 512);
        const stripeCols = ['rgba(239,68,68,0.16)', 'rgba(59,130,246,0.16)', 'rgba(34,197,94,0.16)', 'rgba(236,72,153,0.16)'];
        for (let x = 0; x < 512; x += 64) {
          wg.fillStyle = stripeCols[(x / 64) % 4];
          wg.fillRect(x, 0, 32, 512);
        }
        for (let i = 0; i < 240; i++) {
          wg.fillStyle = ['#ef4444', '#3b82f6', '#22c55e', '#ec4899', '#eab308'][i % 5];
          wg.fillRect((i * 83) % 512, (i * 139) % 512, 8, 8);
        }
        wg.fillStyle = 'rgba(185, 28, 28, 0.78)';
        wg.font = 'bold 78px sans-serif';
        wg.fillText('=)', 210, 275);
        const funWallTex = new THREE.CanvasTexture(wc);
        funWallTex.wrapS = funWallTex.wrapT = THREE.RepeatWrapping;
        try {
          const imFW = new Image();
          imFW.onload = function() {
            window.__zulmatDrawHd(wg, imFW, funWallTex, () => {
              const gr = wg.createLinearGradient(0, 0, 0, 512);
              gr.addColorStop(0, 'rgba(30, 25, 10, 0.36)');
              gr.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(0.84, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(1, 'rgba(25, 20, 8, 0.48)');
              wg.fillStyle = gr; wg.fillRect(0, 0, 512, 512);
            });
          };
          imFW.src = window.__zulmatRegImg('hd_015', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAgEAAwb/xAAoEAEAAgICAQQBBQEBAQAAAAABAhEAIRIxMgMiUWFBE3GBkcGhsdH/xAAXAQEBAQEAAAAAAAAAAAAAAAAAAQME/8QAGBEBAQEBAQAAAAAAAAAAAAAAAAEhETH/2gAMAwEAAhEDEQA/APXSmSJcViVqVf8AmRFPUuNX093rDPlAeLSLLrSfH1nTjHziD7rVevvOGtoJc1jTGaHKQ7x7XlxJB4o/3kCazo91ammv2xSiMoxpHbFDxyARgGocDi6ouj85YKjLiDbyBvJKNRQhxirZF2/eIpnGUR676Kf9yiXGUZMZSjZqfx+NXmlCz1LhV/nu8k+Xpw9rSPLrVfH1iqNc4gnK1V/vBKAc2UQYzQuQ7xJby4xlXij/AHm97KYFSr2zTVfGacRlEpvbGQeOCdcyAahwOLqi6PzhhaMuINvIJXWOcaihHiMmyLt+8tDOMoj130U/7gWBIKYlrbTrvLCOo+3QNX3mLXlxjKvFHf3mjENQ4HF1RdH5yCoMIfqEjY7d3/GULfHjG1pdr8/tkgqMuINvIJXWa4yjJjKURLJ11+NXlEgc6kQ43bvyHL5S4IJFtaysbPVuFWd9rrCPNlGmM0OUh3gwocwqUS13TrvNCOo+yiI1bvL3Llxih4o7+8MYhqHA4uqLo/OQZBhD9QkbHbu/uswb8eMbWl2vz+2aCoy4g28gldZrjKMmMpRs1P4/GrwBH3vIhwu3fkOa+TxQSLtrFOFx9X2Vf5NrrAe9lEGMqLkOzKuGxiyjFsdsZB45JR4xQhxirZF2/ePXOmNRte9rhh7myHG7d+Q48QimcZRHrvop/wBwy5enD2tIsutV8fWUeUuCCRbWssOYVKMbXdOu8hY1RrnEK5Wq/wDcnvZSAqVammq+MsDxeOojV95NShBmSNjt3f8AGUWURlERvbGQeOGUaixI8YyWyLt+8UTfjxLWr2vz+2H0znUiHC7d+Q4C0zjKI9d9FP8AuGXL04e1pFl1qvj6xWynwoSLcnLDmFSiWttOu8Fg+2mcaq7VX+8LyZSAqVe2aar4xRNHt0DV94dMYPqcjrt3f3WBlJEmMmN9T/8AmZLPUuNKae71hlyhGotI8utJ8fWNieZScrVevlwSpF5qUxmhch3nTuXLjGQeKO/vB7mUw1KvbNNV8d4pRGUSm9sZB45BIxOocDi6ouj8/wA5fTVGXEG3kErrDKNRYkeMVbIu37xFM4yjF676Kf8AcCXGRJjKUbLJ/wDNXlY2ercKv898tYZkvTh7WkWXWq+PrHUa5gVytV/7lJQHmsQYzouQ0mJtly4xkHijv7ze5ZAVKtTTVfGacRlERvbGQeOQ0CAahwOL7aLo/OT01blxBt5BK6yzjUWMYcYq2Rdv2ZtM4yiPXfRT/uDi+nzI++MbXdOu80Dp46iNX3lNvLjGQeKO/vDCIahwOL7aLo/OUXTCD6hI2O3d/DWUN+PGNrS7X5/bN6clGXEG3kErrNcZRkxlKNlk/j8avAkPfUiHG7bfIct8pcEEi3JrNKNnq3CrO++Wsg82UQYzQuQ05DDhzCpRLW2nXeSBqLx1Eat3l2y5cYyDxR394YxDUOBxdUXR+f5wM1KEP1CRsdu7+Gswb8eMbWl2vz+2aElGXEG3mErrJyjOMmMpRssnXX41eBIe+pEOF278hzbnPhQkX3NZZRs9UYVZ32y1hHmyjTGdHKQ7MLhTBnGNI7YyDxwziRikYcYyWyLt+8fF59VG1+1wRObZDjdtvkOVDKZxlGL130U/7hny9OHtapZeOq+PrKPOXBLItyazQZhUoxtd06q8Fi+2ucQrlaq/y5LmswKlXtmmq+O80DUXjREat3molD0/1ORsdu7+6wLOIyjGnltjIPHDI4xQhxiybIu37ym3x4xFava/P7YYe+pEOF2+7yHAemcZRi9XfRT/ALhny9OHtapZeOq+PrLfKXChItrljzCpRLvdOu8hYjxrnEK5WquvlyPNZhqVe2aa/bvNA1H2aiIX3hrlCH6hI2O3d/DWUf/Z', imFW);
        } catch (e) {}

        const fc = document.createElement('canvas'); fc.width = 512; fc.height = 512;
        const fg = fc.getContext('2d');
        fg.fillStyle = '#7f1d1d'; fg.fillRect(0, 0, 512, 512);
        for (let ci = 0; ci < 320; ci++) {
          fg.fillStyle = ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#fb923c'][ci % 5];
          fg.fillRect((ci * 97) % 504, (ci * 151) % 504, 8, 8);
        }
        const funFloorTex = new THREE.CanvasTexture(fc);
        funFloorTex.wrapS = funFloorTex.wrapT = THREE.RepeatWrapping;
        funFloorTex.repeat.set(ROWS, COLS);
        try {
          const imFF = new Image();
          imFF.onload = function() { window.__zulmatDrawHd(fg, imFF, funFloorTex); };
          imFF.src = window.__zulmatRegImg('hd_016', 'data:image/jpeg;base64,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', imFF);
        } catch (e) {}

        const W = COLS * C, D = ROWS * C;
        const floorF = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ map: funFloorTex }));
        floorF.rotation.x = -Math.PI / 2; levelFunGroup.add(floorF);
        const ceilF = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshLambertMaterial({ color: 0xfef3c7 }));
        ceilF.rotation.x = Math.PI / 2; ceilF.position.y = H; levelFunGroup.add(ceilF);

        const wallPts = [];
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const p = cellToW(r, c);
            if (maze[r][c] === '#') {
              wallPts.push(p);
              lFunBoxes.push({ x: p.x, z: p.z, halfX: C / 2, halfZ: C / 2 });
            } else {
              lFunOpenCells.push(p);
            }
          }
        }
        const wInst = new THREE.InstancedMesh(new THREE.BoxGeometry(C, H, C), new THREE.MeshLambertMaterial({ map: funWallTex }), wallPts.length);
        wInst.frustumCulled = false;
        wInst.frustumCulled = false;
        const dObj = new THREE.Object3D();
        wallPts.forEach((p, idx) => {
          dObj.position.set(p.x, H / 2, p.z); dObj.updateMatrix();
          wInst.setMatrixAt(idx, dObj.matrix);
        });
        wInst.instanceMatrix.needsUpdate = true;
        levelFunGroup.add(window.__zulmatBakeInstanced ? window.__zulmatBakeInstanced(wInst) : wInst);

        const spF = cellToW(1, 1);
        lFunSpawn.set(spF.x, 1.65, spF.z);
        const exF = pickRandomFarExitCell(lFunOpenCells, lFunSpawn);
        lFunExit.x = exF.x; lFunExit.z = exF.z;
        const midF = lFunOpenCells[Math.floor(lFunOpenCells.length * 0.55)];
        lFunMonsterSpawn.set(midF.x, 0, midF.z);

        // Floating Helium Balloons placed strictly inside open labyrinth corridors
        const balCols = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xec4899, 0xa855f7];
        const strMat = new THREE.MeshBasicMaterial({ color: 0xdddddd });
        for (let i = 0; i < 36; i++) {
          const p = lFunOpenCells[Math.floor(lFunOpenCells.length * (0.025 + i * 0.026)) % lFunOpenCells.length];
          const bg = new THREE.Group();
          const bal = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), new THREE.MeshStandardMaterial({ color: balCols[i % 6], roughness: 0.25 }));
          bal.scale.set(0.88, 1.15, 0.88);
          const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.5, 4), strMat);
          str.position.y = -0.95; bg.add(bal, str);
          bg.position.set(p.x, 3.25 + (i % 3) * 0.16, p.z);
          levelFunGroup.add(bg);
          lFunBalloons.push({ mesh: bg, baseY: bg.position.y, phase: i * 0.9 });
        }

        // 10 Wrapped Gift Boxes (6 REAL Tickets + 4 FAKE Traps) strictly in open maze corridors!
        for (let i = 0; i < 14; i++) {
          const p = lFunOpenCells[Math.floor(lFunOpenCells.length * (0.06 + i * 0.064))];
          const isTrap = (i === 1 || i === 3 || i === 6 || i === 8 || i === 10 || i === 12);
          const gg = new THREE.Group();
          const boxCol = isTrap ? 0xe11d48 : [0x2563eb, 0x16a34a, 0x9333ea, 0xd97706][i % 4];
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.95), new THREE.MeshStandardMaterial({ color: boxCol, roughness: 0.4 }));
          box.position.y = 0.48;
          const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.98, 0.16), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          rib1.position.y = 0.48;
          const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.98, 0.98), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          rib2.position.y = 0.48;
          gg.add(box, rib1, rib2);
          gg.position.set(p.x, 0, p.z);
          levelFunGroup.add(gg);
          lFunGifts.push({ x: p.x, z: p.z, isTrap, opened: false, mesh: gg });
        }

        // 8 Hiding Lockers strictly in open labyrinth cells
        for (let i = 0; i < 8; i++) {
          const p = lFunOpenCells[Math.floor(lFunOpenCells.length * (0.05 + i * 0.115))];
          const lg = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.35, 0.9), lockerBodyMat);
          body.position.y = 1.18; lg.add(body);
          lg.position.set(p.x, 0, p.z);
          levelFunGroup.add(lg);
          lFunLockers.push({ x: p.x, z: p.z, mesh: lg });
        }

        // Dedicated Tall Yellow Leathery "PARTYGOER =)" 3D Entity!
        const pgSkin = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.72 });
        const pgBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 1.55, 10), pgSkin);
        pgBody.position.y = 1.35; partygoerGroup.add(pgBody);
        [-0.16, 0.16].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.85, 8), pgSkin);
          leg.position.set(lx, 0.42, 0); partygoerGroup.add(leg);
        });
        [-0.42, 0.42].forEach((ax) => {
          const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 1.35, 8), pgSkin);
          arm.position.set(ax, 1.35, 0.22); arm.rotation.x = -0.45; partygoerGroup.add(arm);
        });
        const fc2 = document.createElement('canvas'); fc2.width = 256; fc2.height = 256;
        const fg2 = fc2.getContext('2d');
        fg2.fillStyle = '#eab308'; fg2.fillRect(0, 0, 256, 256);
        fg2.strokeStyle = '#991b1b'; fg2.lineWidth = 18; fg2.lineCap = 'round';
        fg2.fillStyle = '#991b1b';
        fg2.beginPath(); fg2.arc(92, 95, 16, 0, Math.PI * 2); fg2.fill();
        fg2.beginPath(); fg2.arc(164, 95, 16, 0, Math.PI * 2); fg2.fill();
        fg2.beginPath(); fg2.arc(128, 128, 66, 0.15 * Math.PI, 0.85 * Math.PI); fg2.stroke();
        const pgHeadTex = new THREE.CanvasTexture(fc2);
        const pgHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), new THREE.MeshStandardMaterial({ map: pgHeadTex, roughness: 0.65 }));
        pgHead.position.set(0, 2.38, 0); pgHead.rotation.y = -Math.PI / 2;
        partygoerGroup.add(pgHead);
        [[6, 6], [6, COLS - 8]].forEach(([tr, tc]) => {
          const tp = cellToW(tr, tc);
          const tbl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.4), new THREE.MeshLambertMaterial({ color: 0xf472b6 }));
          tbl.position.set(tp.x, 0.425, tp.z);
          levelFunGroup.add(tbl);
          lFunBoxes.push({ x: tp.x, z: tp.z, halfX: 1.65, halfZ: 0.75, isProp: true });
        });
        partygoerGroup.position.copy(lFunMonsterSpawn);
        levelFunGroup.add(partygoerGroup);
        if (typeof gltfLoader !== 'undefined') {
          gltfLoader.load(REPO_GLB_BASE + 'partygoer.glb', (gltf) => {
            const pm = gltf.scene;
            stripGltfLights(pm);
            pm.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
            window.__zulmatNormalizeRigged(pm, 2.35);
            while (partygoerGroup.children.length > 0) partygoerGroup.remove(partygoerGroup.children[0]);
            partygoerGroup.add(pm);
            partygoerLoaded = true;
            if (gltf.animations && gltf.animations.length > 0) {
              const mx = new THREE.AnimationMixer(pm);
              const act = mx.clipAction(gltf.animations[0]);
              act.play();
              activeMonsterMixers.push({ mixer: mx, walkAct: act, runAct: act, current: 'walk', walkRate: 1.0, chaseRate: 1.4 });
            }
          }, undefined, () => {});
        }

        // Party Exit Door placed strictly inside far open corner cell!
        const exG = new THREE.Group();
        exG.position.set(lFunExit.x, 0, lFunExit.z);
        const sMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 0.45), sMat);
        door.position.y = 1.55;
        const eL = new THREE.PointLight(0xef4444, 1.2, 12);
        eL.position.set(0, 2.8, 0.9);
        exG.add(door, eL);
        if (typeof loadGlbIntoGroup === 'function') { loadGlbIntoGroup('door.glb', exG, { x: 0, y: 0, z: 0.28, rotY: 0, targetH: 2.9, flatZ: true }); loadGlbIntoGroup('exit_sign.glb', exG, { x: 0, y: 3.05, z: 0.38, rotY: 0, targetH: 0.44 }); }
        levelFunGroup.add(exG);
        lFunExit.signMat = sMat; lFunExit.light = eL;
      }

      // ============================================================
      // LEVEL 94 — DREAMCORE ("ETERNAL SUBURBIA"): 500m x 500m REAL 3D
      // ROLLING HILLS, POINTED WHITE PICKET FENCES, REALISTIC GABLE HOUSES,
      // PAINTED CLOUD SKY DOME, SUN DIRECTIONAL SHADING & REAL .GLB INTERIORS
      // ============================================================
      const l94Houses = [];
      const l94TrapDoors = [];
      const l94Orbs = [];
      const l94Eyes = [];
      const l94Clouds = [];
      const l94SirenPoles = [];
      const l94Exit = { x: 0, z: -205, unlocked: true, portalMat: null, ringMat: null, light: null, beam: null };
      const l94Spawn = new THREE.Vector3(0, 1.65, 188);
      const l94MonsterSpawn = new THREE.Vector3(-85, 0, 85);
      let l94SunMesh = null;
      let l94MoonMesh = null;
      let l94CastleGroup = null;
      let l94SkyDome = null;
      let l94SunDirLight = null;
      const animationGroup = new THREE.Group();
      const animLimbs = { lLeg: null, rLeg: null, lArm: null, rArm: null, head: null };

      // Smooth 3D Rolling Hills height function (Eternal Suburbia)
      function getDreamHillY(x, z) {
        const h1 = Math.sin(x * 0.021) * Math.cos(z * 0.021) * 7.2;
        const h2 = Math.sin(x * 0.048 + 1.3) * Math.sin(z * 0.042 - 0.6) * 2.8;
        const h3 = Math.cos((x + z) * 0.015) * 2.2;
        return h1 + h2 + h3;
      }

      function makeDreamGrassTex() {
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const g = c.getContext('2d');
        // Realistic muted sun-baked Eternal Suburbia olive-tan meadow grass
        g.fillStyle = '#7c8456'; g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 6500; i++) {
          const x = Math.random() * 512, y = Math.random() * 512;
          const r = Math.random();
          g.fillStyle = r < 0.35 ? 'rgba(155,160,112,0.34)' : (r < 0.7 ? 'rgba(84,92,56,0.34)' : 'rgba(130,122,82,0.28)');
          g.fillRect(x, y, 2 + Math.random() * 4, 3 + Math.random() * 7);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(42, 42);
        return tex;
      }

      function makeClapboardTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#e5dfd0'; g.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 16) {
          g.fillStyle = '#ebe6d8'; g.fillRect(0, y, 256, 13);
          g.fillStyle = '#c4bba7'; g.fillRect(0, y + 13, 256, 3);
        }
        for (let i = 0; i < 900; i++) {
          g.fillStyle = 'rgba(80,72,58,0.06)';
          g.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        return tex;
      }

      function makeShingleRoofTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#3d2e24'; g.fillRect(0, 0, 256, 256);
        for (let row = 0; row < 16; row++) {
          const y = row * 16;
          const off = (row % 2) * 16;
          for (let col = -1; col < 9; col++) {
            const v = 50 + Math.floor(Math.random() * 22);
            g.fillStyle = 'rgb(' + (v + 12) + ',' + v + ',' + (v - 8) + ')';
            g.fillRect(col * 32 + off + 1, y + 1, 30, 14);
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 3);
        return tex;
      }

      function makeSashWindowTex() {
        const c = document.createElement('canvas'); c.width = 128; c.height = 192;
        const g = c.getContext('2d');
        g.fillStyle = '#e8e2d5'; g.fillRect(0, 0, 128, 192);
        g.fillStyle = '#1b2026'; g.fillRect(10, 10, 108, 172);
        // Subtle sky reflection gradient on glass
        const gr = g.createLinearGradient(0, 10, 0, 182);
        gr.addColorStop(0, 'rgba(130,165,195,0.28)'); gr.addColorStop(1, 'rgba(15,20,28,0.1)');
        g.fillStyle = gr; g.fillRect(10, 10, 108, 172);
        // White window mullions
        g.fillStyle = '#ded8c8';
        g.fillRect(60, 10, 8, 172);
        g.fillRect(10, 92, 108, 9);
        return new THREE.CanvasTexture(c);
      }

      function makeDreamSkyDomeTex() {
        const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
        const g = c.getContext('2d');
        const grad = g.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0.0, '#1c4688');
        grad.addColorStop(0.28, '#386db2');
        grad.addColorStop(0.46, '#7ba9d6');
        grad.addColorStop(0.55, '#c6d8e8');
        grad.addColorStop(1.0, '#9aa57d');
        g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);

        // Soft layered photorealistic cumulus clouds around upper horizon
        for (let i = 0; i < 42; i++) {
          const cx = Math.random() * 1024;
          const cy = 110 + Math.random() * 135;
          const puffs = 5 + Math.floor(Math.random() * 6);
          for (let p = 0; p < puffs; p++) {
            const px = cx + (p - puffs / 2) * (14 + Math.random() * 12);
            const py = cy + (Math.random() - 0.5) * 18;
            const rad = 18 + Math.random() * 28;
            // Cool cloud underside shadow
            const cg = g.createRadialGradient(px, py - rad * 0.2, rad * 0.1, px, py, rad);
            cg.addColorStop(0, 'rgba(252,253,255,0.92)');
            cg.addColorStop(0.55, 'rgba(225,233,242,0.72)');
            cg.addColorStop(1, 'rgba(180,196,214,0)');
            g.fillStyle = cg;
            g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill();
          }
        }
        return new THREE.CanvasTexture(c);
      }

      function makeCheckerRugTex(c1, c2) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
          g.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
          g.fillRect(x * 32, y * 32, 32, 32);
        }
        return new THREE.CanvasTexture(c);
      }

      function makeHouseInteriorWallpaperTex(baseHex, stripeHex) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);
        g.fillStyle = stripeHex;
        for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 10, 256);
        g.fillStyle = '#c8b698'; g.fillRect(0, 198, 256, 58);
        g.fillStyle = '#998262'; g.fillRect(0, 196, 256, 4);
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 1);
        return tex;
      }

      function buildLevel94() {
        l94Boxes.length = 0; l94Houses.length = 0; l94Orbs.length = 0; l94SirenPoles.length = 0; l94TrapDoors.length = 0;
        // Warm Sunlight DirectionalLight for realistic 3D hill & house shading!
        l94SunDirLight = new THREE.DirectionalLight(0xfff5e0, 1.05);
        l94SunDirLight.position.set(110, 140, -160);
        level94Group.add(l94SunDirLight);

        // Photorealistic Painted Sky Dome with Cumulus Clouds
        const skyGeo = new THREE.SphereGeometry(355, 32, 20);
        const skyMat = new THREE.MeshBasicMaterial({ map: makeDreamSkyDomeTex(), side: THREE.BackSide, fog: false });
        l94SkyDome = new THREE.Mesh(skyGeo, skyMat);
        level94Group.add(l94SkyDome);

        // Bright Sun Disc in the Sky
        l94SunMesh = new THREE.Mesh(
          new THREE.SphereGeometry(11, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xfffce8, fog: false })
        );
        l94SunMesh.position.set(110, 130, -210);
        level94Group.add(l94SunMesh);
        l94MoonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(9.5, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xe2e8f0, fog: false })
        );
        l94MoonMesh.position.set(-110, -130, -210);
        level94Group.add(l94MoonMesh);

        // REAL 3D Rolling Grass Hills Mesh (540m x 540m, 96x96 segments)
        const hillGeo = new THREE.PlaneGeometry(540, 540, 96, 96);
        hillGeo.rotateX(-Math.PI / 2);
        const posAttr = hillGeo.attributes.position;
        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i);
          const vz = posAttr.getZ(i);
          posAttr.setY(i, getDreamHillY(vx, vz));
        }
        hillGeo.computeVertexNormals();
        const ground = new THREE.Mesh(
          hillGeo,
          new THREE.MeshLambertMaterial({ color: 0xcbe3a6, map: makeL9Tex((ctx, w, h) => { ctx.fillStyle = '#4d7c0f'; ctx.fillRect(0, 0, w, h); }, 144, 144, '__ZHD__:hd_017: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') })
        );
        level94Group.add(ground);

        // Outer 500m x 500m invisible boundary boxes
        const BOUND = 248;
        l94Boxes.push({ x: 0, z: -BOUND, halfX: BOUND + 2, halfZ: 1.5 });
        l94Boxes.push({ x: 0, z: BOUND, halfX: BOUND + 2, halfZ: 1.5 });
        l94Boxes.push({ x: -BOUND, z: 0, halfX: 1.5, halfZ: BOUND + 2 });
        l94Boxes.push({ x: BOUND, z: 0, halfX: 1.5, halfZ: BOUND + 2 });

        // REAL POINTED WHITE PICKET FENCES winding over the rolling hills (InstancedMesh!)
        const fenceMat = new THREE.MeshLambertMaterial({ color: 0xece8da });
        const picketPositions = [];
        const railPositions = [];

        function addHillPicketLine(x1, z1, x2, z2, spacing = 0.72, addCollider = true) {
          const dx = x2 - x1, dz = z2 - z1;
          const dist = Math.hypot(dx, dz);
          const ang = Math.atan2(dx, dz);
          const steps = Math.max(2, Math.floor(dist / spacing));
          for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const px = x1 + dx * t;
            const pz = z1 + dz * t;
            const py = getDreamHillY(px, pz);
            picketPositions.push({ x: px, y: py, z: pz, ang });
          }
          // Horizontal rails every 4.2m
          const rSteps = Math.max(1, Math.floor(dist / 4.2));
          for (let i = 0; i < rSteps; i++) {
            const t1 = i / rSteps, t2 = (i + 1) / rSteps;
            const mx = x1 + dx * ((t1 + t2) * 0.5);
            const mz = z1 + dz * ((t1 + t2) * 0.5);
            const y1 = getDreamHillY(x1 + dx * t1, z1 + dz * t1);
            const y2 = getDreamHillY(x1 + dx * t2, z1 + dz * t2);
            const segLen = dist / rSteps;
            railPositions.push({ x: mx, y: (y1 + y2) * 0.5, z: mz, ang, len: segLen, slope: Math.atan2(y2 - y1, segLen) });
          }
          if (addCollider) {
            const isHoriz = Math.abs(dx) > Math.abs(dz);
            l94Boxes.push({
              x: (x1 + x2) * 0.5, z: (z1 + z2) * 0.5,
              halfX: isHoriz ? Math.abs(dx) * 0.5 + 0.35 : 0.45,
              halfZ: isHoriz ? 0.45 : Math.abs(dz) * 0.5 + 0.35
            });
          }
        }

        // Winding white picket fence corridors across the rolling hills (iconic Eternal Suburbia!)
        addHillPicketLine(-8, 198, -8, 128, 0.78, true);
        addHillPicketLine(8, 198, 8, 128, 0.78, true);
        addHillPicketLine(-8, 128, -90, 128, 0.85, true);
        addHillPicketLine(8, 128, 90, 128, 0.85, true);
        addHillPicketLine(-90, 128, -90, 20, 0.9, true);
        addHillPicketLine(90, 128, 90, 20, 0.9, true);
        addHillPicketLine(-160, 62, -45, 62, 0.9, true);
        addHillPicketLine(45, 62, 160, 62, 0.9, true);
        addHillPicketLine(-130, -25, -25, -25, 0.9, true);
        addHillPicketLine(25, -25, 130, -25, 0.9, true);
        addHillPicketLine(-75, -110, 75, -110, 0.9, true);
        addHillPicketLine(-15, -155, -15, -215, 0.85, true);
        addHillPicketLine(15, -155, 15, -215, 0.85, true);

        // Pointed Picket Geometry (extruded pointed wooden slat)
        const pShape = new THREE.Shape();
        pShape.moveTo(-0.16, 0); pShape.lineTo(0.16, 0);
        pShape.lineTo(0.16, 1.38); pShape.lineTo(0, 1.72); pShape.lineTo(-0.16, 1.38); pShape.closePath();
        const picketGeo = new THREE.ExtrudeGeometry(pShape, { depth: 0.08, bevelEnabled: false });
        picketGeo.translate(0, 0, -0.04);

        const picketInst = new THREE.InstancedMesh(picketGeo, fenceMat, picketPositions.length);
        picketInst.frustumCulled = false;
        picketInst.frustumCulled = false;
        const pd = new THREE.Object3D();
        picketPositions.forEach((p, i) => {
          pd.position.set(p.x, p.y - 0.15, p.z);
          pd.rotation.set(0, p.ang + Math.PI / 2, 0);
          pd.scale.set(1, 1, 1);
          pd.updateMatrix();
          picketInst.setMatrixAt(i, pd.matrix);
        });
        level94Group.add(picketInst);

        // Horizontal Fence Rails (upper & lower rails)
        const railGeo = new THREE.BoxGeometry(0.08, 0.12, 1.0);
        const railInst = new THREE.InstancedMesh(railGeo, fenceMat, railPositions.length * 2);
        railInst.frustumCulled = false;
        railInst.frustumCulled = false;
        let rIdx = 0;
        railPositions.forEach((rp) => {
          [0.45, 1.15].forEach((ry) => {
            pd.position.set(rp.x, rp.y + ry, rp.z);
            pd.rotation.set(-rp.slope, rp.ang, 0);
            pd.scale.set(1, 1, rp.len + 0.1);
            pd.updateMatrix();
            railInst.setMatrixAt(rIdx++, pd.matrix);
          });
        });
        level94Group.add(railInst);

        // Shared Realistic Suburban House Materials
        const clapMat = new THREE.MeshLambertMaterial({ map: makeClapboardTex() });
        const roofMat = new THREE.MeshLambertMaterial({ map: makeShingleRoofTex() });
        const brickFoundMat = new THREE.MeshLambertMaterial({ color: 0x6e5a4d });
        const winSashMat = new THREE.MeshBasicMaterial({ map: makeSashWindowTex() });
        const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });
        const darkWoodMat = new THREE.MeshLambertMaterial({ color: 0x3b2312 });
        const ceilingMat = new THREE.MeshLambertMaterial({ color: 0xf4efe2 });
        const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
        const tvScreenMat = new THREE.MeshBasicMaterial({ color: 0x8ecae6 });
        const wpTex = makeHouseInteriorWallpaperTex('#efe9d8', '#e2d9c2');
        const intWallMat = new THREE.MeshLambertMaterial({ map: wpTex });
        const rugTex = makeCheckerRugTex('#d6ccb8', '#8c7a62');

        // Helper: Real Architectural Triangular Gable Roof (matches Screenshot 3!)
        function buildGableRoof(hw, hd, hh, roofH) {
          const rg = new THREE.Group();
          const gableShape = new THREE.Shape();
          gableShape.moveTo(-hw / 2, 0); gableShape.lineTo(hw / 2, 0); gableShape.lineTo(0, roofH); gableShape.closePath();
          const gFront = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), clapMat);
          gFront.position.set(0, hh, hd / 2 + 0.02); rg.add(gFront);
          const gBack = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), clapMat);
          gBack.rotation.y = Math.PI; gBack.position.set(0, hh, -hd / 2 - 0.02); rg.add(gBack);

          const slopeLen = Math.hypot(hw / 2 + 0.55, roofH + 0.25);
          const slopeAng = Math.atan2(roofH, hw / 2);
          [-1, 1].forEach((side) => {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.26, hd + 1.1), roofMat);
            slab.position.set(side * (hw / 4 + 0.12), hh + roofH / 2 + 0.05, 0);
            slab.rotation.z = -side * slopeAng;
            rg.add(slab);
          });
          // Brick chimney
          const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.4, 1.1), brickFoundMat);
          chim.position.set(hw * 0.24, hh + roofH * 0.72, -hd * 0.18);
          rg.add(chim);
          return rg;
        }

        // 16 Enterable, Fully-Furnished Cream/Off-White Eternal Suburbia Houses!
        const houseCoords = [
          [-38, 148], [38, 148], [-125, 138], [125, 138],
          [-42, 48],  [42, 48],  [-138, 42],  [138, 42],
          [-45, -48], [45, -48], [-135, -52], [135, -52],
          [-45, -142],[45, -142],[-132, -138],[132, -138]
        ];

        houseCoords.forEach(([hx, hz], hIdx) => {
          const hy = getDreamHillY(hx, hz);
          const hw = 10.6, hd = 11.4, hh = 4.6, wt = 0.36;
          const hg = new THREE.Group();
          hg.position.set(hx, hy, hz);

          // Deep Brick Foundation Skirt so house sits solidly on rolling hill slopes!
          const found = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.3, 4.5, hd + 0.3), brickFoundMat);
          found.position.y = -2.2; hg.add(found);

          // Interior Hardwood Floor + Rug + Ceiling
          const floorM = new THREE.Mesh(new THREE.PlaneGeometry(hw - 0.3, hd - 0.3), new THREE.MeshLambertMaterial({ color: 0x9c7c58 }));
          floorM.rotation.x = -Math.PI / 2; floorM.position.y = 0.08; hg.add(floorM);

          const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 4.2), new THREE.MeshLambertMaterial({ map: rugTex }));
          rug.rotation.x = -Math.PI / 2; rug.position.set(-1.5, 0.11, 2.0); hg.add(rug);

          const ceilM = new THREE.Mesh(new THREE.PlaneGeometry(hw - 0.2, hd - 0.2), ceilingMat);
          ceilM.rotation.x = Math.PI / 2; ceilM.position.y = hh - 0.05; hg.add(ceilM);

          // Warm Interior Ceiling Fixtures
          [-1.8, 2.0].forEach((lx) => {
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), lampGlowMat);
            bulb.position.set(lx, hh - 0.26, lx < 0 ? 2.0 : -2.5); hg.add(bulb);
          });

          // Exterior Off-White Clapboard Walls + 2.8m Front Doorway
          const backW = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, wt), clapMat);
          backW.position.set(0, hh / 2, -hd / 2); hg.add(backW);
          l94Boxes.push({ x: hx, z: hz - hd / 2, halfX: hw / 2, halfZ: wt / 2 + 0.12 });

          const leftW = new THREE.Mesh(new THREE.BoxGeometry(wt, hh, hd), clapMat);
          leftW.position.set(-hw / 2, hh / 2, 0); hg.add(leftW);
          l94Boxes.push({ x: hx - hw / 2, z: hz, halfX: wt / 2 + 0.12, halfZ: hd / 2 });

          const rightW = new THREE.Mesh(new THREE.BoxGeometry(wt, hh, hd), clapMat);
          rightW.position.set(hw / 2, hh / 2, 0); hg.add(rightW);
          l94Boxes.push({ x: hx + hw / 2, z: hz, halfX: wt / 2 + 0.12, halfZ: hd / 2 });

          const sideW = (hw - 2.8) / 2;
          const fLeft = new THREE.Mesh(new THREE.BoxGeometry(sideW, hh, wt), clapMat);
          fLeft.position.set(-(hw / 2 - sideW / 2), hh / 2, hd / 2); hg.add(fLeft);
          l94Boxes.push({ x: hx - (hw / 2 - sideW / 2), z: hz + hd / 2, halfX: sideW / 2, halfZ: wt / 2 + 0.12 });

          const fRight = new THREE.Mesh(new THREE.BoxGeometry(sideW, hh, wt), clapMat);
          fRight.position.set((hw / 2 - sideW / 2), hh / 2, hd / 2); hg.add(fRight);
          l94Boxes.push({ x: hx + (hw / 2 - sideW / 2), z: hz + hd / 2, halfX: sideW / 2, halfZ: wt / 2 + 0.12 });

          const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.35, wt), clapMat);
          lintel.position.set(0, hh - 0.68, hd / 2); hg.add(lintel);

          // Interior Wallpaper Partition dividing Living Room & Bedroom
          const partL = new THREE.Mesh(new THREE.BoxGeometry(5.8, hh - 0.1, 0.24), intWallMat);
          partL.position.set(-2.2, hh / 2, -0.5); hg.add(partL);
          l94Boxes.push({ x: hx - 2.2, z: hz - 0.5, halfX: 2.9, halfZ: 0.22 });

          // Realistic Dark-Paned Sash Windows (front & sides) + Real Gable Roof
          [-3.2, 3.2].forEach((wx) => {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 2.05), winSashMat);
            win.position.set(wx, 2.35, hd / 2 + 0.21); hg.add(win);
          });
          hg.add(buildGableRoof(hw, hd, hh, 3.6));

          // Vintage CRT TV + Retro Bed + Real 3D .glb Furniture inside!
          const tvCab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 1.6), darkWoodMat);
          tvCab.position.set(4.1, 0.42, 2.2); hg.add(tvCab);
          const tvBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.78, 0.95), woodMat);
          tvBox.position.set(4.1, 1.18, 2.2); hg.add(tvBox);
          const tvScr = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.58), tvScreenMat);
          tvScr.rotation.y = -Math.PI / 2; tvScr.position.set(3.66, 1.2, 2.2); hg.add(tvScr);

          const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.46, 1.9), woodMat);
          bedBase.position.set(-3.1, 0.3, -3.6); hg.add(bedBase);
          const bedMatt = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.28, 1.75), new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }));
          bedMatt.position.set(-3.1, 0.62, -3.6); hg.add(bedMatt);
          const ward = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.8, 1.9), darkWoodMat);
          ward.position.set(4.1, 1.45, -3.8); hg.add(ward);

          // Spawn real internet 3D .glb furniture inside the nearest/featured cottages!
          if (hIdx < 8) {
            spawnGltfProp(level94Group, 'GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', hx - 3.8, hy + 0.08, hz + 2.0, 1.05, Math.PI / 2);
            spawnGltfProp(level94Group, 'SheenChair/glTF-Binary/SheenChair.glb', hx + 0.8, hy + 0.08, hz - 3.4, 0.95, Math.PI);
            spawnGltfProp(level94Group, 'Lantern/glTF-Binary/Lantern.glb', hx - 2.0, hy + 0.08, hz + 3.8, 0.65, 0);
            if (hIdx % 2 === 0) spawnGltfProp(level94Group, 'CommercialRefrigerator/glTF-Binary/CommercialRefrigerator.glb', hx + 4.1, hy + 0.08, hz - 1.5, 2.0, -Math.PI / 2);
          }

          // Subtle Warm Porch Light above Doorway (safe house indicator)
          const porch = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
          porch.position.set(0, 3.55, hd / 2 + 0.25); hg.add(porch);

          level94Group.add(hg);
          l94Houses.push({ x: hx, z: hz, halfX: hw / 2 - 0.45, halfZ: hd / 2 - 0.45 });
          // Interior wall door.glb inside every house — some warp into a labyrinth when opened!
          const dzWall = hz - hd / 2 + 0.35;
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup('door.glb', hg, { x: 0, y: 0.08, z: -hd / 2 + 0.32, rotY: 0, targetH: 2.65, flatZ: true });
          }
          const warpTargets = [0, 2, 6, 'mirror'];
          const isWarp = (hIdx % 2 === 1);
          l94TrapDoors.push({ x: hx, z: dzWall, isWarp, targetLvl: warpTargets[hIdx % warpTargets.length] });
        });

        // Sprawling 22 extra real house.glb cottages across all Dreamcore hills (total 32 real GLB houses!)
        [
          [-145, 145], [145, 145], [-145, -145], [145, -145],
          [-110, 40], [110, -40], [0, -110],
          [-75, 140], [75, 138], [-82, 92], [84, 88],
          [-68, -28], [72, -32], [-125, -75], [128, -72],
          [-55, -125], [58, -128], [-165, 10], [165, 15],
          [-95, -155], [95, -158], [0, 88]
        ].forEach(([dx, dz], idx) => {
          const dy = getDreamHillY(dx, dz);
          spawnRepoProp(level94Group, 'house.glb', dx, dy - 0.2, dz, 7.6, idx * 0.9, { centerXZ: true });

          if (typeof l94Houses !== 'undefined') l94Houses.push({ x: dx, z: dz, half: 4.6 });
        });

        // 3 Tall Rustic Steel-Frame Water Towers perched on Distant Hills (just like Screenshot 3!)
        const steelMat = new THREE.MeshLambertMaterial({ color: 0x5c6470 });
        const tankMat = new THREE.MeshLambertMaterial({ color: 0x9aa3ad });
        [[65, -158], [-155, -65], [162, 105]].forEach(([wx, wz]) => {
          const wy = getDreamHillY(wx, wz);
          const wtG = new THREE.Group(); wtG.position.set(wx, wy - 1.5, wz);
          [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 24, 6), steelMat);
            leg.position.set(lx, 12, lz); wtG.add(leg);
          });
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 4.8, 6.2, 14), tankMat);
          tank.position.y = 25.5; wtG.add(tank);
          const tRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.0, 14), steelMat);
          tRoof.position.y = 30.1; wtG.add(tRoof);
          level94Group.add(wtG);
        });

        // Wooden Utility / Siren Poles along the rolling hills
        const uPoleMat = new THREE.MeshLambertMaterial({ color: 0x4b382a });
        [[-14, 155], [14, 105], [-14, 40], [14, -20], [-14, -85], [14, -145]].forEach(([px, pz]) => {
          const py = getDreamHillY(px, pz);
          const pg = new THREE.Group(); pg.position.set(px, py - 0.5, pz);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 10.5, 8), uPoleMat);
          pole.position.y = 5.25; pg.add(pole);
          const cross = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.18), uPoleMat);
          cross.position.y = 9.4; pg.add(cross);
          level94Group.add(pg);
          l94SirenPoles.push(pg);
        });

        // Giant Floating Castle atop Transparent Mountain far in the northern sky
        // Real 3D Grass Patches (realtime_grass.glb) scattered across the Dreamcore rolling hills
        const l94StoneTex = makeL9Tex((ctx, w, h) => { ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, w, h); }, 3, 3, '__ZHD__:hd_018:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAQIDAAQFBv/EADEQAAIBAwMCBAUDBAMAAAAAAAECEQADIRIxQSJRBBNhcSMyUoGRobHhFEJicoKS0f/EABcBAQEBAQAAAAAAAAAAAAAAAAEAAgP/xAAWEQEBAQAAAAAAAAAAAAAAAAAAEQH/2gAMAwEAAhEDEQA/APpysYMgTuKW8Ibr4PE0TcuBhNsY7N/FC410gkW1JI71hpK1hiOW3MYFVcDQsfUB+tQS7e1GLC6cSS21ZvMaE0ouZ3rLT0WUaoFKLY1aokzGDipedfCiUts0ZIeJ/SnHiLjCfLT1Gr+KasxXy1yY+9OEAG1R864pVVtqScATtVPMuA5RR96KYLWxvB2qd5QqIfUfima7cGkBF1Hkmp3vMdYuBVG4Izms1Ha2p4IEUjWwFA9aabxHyo3sYrObugdCyN8/xSmIWPWcigy4+1QbxKFtOi5nnTg0f6hEXOod+k1usEtgPbG0hjigqr5u0gDBnmksXLeggswJbEKTR1lX5H23rLTpKg0Qo9qTzFYdKufdYrLcg9SOAMfLUVSNGhjw1O5knmk1FsFTHeKOvScKSOY4opitxQHT3FTv9SgGtc8RbJQgkAHsa1xwwJE+2k4oCtkfDB5rMJXO1RteJswR5mf9TRueJRRkN+N6cUcxd5IE47c0jjWhmDG/eqQV1Y9uaW3qe2zMIPNbYKinTIJHBimuQ9y2pnBrBdagsuJ2itd6HsueG2PHFDWLvbHbAFMiaFG/5rZ1HO9HSSBJODipMmrUZOKfoGRA70ukqxJyDsRWC/DOrVnsKCLRiRgGaMEKcyKVVYaQcwN+9Mw0qZwBREnatoATzv8AamuHoP70LJm2JyGrXEMExmZqxa4iiLsB+TVVtIVPT+ppiiNOZIP3rLCrH2row5v6e0wYs7Ag7BjSNatyAFJB3BMzVtixP1GlmepVYnsKyTBVX+0mP8jThFIEqwH+xrKJEld/XamtwSwxvAqNJ5KnSDyfrJkVVbKifmx3YmgXgrIACnJnmnnkGjDWZU304O8HeiltPLVoJB2B4pWMwIJq9ofBQjaNqIqgLaAGVBk71J7SAzB9yT/7XSqaEGSZ5NIQCJOoehFMVcpPiQTNy3njTSg32EC+k5/sp7inWrsWgL1KODUWuKpAONWxGa0wCK7AsbkScjcH1pil3zVAdAWGIB2/NBVKkHj9qqqjzrJk4mSc0ExV8MHiMxp5oBHnUWOT2HaqtkSF1NyOBUerYfMIJEzVFT4yArNPMwPxTAOGJUmOcVGzchgBJJO4M10LJUqx3wTG5qhpWuAjLj/rt+tCzd8RoCretQMCUqTKdZ7xVfBxBmgtr8U4JBtmNxpotcvFAdaZ/wAdqCCQwmIMTQJ1SJAUDMcVYNIxLp8rg94qRR5k9LDaBVzGglgP3okKDETNbjDkDaXYMGGMlRTG+9t0uLaZlURtB96oFDXbjQMADHtQKHySNZk4mgqjxIMfDugRPy7UBdtqzALd6snpoJb02kWdhA9KAVsjMDmpETxCIxJS5E/QauPFKW6bd4/8DQZSyQeCKsgJ3HNRc126syUuKPVarYY2wehhPJ5rXVYXWI+g71ikWgdIyBvQU0uMrMdDMpMysRNEudmtuCckaaR7TzBLaBkL60UR1ADDPrVgf//Z');
        for (let gi = 0; gi < 48; gi++) {
          const gx = (((Math.sin(gi * 17.31) * 43758.54) % 1 + 1) % 1 - 0.5) * 320;
          const gz = (((Math.sin(gi * 63.17) * 19341.12) % 1 + 1) % 1 - 0.5) * 340;
          const gy = getDreamHillY(gx, gz);
          spawnRepoProp(level94Group, 'realtime_grass.glb', gx, gy - 0.05, gz, 0.9, gi * 1.1, { centerXZ: true });
        }
        [[-52, 128, 0.5], [56, 82, -0.7], [-58, -42, 1.2], [58, -96, -1.1]].forEach(([hx, hz, ry]) => {
          const hy = getDreamHillY(hx, hz);
          spawnRepoProp(level94Group, 'suburban_house.glb', hx, hy - 0.2, hz, 8.2, ry, { centerXZ: true });
        });

        l94CastleGroup = new THREE.Group();
        l94CastleGroup.position.set(0, 78, -265);
        l94CastleGroup.scale.set(2.1, 2.1, 2.1);
        const mtn = new THREE.Mesh(
          new THREE.ConeGeometry(22, 24, 6),
          new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.32 })
        );
        mtn.rotation.x = Math.PI; mtn.position.y = -12; l94CastleGroup.add(mtn);
        const keep = new THREE.Mesh(new THREE.BoxGeometry(16, 11, 14), clapMat);
        keep.position.y = 5.5; l94CastleGroup.add(keep);
        [[-8, -7], [8, -7], [-8, 7], [8, 7], [0, 0]].forEach(([tx, tz], idx) => {
          const th = idx === 4 ? 19 : 14;
          const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, th, 10), clapMat);
          tw.position.set(tx, th / 2, tz); l94CastleGroup.add(tw);
          const sp = new THREE.Mesh(new THREE.ConeGeometry(3.0, 6.2, 10), roofMat);
          sp.position.set(tx, th + 3.0, tz); l94CastleGroup.add(sp);
        });
        level94Group.add(l94CastleGroup);

        // 10 Collectible Dream Memories (placed at exact rolling-hill height inside cottages & hills!)
        const orbSpots = [
          [-38, 145], [38, 145], [-138, 39], [138, 39],
          [-45, -51], [45, -51], [-132, -141], [132, -141],
          [0, 12], [65, -145]
        ];
        orbSpots.forEach(([ox, oz], idx) => {
          const oy = getDreamHillY(ox, oz) + 1.4;
          const og = new THREE.Group(); og.position.set(ox, oy, oz);
          const core = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.45, 0),
            new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x38bdf8 : 0xfde047 })
          );
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.68, 0.06, 8, 20),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
          );
          level94Group.add(og);
          if (typeof gltfLoader !== 'undefined') {
            gltfLoader.load(REPO_GLB_BASE + 'crystal.glb', (gltf) => {
              const m = gltf.scene; stripGltfLights(m); m.scale.setScalar(0.55); og.add(m);
            }, undefined, () => {});
          }
          og.visible = false; // Xotira collection removed — pure Dreamcore exploration & night survival
        });

        // Castle Exit Portal (Oq Qasr Darvozasi) perched on North Hill (z = -205)
        // Hide Level 94 Exit randomly INSIDE one of the far Dreamcore houses!
        const farHouses94 = l94Houses.filter((h) => h.halfX !== undefined && Math.hypot(h.x - l94Spawn.x, h.z - l94Spawn.z) >= 65);
        if (farHouses94.length) {
          const chosenH = farHouses94[Math.floor(Math.random() * farHouses94.length)];
          l94Exit.x = chosenH.x + 1.8;
          l94Exit.z = chosenH.z + 2.2;
        }
        const exY = getDreamHillY(l94Exit.x, l94Exit.z);
        const exG = new THREE.Group(); exG.position.set(l94Exit.x, exY, l94Exit.z);
        if (typeof loadGlbIntoGroup === 'function') {
          loadGlbIntoGroup('exit_sign.glb', exG, { x: 0, y: 2.95, z: 0.3, rotY: 0, targetH: 0.44 });
        }
        [-2.8, 2.8].forEach((px) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.68, 6.6, 10), clapMat);
          p.position.set(px, 3.3, 0); exG.add(p);
        });
        const arch = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.1, 1.3), clapMat);
        arch.position.set(0, 6.5, 0); exG.add(arch);
        const pMat = new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
        const portal = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 5.8), pMat);
        portal.position.set(0, 2.9, 0); exG.add(portal);
        const rMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const crown = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.16, 8, 20), rMat);
        crown.position.set(0, 7.6, 0); exG.add(crown);
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(1.6, 3.6, 95, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
        );
        beam.position.set(0, 47.5, 0); beam.visible = false; exG.add(beam);
        const eLight = new THREE.PointLight(0xef4444, 1.8, 24);
        eLight.position.set(0, 3.8, 1.8); exG.add(eLight);
        level94Group.add(exG);
        l94Exit.portalMat = pMat; l94Exit.ringMat = rMat; l94Exit.light = eLight; l94Exit.beam = beam;

        // Giant Nightmare Horror Wolf ("Qo'rqinchli Tungi Bo'ri") for Level 94 Night Hunt!
        // Procedural wolf removed — Level 94 uses real wolf.glb directly

        // Place real working 3D house.glb cottages right in the visible Dreamcore village + register as Safe Houses!
        [
          [-26, 158, 0.3], [28, 152, -0.4], [-42, 118, 0.6], [38, 110, -0.5],
          [-24, 72, 0.2], [32, 62, -0.3], [-48, 22, 0.5], [44, 18, -0.6],
          [95, -95, 0.4], [-95, -110, -0.5]
        ].forEach(([hx, hz, ry]) => {
          const hy = getDreamHillY(hx, hz);
          spawnRepoProp(level94Group, 'house.glb', hx, hy - 0.2, hz, 7.5, ry, { centerXZ: true });

          if (typeof l94Houses !== 'undefined') l94Houses.push({ x: hx, z: hz, half: 4.6 });
        });
        l94Spawn.y = getDreamHillY(l94Spawn.x, l94Spawn.z) + 1.65;
        animationGroup.position.copy(l94MonsterSpawn);
        animationGroup.visible = false;
        level94Group.add(animationGroup);
        if (typeof gltfLoader !== 'undefined') {
          gltfLoader.load(REPO_GLB_BASE + 'wolf.glb', (gltf) => {
            const wm = gltf.scene;
            stripGltfLights(wm);
            wm.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
            window.__zulmatNormalizeRigged(wm, 2.25);
            while (animationGroup.children.length > 0) animationGroup.remove(animationGroup.children[0]);
            animationGroup.add(wm);
            l94WolfLoaded = true;
            if (gltf.animations && gltf.animations.length > 0) {
              const mx = new THREE.AnimationMixer(wm);
              const walkClip = gltf.animations.find((a) => /02_walk|walk/i.test(a.name)) || gltf.animations[0];
              const runClip = gltf.animations.find((a) => /01_run|run/i.test(a.name)) || walkClip;
              const walkAct = mx.clipAction(walkClip);
              const runAct = mx.clipAction(runClip);
              runAct.play();
              activeMonsterMixers.push({ mixer: mx, walkAct, runAct, current: 'run', walkRate: 1.0, chaseRate: 1.3 });
            }
          }, undefined, () => {});
        }
      }

      // ============================================================
      // LEVEL 9223372036854775807 — "THE TRUE FINAL LEVEL"
      // MONOCHROME ENDLESS CONCRETE SPIRAL STAIRCASE + FLOOR 94 VOID JUMP
      // ============================================================
      const L922_FLOORS = 36;
      const L922_FLOOR_H = 4.2;
      const L922_STEPS_PER_FLOOR = 18;
      const L922_R_IN = 2.05;
      const L922_R_OUT = 7.4;
      const l922Plaques = [];
      let l922TargetFloor = 16;

      function makeMonoConcreteTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#5a5e63'; g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 3200; i++) {
          const v = 65 + Math.floor(Math.random() * 55);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
          g.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2 + Math.random() * 3);
        }
        g.strokeStyle = 'rgba(20,20,22,0.22)'; g.lineWidth = 2;
        for (let y = 0; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      }

      function makeFloorPlaqueTex(numStr, isAnomaly) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 160;
        const g = c.getContext('2d');
        g.fillStyle = isAnomaly ? '#e5e7eb' : '#272a2e';
        g.fillRect(0, 0, 256, 160);
        g.strokeStyle = isAnomaly ? '#111827' : '#71717a';
        g.lineWidth = 8; g.strokeRect(8, 8, 240, 144);
        g.fillStyle = isAnomaly ? '#09090b' : '#e4e4e7';
        g.font = 'bold 82px monospace';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(numStr), 128, 86);
        return new THREE.CanvasTexture(c);
      }

      function refreshL922Plaques() {
        l922TargetFloor = 12 + Math.floor(Math.random() * 13); // Floor 12..24
        l922Plaques.forEach((pl) => {
          const isTarget = (pl.floor === l922TargetFloor);
          const label = isTarget ? '94' : String(pl.floor);
          if (pl.mesh.material.map) pl.mesh.material.map.dispose();
          pl.mesh.material.map = makeFloorPlaqueTex(label, isTarget);
          pl.mesh.material.needsUpdate = true;
        });
      }

      function buildLevel922() {
        l922Plaques.length = 0;
        const totalH = L922_FLOORS * L922_FLOOR_H + 16;

        const l922WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#6b7280'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 4; for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); } for (let x = 0; x < w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 8, Math.max(8, Math.round(totalH / 10)), '__ZHD__:hd_019:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAgMAAQQFBv/EACsQAAICAgECBQQBBQAAAAAAAAABAhEDITESUQQTQXGRMkJhgSIFFVKh0f/EABUBAQEAAAAAAAAAAAAAAAAAAAAB/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A8ioy7lrHLuzVGAyGMisnkSau2Mj4WbS2zfHFcH7GrHiTitAcpeCk/Vhf2+T+5nbjiV8DFi2gOC/6dJfcxcvBSXqz0UsafAieJb0BwJ+Gkk3bAeGaXLO3kxXF0vQzyxrp4A5LxyXqwXGXc6E8Yl4wHxa7joVp2gVii6/ivgbHGuiqV+xENg1pJofhnFRVtCccKNGOEXBdS0FOU4pf8C86HcBwhukgljg39KX6Ajyx4tP9gynF7tUMlixNKoJV+BU4Lo0lfsAjJJcJozOUelW0aXCk7oQ8a6doDPNpCZONmmcF2FPHG+F8ANiNiJi1q2Mi1fID46XI2D/jH2Mzmtb0hsZLpQD0/wAhQloR1a2RZFf1IB7k+5TbFrIqVsF5F3Aub09+gqX0r2JKavkGT0AuVbFewcmq2xbavTQFoNPYtPQUXsBrrpthwpJCruDCu0gHKSol36IVZe+4DXSBvbrQHVfqUn6AXNpx36Ay0iS3B1zQLdxQRTAZdgN7sKWprv8A7D6lzYHRF/avgtRSjVe2gGdaapNFxyKlbAiqIkqAb5irkjyxerApdidMey+AD8xcWvkjmubQPRD/ABXwRpV3/QBOaqkwFkVK2TgGlWwI5ruC8ke5Gl+ynGN8L4Aif5LTErLHuWskd7Adei09IQ8sQvMjoByZV/kV5kSebEB3UTq3sUsq1ZPNjfIDW7Bb0LeWJXmR5AZaoGxbyR7leZHuB//Z');
        const l922StepTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#52565c'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#3f434a'; ctx.lineWidth = 4; for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        }, 1, 1, '__ZHD__:hd_020:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQABAQEBAQEAAAAAAAAAAAAAAQIAAwQG/8QAKxAAAgIBBAIBAwMFAQAAAAAAAAECESEDEjFBUZETYXGBUqGxBCIjgsHh/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAH/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD51fLeG6+5SlrXSb9lpeCVLOCDbtby/Y7tVrLfs19vgE7b8AN6nNv2G7V8v2KV/QGvABu1K5fs2/Ud5YKLdvgdOMld/sA7tRdtfkN2orbbS+4yjbGnxh/cCXLU7b9mbn5fsrc9uFj7BzK8gc4662imruqYqWreHL2Uvn8y9gRKSWL5CDW53wkdr/qG7bfsf83mXsDhHU6H5PB23arXLf1szet9fYHJ6nHZK1bksUjtu1ur9m3avbl7A5y1FSz+Q+aKeejo5ayzukvyKlrfqb/2A4vVWM56Ofy1LFnrT1/1S9kzlqp5cvYFLHgrdiwd00vJiKP7unguOau6ZMayniym6z+wAtFeKCWistX7Fajt9pj8hRPxKnhmapfwWpJzdme1vC/8A5pWVtrvoUqwLS57AkJK1ZVUuyb6AeieOhsm8ogOUVb57Jun9BlNfcoO6KWGqyEc5o2d12Br3NlN1x1waFZfgmSbtLl8AKnZ1WUcdNO76Ol1wAywR2LdJ/sTG+yAvoX9TS+mTU++gNtslrOMFJlJXmyoI84B5GNJcGckgog6VeS3xaOSy3ZaeKCGJTy+ERePyUnwyKmadYdELDz0dZ54BVtaA0atsqTT4IU4q0KaoIG++ATaVFYrkJOuWgBSbtVWRlFSj/w5p5Y2BUavpi3iiU15RpSw3fAVVUiou1/BKkq5KjKKvJUPf1JeLVG3pNJMlyVPJB//2Q==');

        const concMat = new THREE.MeshLambertMaterial({ map: l922StepTex, color: 0xd1d5db });
        const darkConcMat = new THREE.MeshLambertMaterial({ map: l922WallTex, color: 0x71717a });
        const railMetalMat = new THREE.MeshLambertMaterial({ color: 0x27272a });
        const windowGlowMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
        const beamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.085, side: THREE.DoubleSide, depthWrite: false });

        // Ground Floor 0 Base Platform (with dark central abyss pit below y=0)
        const baseRing = new THREE.Mesh(
          new THREE.RingGeometry(L922_R_IN, L922_R_OUT + 0.4, 32),
          darkConcMat
        );
        baseRing.rotation.x = -Math.PI / 2; baseRing.position.y = 0.02;
        level922Group.add(baseRing);

        // Deep Abyss Void Tube beneath Floor 0
        const abyssTube = new THREE.Mesh(
          new THREE.CylinderGeometry(L922_R_IN, L922_R_IN, 48, 24, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x050608, side: THREE.BackSide })
        );
        abyssTube.position.y = -24;
        level922Group.add(abyssTube);

        // Outer Brutalist Concrete Cylindrical Enclosure Wall
        const outerWall = new THREE.Mesh(
          new THREE.CylinderGeometry(L922_R_OUT + 0.35, L922_R_OUT + 0.35, totalH, 32, 1, true),
          new THREE.MeshLambertMaterial({ map: l922WallTex, color: 0xa1a1aa, side: THREE.BackSide })
        );
        outerWall.position.y = totalH / 2 - 4;
        level922Group.add(outerWall);

        // Instanced Concrete Spiral Steps + Low Inner Parapet Curbs + Steel Handrail Posts
        const totalSteps = L922_FLOORS * L922_STEPS_PER_FLOOR;
        const stepLen = L922_R_OUT - L922_R_IN + 0.35;
        const stepGeo = new THREE.BoxGeometry(stepLen, 0.28, 1.58);
        const stepInst = new THREE.InstancedMesh(stepGeo, concMat, totalSteps);
        stepInst.frustumCulled = false;
        stepInst.frustumCulled = false;

        const curbGeo = new THREE.BoxGeometry(0.24, 0.56, 1.05);
        const curbInst = new THREE.InstancedMesh(curbGeo, darkConcMat, totalSteps);
        curbInst.frustumCulled = false;
        curbInst.frustumCulled = false;

        const postGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.52, 6);
        const postInst = new THREE.InstancedMesh(postGeo, railMetalMat, totalSteps);
        postInst.frustumCulled = false;
        postInst.frustumCulled = false;

        const railGeo = new THREE.BoxGeometry(0.06, 0.06, 1.18);
        const railInst = new THREE.InstancedMesh(railGeo, railMetalMat, totalSteps);
        railInst.frustumCulled = false;
        railInst.frustumCulled = false;

        const dummy = new THREE.Object3D();
        const rMid = (L922_R_IN + L922_R_OUT) * 0.5;
        for (let i = 0; i < totalSteps; i++) {
          const frac = i / L922_STEPS_PER_FLOOR;
          const ang = frac * Math.PI * 2;
          const y = frac * L922_FLOOR_H;

          dummy.position.set(Math.cos(ang) * rMid, y - 0.14, Math.sin(ang) * rMid);
          dummy.rotation.set(0, -ang, 0);
          dummy.updateMatrix();
          stepInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(Math.cos(ang) * (L922_R_IN + 0.08), y + 0.28, Math.sin(ang) * (L922_R_IN + 0.08));
          dummy.rotation.set(0, -ang, 0);
          dummy.updateMatrix();
          curbInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(Math.cos(ang) * (L922_R_IN + 0.08), y + 0.80, Math.sin(ang) * (L922_R_IN + 0.08));
          dummy.rotation.set(0, -ang, 0);
          dummy.updateMatrix();
          postInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(Math.cos(ang) * (L922_R_IN + 0.08), y + 1.06, Math.sin(ang) * (L922_R_IN + 0.08));
          dummy.rotation.set(0.22, -ang, 0);
          dummy.updateMatrix();
          railInst.setMatrixAt(i, dummy.matrix);
        }
        stepInst.instanceMatrix.needsUpdate = true;
        curbInst.instanceMatrix.needsUpdate = true;
        postInst.instanceMatrix.needsUpdate = true;
        railInst.instanceMatrix.needsUpdate = true;
        level922Group.add(stepInst, curbInst, postInst, railInst);

        // Iconic Vertical Slatted Blinding White Windows + Volumetric Light Shafts + Floor Number Plaques
        for (let f = 0; f < L922_FLOORS; f++) {
          const baseY = f * L922_FLOOR_H;
          for (let s = -2; s <= 2; s++) {
            const wAng = Math.PI * 0.35 + s * 0.11;
            const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 3.1), windowGlowMat);
            slit.position.set(Math.cos(wAng) * (L922_R_OUT + 0.2), baseY + 2.1, Math.sin(wAng) * (L922_R_OUT + 0.2));
            slit.lookAt(0, baseY + 2.1, 0);
            level922Group.add(slit);
          }
          if (f % 2 === 0) {
            const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), beamMat);
            beam.position.set(Math.cos(Math.PI * 0.35) * 2.2, baseY + 1.8, Math.sin(Math.PI * 0.35) * 2.2);
            beam.rotation.y = -Math.PI * 0.35 + Math.PI / 2;
            beam.rotation.z = 0.42;
            level922Group.add(beam);
          }
          const pAng = Math.PI * 1.15;
          const pMat = new THREE.MeshBasicMaterial({ map: makeFloorPlaqueTex(String(f), false) });
          const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), pMat);
          plaque.position.set(Math.cos(pAng) * (L922_R_OUT + 0.18), baseY + 2.0, Math.sin(pAng) * (L922_R_OUT + 0.18));
          plaque.lookAt(0, baseY + 2.0, 0);
          level922Group.add(plaque);
          if (f > 0) l922Plaques.push({ floor: f, mesh: plaque });
        }

        const topGlow = new THREE.Mesh(
          new THREE.CircleGeometry(L922_R_OUT + 0.5, 24),
          new THREE.MeshBasicMaterial({ color: 0xe5e7eb, side: THREE.DoubleSide })
        );
        topGlow.rotation.x = Math.PI / 2;
        topGlow.position.y = totalH - 6;
        level922Group.add(topGlow);

        refreshL922Plaques();
      }

      // Reusable real internet 3D .glb prop spawner (strips embedded glTF lights!)
      function spawnGltfProp(parentGroup, relPath, x, y, z, targetH, rotY = 0) {
        const rp = String(relPath || '');
        if (/Sofa|Chair/i.test(rp)) {
          spawnRepoProp(parentGroup, 'bench.glb', x, y, z, targetH, rotY, { centerXZ: true });
        } else if (/Refrigerator/i.test(rp)) {
          spawnRepoProp(parentGroup, 'vending_machine.glb', x, y, z, targetH, rotY, { centerXZ: true });
        } else if (/WaterBottle/i.test(rp)) {
          spawnRepoProp(parentGroup, 'almond_water.glb', x, y, z, targetH, rotY, { centerXZ: true });
        } else if (/BoomBox|Camera/i.test(rp)) {
          spawnRepoProp(parentGroup, 'cassette_1.glb', x, y, z, targetH * 0.65, rotY, { centerXZ: true });
        } else if (/Lantern|BarnLamp/i.test(rp)) {
          const lg = new THREE.Group(); lg.position.set(x, y, z);
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, Math.max(0.32, targetH * 0.6), 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
          body.position.y = Math.max(0.18, targetH * 0.3);
          lg.add(body); parentGroup.add(lg);
        } else {
          spawnRepoProp(parentGroup, 'cabinet.glb', x, y, z, targetH, rotY, { centerXZ: true });
        }
      }
      if (window._pendingGltfProps && window._pendingGltfProps.length) {
        window._pendingGltfProps.forEach((a) => spawnGltfProp(...a));
        window._pendingGltfProps.length = 0;
      }

      // ============================================================
      // LEVEL 9 — DARKENED SUBURBS (220m MIDNIGHT NEIGHBORHOOD & BACKYARD LABYRINTH)
      // ============================================================
      const l9FuseBoxes = [];
      const l9Lamps = [];
      const l9Exit = { x: 0, z: -104, unlocked: true, signMat: null, light: null };
      const l9Spawn = new THREE.Vector3(0, 1.65, 96);
      const l9WatcherGroup = new THREE.Group();
      const l9WatcherPos = new THREE.Vector3(-42, 0, -24);

      function makeL9Tex(drawFn, repX, repY, b64) {
        const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
        const ctx = cv.getContext('2d');
        drawFn(ctx, 512, 512);
        const tex = new THREE.CanvasTexture(cv);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        if (repX && repY) tex.repeat.set(repX, repY);
        if (b64) {
          try {
            const im = new Image();
            im.onload = function() {
              if ((im.naturalWidth || 0) >= 128) window.__zulmatDrawHd(ctx, im, tex);
            };
            if (typeof b64 === 'string' && b64.startsWith('__ZHD__:')) {
              const p = b64.split(':');
              im.src = window.__zulmatRegImg(p[1], 'data:image/jpeg;base64,' + p[2], im);
            } else {
              im.src = 'data:image/jpeg;base64,' + b64;
            }
          } catch (e) {}
        }
        return tex;
      }

      function buildLevel9() {
        l9Boxes.length = 0; l9FuseBoxes.length = 0; l9Lamps.length = 0;

        // 1. Seamless Procedural Textures for Level 9
        const l9GrassTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#0c1510'; ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < 3600; i++) {
            const x = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * w;
            const y = (Math.sin(i * 78.233) * 19341.123 % 1 + 1) % 1 * h;
            ctx.fillStyle = i % 3 === 0 ? '#142419' : (i % 5 === 0 ? '#070d09' : '#1a2e20');
            ctx.fillRect(x, y, 3, 6);
          }
        }, 42, 42, '__ZHD__:hd_021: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');

        const l9RoadTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#171b22'; ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < 2400; i++) {
            const x = (Math.sin(i * 9.13) * 9182.1 % 1 + 1) % 1 * w;
            const y = (Math.sin(i * 41.7) * 5123.4 % 1 + 1) % 1 * h;
            ctx.fillStyle = i % 2 === 0 ? '#1e232c' : '#101318';
            ctx.fillRect(x, y, 2, 2);
          }
          // Subtle wet puddles & dashed center line
          ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
          ctx.beginPath(); ctx.ellipse(140, 180, 68, 36, 0.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(380, 390, 54, 28, -0.3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#927022';
          for (let y = 16; y < h; y += 64) ctx.fillRect(w / 2 - 5, y, 10, 34);
        }, 1, 28, '__ZHD__:hd_022:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDAAQG/8QAJRAAAgICAgICAwEBAQAAAAAAAAECESExA0ESYVFxIjKBBBOx/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFhEBAQEAAAAAAAAAAAAAAAAAAAER/9oADAMBAAIRAxEAPwDxzyibjbfpFPW79Cvfv4NspRuLa6DKNpq8jNq06sEZwjNeWfRBBccm/wBWV4uJWnI6ZeDa8aytIn+qVDDSyxJ0K7H+xOR1DBQy2Ntpf2zlc5dOkU4FPkm2njsmjpT6oHQ3gDX0VCJttpaF3o1prCr+gvLYVLkf5UIo+T6/pWcLk8jR4oreSYocCzjVlatWaKUY/wAsMYtRSe6KgE+Zfh9FqAoeaf0BxZK/5pSjypJtRbzXY0eKLSdnTxriSVqpLskhVnNaqiXK6f2aTVumTlK6fa6+TVSJN1XyHvOwbZs2ZU+xlhXpiJlHmK+bRRmk4pLVBk84GdW6uhJbCA338hjLxeOxG6eSXJJqW8bCq1WPZngHHJSjn5M5Zp0QbypZ0C7Ta0QlJ3XwPCaeH/BorJVJ0Lmx6ticmIFBWx9tJ/bOVzl06RTgU+Sbp47IOi/QHoZw9aFqvmioDyhHG3n4Kb9iuthUo/i2ugyVpq8hdWnV+gxnCM05Z9Ig5/8AnJuvFleLiynI6peDacaytE/1SoYaGxOZXx/WStdm8fOMlXRRxZK/5pSjypJtRbzXYY8Sas6eNcSStfkiSFWc1qiXLh/ZpNeWGLKStXs1ULdtxxX2K9mtOqVMHZFR5H+VCpW+v6VnC5BjxJPOSYNwft67HawFR8VhezJOkvRQXqxoyqV/JO6Jzm1L0BVYtdJheHsnxzTVsZy1dEG8q3ozbatHPKbuhoTWmNFL7N9mB/4A62MsK+xEx3VL7RQzVxq8UZ7Dj4FlkD//2Q==');

        const l9WalkTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#262b33'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#14171c'; ctx.lineWidth = 4;
          for (let y = 0; y <= h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 4, 4);

        const l9SidingTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#242936'; ctx.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 32) {
            ctx.fillStyle = '#2d3342'; ctx.fillRect(0, y, w, 26);
            ctx.fillStyle = '#141720'; ctx.fillRect(0, y + 26, w, 6);
          }
        }, 2, 2, '__ZHD__:hd_023:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDAAQF/8QANBAAAQQABAMGBQMEAwAAAAAAAQACAxESITGRE0FRBCIyYXGBM0JSU5IUYqEjcrHhgsHw/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFhEBAQEAAAAAAAAAAAAAAAAAAAER/9oADAMBAAIRAxEAPwDw6/aFPIG8IpEvm+3GPcoYpucbK9SqycA1eDJK6PGM2Ai0OLOABgZfqVPidpzaWMrrZRVmRgAAMyHSkeExznuDdRWSmySerDYzfmUWv7QCSGR7lEDusdhcPJVoVYGXmud/Gc8uwsvytUY/tGr2sf6kqKs5orJp2U8Jw3h/lEvldrFHX9xU7nw4cLbrXEVRRoGGyAjgA5KIEwGbGEXepT8Sf7bNyiMXNBzpTbI3EQS3fRPLHGG21rdkGRM6CutIpTMxj6FEHos6U5uBaQOVoujOPKNhH+EeDGReBuygiZcbSGtFgXr58lbGWYgavUZ2lMMdjujZMIGfSD7Jgz5W4yAWnqnZI2hpZ80h7PEAe63ZEQRfQ0+yoo51Z2N0SQeY3UxBFXgbsjwYvobsiCXDqN0bbWoS8CP6G7IcGO6wt2QBzZHAjhs9Q45JWteNI2kHq4q7i1oLrJ9CoGRhaKcQDqDkinJmAosYfcoB0w0Yw+5WEjcgSMIGuJYShrnGgRoKIQLUxNlrd0XSyR6sYB1JW4x1wi+lhGZ7HxgPNG71BQC5XjEGMrl3imub7bPyKoJGkajDyzCfE06uGQoZhERJmrwsHuVg6avCzdVBGti+gcEGeEGz7oEub6GblKRMbtjPyKtizHe5dUCWj5/5QczY4j8raTcGIZ4W7IBsmoAGf1FYmUiiGHpmckVTgxnMNGyQtiDqwtv0TNkmA8LHf8iph8rXEiNlc7cgpw2EUGtyvktwO7iDWafSpmSWvhso65lFhlEeEsZVcyUFeAygcLcxaLuzNoOEQwnIULUWPmaBbQ8DLWlRvapAa/Tsrn3zn/CgUxRtsGNuIcslmQseA4RtzSTGWWTFw2CxVXf/AEmjdMxgaA015lIHMEf22qboIq8A/hPinOYDR7lKTMciAfQlVDNksE4XanksZMjVenNYQRE0Y27ICCMAdwbIpHEkNIbnSduTGg6jotwY7+G3ZYQRn5G7IFMprKJx9wqtcS0EigfNTMDMiI27LDs0epY30pEW7oF4hawqvE3dSPZmYcg3ZMOzsF2xpFZZc0Dgt6jdKHgl2mR6ocBmuBuyAiippMYz8kD4x/4oh4ByzI1pRMUYPwx6UE3Bjy/pNQDFKB8Nov8AcUoM95VX93+lZ1Vl/lJja2qsk+aAYpsu633ciHTD5GbpwcXOlia00QJimI8DfyRb2iZjcJiicDrmbPunGQ1KhPeEOaTdUUHQe0udFwv08YrMEOOR2SY5dcDPyKliJY4tFlDE8ju2QVFOZpAMJY3oe/8A6Qa+UADA05Vm5SiY4EEhOxuCS3aVraBsUt+Bl+pTXNXw2H0JTNrzPunxgZG91Uf/2Q==');

        const l9RoofTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#11141c'; ctx.fillRect(0, 0, w, h);
          for (let y = 0; y < h; y += 32) {
            const off = (y / 32) % 2 === 0 ? 0 : 24;
            for (let x = -32; x < w + 32; x += 48) {
              ctx.fillStyle = '#181c26'; ctx.fillRect(x + off, y, 44, 28);
              ctx.strokeStyle = '#090b10'; ctx.strokeRect(x + off, y, 44, 28);
            }
          }
        }, 3, 3);

        const l9FenceTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#231912'; ctx.fillRect(0, 0, w, h);
          for (let x = 0; x < w; x += 32) {
            ctx.fillStyle = (x / 32) % 2 === 0 ? '#2e2118' : '#261b13';
            ctx.fillRect(x + 2, 0, 28, h);
            ctx.fillStyle = '#120c08'; ctx.fillRect(x, 0, 2, h);
          }
          ctx.fillStyle = '#1c130d';
          ctx.fillRect(0, 110, w, 24); ctx.fillRect(0, 380, w, 24);
        }, 3, 1);

        // Ground
        const gnd = new THREE.Mesh(
          new THREE.PlaneGeometry(800, 800),
          new THREE.MeshLambertMaterial({ map: l9GrassTex })
        );
        gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; level9Group.add(gnd);

        // Outer boundary walls (±120m)
        const bMat = new THREE.MeshLambertMaterial({ map: l9FenceTex, color: 0x64748b });
        [[0, -120, 242, 1.5], [0, 120, 242, 1.5], [-120, 0, 1.5, 242], [120, 0, 1.5, 242]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 3.6, d), bMat);
          m.position.set(x, 1.8, z); level9Group.add(m);
          l9Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Wet Midnight Asphalt Streets + Raised Concrete Sidewalks
        const roadMat = new THREE.MeshLambertMaterial({ map: l9RoadTex });
        const walkMat = new THREE.MeshLambertMaterial({ map: l9WalkTex });
        const streetLines = [-80, -40, 0, 40, 80];
        streetLines.forEach((c) => {
          const r1 = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 236), roadMat);
          r1.rotation.x = -Math.PI / 2; r1.position.set(c, 0.03, 0); level9Group.add(r1);
          const sw1L = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 236), walkMat);
          sw1L.position.set(c - 5.1, 0.07, 0); level9Group.add(sw1L);
          const sw1R = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 236), walkMat);
          sw1R.position.set(c + 5.1, 0.07, 0); level9Group.add(sw1R);

          const r2 = new THREE.Mesh(new THREE.PlaneGeometry(236, 8.0), roadMat);
          r2.rotation.x = -Math.PI / 2; r2.position.set(0, 0.025, c); level9Group.add(r2);
        });

        // Houses (Enterable & Solid Suburban Colonial Houses)
        const hMat = new THREE.MeshLambertMaterial({ map: l9SidingTex });
        const hMat2 = new THREE.MeshLambertMaterial({ map: l9SidingTex, color: 0x94a3b8 });
        const rMat = new THREE.MeshLambertMaterial({ map: l9RoofTex });
        const floorInMat = new THREE.MeshLambertMaterial({ color: 0x261d15 });
        const wGlow = new THREE.MeshBasicMaterial({ color: 0x92400e });
        const wDim = new THREE.MeshBasicMaterial({ color: 0x1e293b });

        function addSuburbanHouse(hx, hz, enterable, idx) {
          const mat = idx % 2 === 0 ? hMat : hMat2;
          const W = 12, D = 10, H = 5.4;
          // Pitched roof + chimney
          const roof = new THREE.Mesh(new THREE.ConeGeometry(9.4, 3.8, 4), rMat);
          roof.rotation.y = Math.PI / 4; roof.position.set(hx, H + 1.9, hz); level9Group.add(roof);
          const chim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), new THREE.MeshLambertMaterial({ color: 0x332724 }));
          chim.position.set(hx - 3.2, H + 2.4, hz - 2.0); level9Group.add(chim);

          if (enterable) {
            // Floor & porch steps
            const fl = new THREE.Mesh(new THREE.BoxGeometry(W, 0.18, D), floorInMat);
            fl.position.set(hx, 0.09, hz); level9Group.add(fl);
            const porch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 2.2), walkMat);
            porch.position.set(hx, 0.11, hz + D / 2 + 1.1); level9Group.add(porch);

            // Back, Left, Right walls
            const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.45), mat);
            back.position.set(hx, H / 2, hz - D / 2); level9Group.add(back);
            l9Boxes.push({ x: hx, z: hz - D / 2, halfX: W / 2, halfZ: 0.35 });

            const left = new THREE.Mesh(new THREE.BoxGeometry(0.45, H, D), mat);
            left.position.set(hx - W / 2, H / 2, hz); level9Group.add(left);
            l9Boxes.push({ x: hx - W / 2, z: hz, halfX: 0.35, halfZ: D / 2 });

            const right = new THREE.Mesh(new THREE.BoxGeometry(0.45, H, D), mat);
            right.position.set(hx + W / 2, H / 2, hz); level9Group.add(right);
            l9Boxes.push({ x: hx + W / 2, z: hz, halfX: 0.35, halfZ: D / 2 });

            // Front wall with 3.2m center doorway
            const fL = new THREE.Mesh(new THREE.BoxGeometry(4.4, H, 0.45), mat);
            fL.position.set(hx - 3.8, H / 2, hz + D / 2); level9Group.add(fL);
            l9Boxes.push({ x: hx - 3.8, z: hz + D / 2, halfX: 2.2, halfZ: 0.35 });

            const fR = new THREE.Mesh(new THREE.BoxGeometry(4.4, H, 0.45), mat);
            fR.position.set(hx + 3.8, H / 2, hz + D / 2); level9Group.add(fR);
            l9Boxes.push({ x: hx + 3.8, z: hz + D / 2, halfX: 2.2, halfZ: 0.35 });

            const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 0.45), mat);
            lintel.position.set(hx, H - 0.9, hz + D / 2); level9Group.add(lintel);

            // Interior divider wall
            const divW = new THREE.Mesh(new THREE.BoxGeometry(5.5, H - 0.5, 0.35), mat);
            divW.position.set(hx - 1.8, (H - 0.5) / 2, hz - 0.5); level9Group.add(divW);
            l9Boxes.push({ x: hx - 1.8, z: hz - 0.5, halfX: 2.75, halfZ: 0.25 });

            // Glowing front windows + porch lantern
            const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.6), wGlow);
            win1.position.set(hx - 3.8, 2.8, hz + D / 2); level9Group.add(win1);
            const win2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 0.6), wDim);
            win2.position.set(hx + 3.8, 2.8, hz + D / 2); level9Group.add(win2);
            const pLight = new THREE.PointLight(0xd97706, 0.7, 10);
            pLight.position.set(hx, 3.2, hz + D / 2 + 1.2); level9Group.add(pLight);
          } else {
            const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat);
            body.position.set(hx, H / 2, hz); level9Group.add(body);
            const win = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, D + 0.25), idx % 3 === 0 ? wGlow : wDim);
            win.position.set(hx + 2.5, 3.2, hz); level9Group.add(win);
            l9Boxes.push({ x: hx, z: hz, halfX: W / 2 + 0.2, halfZ: D / 2 + 0.2 });
          }
        }

        const heroGlbHouses = [
          [-20, 60, Math.PI], [20, 20, 0], [-20, -20, Math.PI], [20, -60, 0]
        ];
        heroGlbHouses.forEach(([hx, hz, ry]) => {
          spawnRepoProp(level9Group, 'suburban_house.glb', hx, 0, hz, 8.6, ry, { centerXZ: true });
          const pL = new THREE.PointLight(0xd97706, 0.75, 14);
          pL.position.set(hx, 3.4, hz + (ry === 0 ? 6.5 : -6.5)); level9Group.add(pL);
        });

        const housePts = [
          [-60, 60, true], [20, 60, true], [60, 60, false],
          [-60, 20, false], [-20, 20, true], [60, 20, true],
          [-60, -20, true], [20, -20, true], [60, -20, false],
          [-60, -60, false], [-20, -60, true], [60, -60, true]
        ];
        housePts.forEach(([hx, hz, ent], idx) => addSuburbanHouse(hx, hz, ent, idx));

        // Backyard Wooden Fence Labyrinth & Dark Pine Trees
        const fMat = new THREE.MeshLambertMaterial({ map: l9FenceTex });
        const fenceSegs = [
          [-60, 48, 16, 0.45], [-20, 48, 14, 0.45], [20, 48, 16, 0.45], [60, 48, 14, 0.45],
          [-60, 8, 16, 0.45], [20, 8, 16, 0.45], [-20, -32, 16, 0.45], [60, -32, 16, 0.45],
          [-60, -72, 14, 0.45], [20, -72, 16, 0.45],
          [-48, 60, 0.45, 14], [48, 20, 0.45, 14], [-48, -20, 0.45, 14], [48, -60, 0.45, 14]
        ];
        fenceSegs.forEach(([fx, fz, fw, fd]) => {
          const fm = new THREE.Mesh(new THREE.BoxGeometry(fw, 2.3, fd), fMat);
          fm.position.set(fx, 1.15, fz); level9Group.add(fm);
          l9Boxes.push({ x: fx, z: fz, halfX: fw / 2, halfZ: fd / 2 });
        });

        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x1e140d });
        const leafMat = new THREE.MeshLambertMaterial({ color: 0x0b1c12 });
        const treePts = [
          [-95, 90], [-95, 50], [-95, -10], [-95, -70], [95, 85], [95, 25], [95, -35], [95, -85],
          [-32, 72], [32, 72], [-72, 32], [72, 32], [-32, -8], [32, -8], [-72, -48], [72, -48], [-32, -88], [32, -88]
        ];
        treePts.forEach(([tx, tz]) => {
          const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 3.2, 7), trunkMat);
          tr.position.set(tx, 1.6, tz); level9Group.add(tr);
          const lf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.2, 7), leafMat);
          lf.position.set(tx, 5.4, tz); level9Group.add(lf);
          l9Boxes.push({ x: tx, z: tz, halfX: 0.7, halfZ: 0.7 });
        });

        // Flickering Amber Sodium Streetlamps
        const lampPts = [
          [-6, 80], [6, 40], [-6, 0], [6, -40], [-6, -80],
          [-46, 40], [46, 40], [-46, -40], [46, -40]
        ];
        lampPts.forEach(([lx, lz], i) => {
          spawnRepoProp(level9Group, 'streetlamp.glb', lx, 0, lz, 7.8, i * 1.57, { centerXZ: true });
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
          bulb.position.set(lx, 6.5, lz); level9Group.add(bulb);
          const pl = new THREE.PointLight(0xf59e0b, 1.35, 24);
          pl.position.set(lx, 6.1, lz); level9Group.add(pl);
          l9Lamps.push({ light: pl, bulb, phase: i * 1.9 });
          if (i < 4) spawnGltfProp(level9Group, 'Lantern/glTF-Binary/Lantern.glb', lx + 1.2, 0, lz, 0.9, i);
        });

        // Suburban Subway Gate EXIT (z = -104, unlocked from start)
        const exG = new THREE.Group(); exG.position.set(l9Exit.x, 0, l9Exit.z);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.4, 1.2), new THREE.MeshLambertMaterial({ map: l9WalkTex, color: 0x475569 }));
        frame.position.y = 2.2; exG.add(frame);
        const portalVoid = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.4, 1.3), new THREE.MeshBasicMaterial({ color: 0x052e16 }));
        portalVoid.position.y = 1.7; exG.add(portalVoid);
        const sMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.75, 1.35), sMat);
        sign.position.y = 3.85; exG.add(sign);
        const eL = new THREE.PointLight(0x22c55e, 2.0, 22); eL.position.set(0, 3.2, 1.8); exG.add(eL);
        if (typeof loadGlbIntoGroup === 'function') { loadGlbIntoGroup('metal_door.glb', exG, { x: 0, y: 0, z: 0.72, rotY: 0, targetH: 3.1, flatZ: true }); loadGlbIntoGroup('exit_sign.glb', exG, { x: 0, y: 3.25, z: 0.8, rotY: 0, targetH: 0.44 }); }
        level9Group.add(exG);
        l9Exit.signMat = sMat; l9Exit.light = eL;

        // "Neighborhood Watch" Giant Spider-Silhouette Searchlight Entity
        const darkM = new THREE.MeshBasicMaterial({ color: 0x050608 });
        const eyeM = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const body = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 12), darkM);
        body.position.y = 4.6; l9WatcherGroup.add(body);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), eyeM);
        eye.position.set(0, 4.6, 0.95); l9WatcherGroup.add(eye);
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(3.2, 12, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
        );
        cone.rotation.x = -Math.PI / 2; cone.position.set(0, 2.5, 6.5); l9WatcherGroup.add(cone);
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.4;
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.06, 5.2, 6), darkM);
          leg.position.set(Math.cos(a) * 1.4, 2.4, Math.sin(a) * 1.4);
          leg.rotation.z = Math.cos(a) * 0.35; leg.rotation.x = Math.sin(a) * 0.35;
          l9WatcherGroup.add(leg);
        }
        l9WatcherGroup.position.copy(l9WatcherPos);
        level9Group.add(l9WatcherGroup);

        // 3D Instanced Night Grass Tufts across lawns & backyards (avoiding roads & house interiors)
        const gBladeGeo = new THREE.ConeGeometry(0.11, 0.52, 3);
        const gBladeMat = new THREE.MeshLambertMaterial({ color: 0x162b1c });
        const gPts = [];
        for (let gi = 0; gi < 2200; gi++) {
          const gx = (((Math.sin(gi * 12.9898) * 43758.5453) % 1 + 1) % 1 - 0.5) * 210;
          const gz = (((Math.sin(gi * 78.233) * 19341.123) % 1 + 1) % 1 - 0.5) * 210;
          // Skip asphalt roads & sidewalks
          let onRoad = false;
          for (let si = 0; si < streetLines.length; si++) {
            if (Math.abs(gx - streetLines[si]) < 6.6 || Math.abs(gz - streetLines[si]) < 4.6) { onRoad = true; break; }
          }
          if (onRoad) continue;
          // Skip inside house footprints
          let inHouse = false;
          for (let hi = 0; hi < 4; hi++) {
            for (let hj = 0; hj < 4; hj++) {
              const hx = -60 + hi * 40, hz = -60 + hj * 40;
              if (Math.abs(gx - hx) < 7.2 && Math.abs(gz - hz) < 6.2) { inHouse = true; break; }
            }
            if (inHouse) break;
          }
          if (!inHouse) gPts.push([gx, gz, gi]);
        }
        if (gPts.length > 0) {
          const gInst = new THREE.InstancedMesh(gBladeGeo, gBladeMat, gPts.length);
          gInst.frustumCulled = false;
          gInst.frustumCulled = false;
          const gDummy = new THREE.Object3D();
          gPts.forEach(([gx, gz, gi], idx) => {
            gDummy.position.set(gx, 0.24, gz);
            gDummy.rotation.set((gi % 5 - 2) * 0.08, gi * 1.1, ((gi * 3) % 5 - 2) * 0.08);
            const sc = 0.75 + (gi % 7) * 0.1;
            gDummy.scale.set(sc, sc, sc);
            gDummy.updateMatrix();
            gInst.setMatrixAt(idx, gDummy.matrix);
          });
          gInst.instanceMatrix.needsUpdate = true;
          level9Group.add(gInst);
        }

        // Real 3D Grass Patches (realtime_grass.glb) around hero house lawns
        [[-14, 54], [-26, 66], [14, 14], [26, 26], [-14, -14], [-26, -26], [14, -54], [26, -66], [-52, 54], [52, -54]].forEach(([gx, gz], gi) => {
          spawnRepoProp(level9Group, 'realtime_grass.glb', gx, 0, gz, 0.72, gi * 0.9, { centerXZ: true });
        });

        // Abandoned Cars parked along the Midnight Streets
        [[-3.2, 66, 0.08], [43.2, 22, Math.PI - 0.1], [-43.2, -18, 0.05], [3.2, -62, Math.PI], [-3.2, -24, 0.02]].forEach(([cx, cz, ry]) => {
          spawnRepoProp(level9Group, 'car.glb', cx, 0, cz, 2.45, ry, { centerXZ: true });
        });
      }

      // ============================================================
      // LEVEL 10 — THE BUMPER CROP (220m ENDLESS WHEAT FIELDS)
      // ============================================================
      const l10Radios = [];
      const l10Exit = { x: -178, z: -182, unlocked: true, signMat: null, light: null };
      const l10Spawn = new THREE.Vector3(0, 1.65, 202);
      let l10WheatInst = null;

      function buildLevel10() {
        l10Boxes.length = 0; l10Radios.length = 0;

        // Randomize Exit Hatch across 4 far corners of the 440x440m field so players must explore!
        const l10ExitChoices = [[-178, -182], [178, -182], [-182, 138], [182, 138]];
        const chosenEx10 = l10ExitChoices[Math.floor(Math.random() * l10ExitChoices.length)];
        l10Exit.x = chosenEx10[0]; l10Exit.z = chosenEx10[1];

        // 1. Sunset Sky Dome, Setting Sun & Drifting Sunset Clouds
        const skyCv10 = document.createElement('canvas'); skyCv10.width = 64; skyCv10.height = 512;
        const sk10 = skyCv10.getContext('2d');
        const grad10 = sk10.createLinearGradient(0, 0, 0, 512);
        grad10.addColorStop(0.0, '#1e1b4b');
        grad10.addColorStop(0.28, '#4c1d95');
        grad10.addColorStop(0.48, '#9d174d');
        grad10.addColorStop(0.68, '#ea580c');
        grad10.addColorStop(0.84, '#f59e0b');
        grad10.addColorStop(1.0, '#fde68a');
        sk10.fillStyle = grad10; sk10.fillRect(0, 0, 64, 512);
        const skyTex10 = new THREE.CanvasTexture(skyCv10);
        const skyDome10 = new THREE.Mesh(
          new THREE.SphereGeometry(580, 24, 16),
          new THREE.MeshBasicMaterial({ map: skyTex10, side: THREE.BackSide, fog: false })
        );
        level10Group.add(skyDome10);

        // Glowing Setting Sun low on the horizon + Halo + Warm DirectionalLight
        const sunDisc = new THREE.Mesh(
          new THREE.SphereGeometry(26, 20, 20),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false })
        );
        sunDisc.position.set(-290, 38, -260); level10Group.add(sunDisc);
        const sunHalo = new THREE.Mesh(
          new THREE.SphereGeometry(42, 20, 20),
          new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.34, fog: false })
        );
        sunHalo.position.copy(sunDisc.position); level10Group.add(sunHalo);
        const sunLight10 = new THREE.DirectionalLight(0xff9e5e, 1.35);
        sunLight10.position.set(-180, 65, -160); level10Group.add(sunLight10);

        // Layered Sunset Clouds high across the sky
        const cloudMatA = new THREE.MeshLambertMaterial({ color: 0xfdba74, emissive: 0x9a3412, emissiveIntensity: 0.35, transparent: true, opacity: 0.88 });
        const cloudMatB = new THREE.MeshLambertMaterial({ color: 0xfda4af, emissive: 0x701a75, emissiveIntensity: 0.28, transparent: true, opacity: 0.82 });
        for (let ci = 0; ci < 30; ci++) {
          const cg = new THREE.Group();
          const cx = (((Math.sin(ci * 19.3) * 43758.5) % 1 + 1) % 1 - 0.5) * 680;
          const cz = (((Math.sin(ci * 47.1) * 19341.2) % 1 + 1) % 1 - 0.5) * 680;
          const cy = 64 + (ci % 6) * 6;
          cg.position.set(cx, cy, cz);
          const cMat = ci % 2 === 0 ? cloudMatA : cloudMatB;
          for (let pi = 0; pi < 3; pi++) {
            const puff = new THREE.Mesh(new THREE.SphereGeometry(12 + (pi % 2) * 5, 10, 8), cMat);
            puff.scale.set(1.9, 0.52, 1.25);
            puff.position.set((pi - 1) * 13, (pi % 2) * 2.2, (pi % 2 - 0.5) * 6);
            cg.add(puff);
          }
          level10Group.add(cg);
        }

        // 2. Seamless Textures
        const l10DirtTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#3b3226'; ctx.fillRect(0, 0, w, h);
        }, 2, 56, '__ZHD__:hd_024:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAQAF/8QALhABAAIBAwQABQMDBQAAAAAAAQIRAAMhMRIiQVEEE2FxgTLB8CNSoUJikbHR/8QAFwEBAQEBAAAAAAAAAAAAAAAAAAECA//EABgRAQEBAQEAAAAAAAAAAAAAAAABEQIx/9oADAMBAAIRAxEAPwDyPiJdMQjKPVe/msh1JFVYb+d6+30wlXYGz1i76KW2Xm+KznJjVqnSXYlA3MOC3HydPGZpkv1EiqtE5wv7d0azaJPjIyWRGSy2axPyWhjIl/jKdWoasWMX1fvNklSS08rgZsIkts7Tler0iio7YsnGaO/Hgx3y4aepUpM7p2yClUoQtwJ11Ab1Hd952o7c2+HM6kjCX+kPHjAjlqfLlvv4N/OXfBzhLTl10SXjn7ZDqx6tSYiEqT/a42MWEBZRkm1Xvks2LHSYxRlZf6geT9sB/qVW5yi474vRDTSb1Pl8mRxWEKjMlKX03MQq6EoEYGzs/cw4vDzti9J7bmXZu5zPchGzbm/GVC9dYai9qpVJedK5QS/x7ztpazfFbYZFienjGribQ0+iSyRXkfGOgy6hiFiZmsyANyuXzidGpSFOk93hFuoRuKlG9mZXaFu0arClvEsR+/P3zGi7Nq8cGBONSuu6uXzhS4V2+vOFXXMZbHAuFA0w6bGKe/OKoZymadTl4qrvFOnUZMgfqY6cyXw/JLbZ/OTmpKUOyT0XcmuPtkhVWlHr0gGpcYXSDdDZvitKSm5fUbbY07U4GsoVqLHVZWXxTgEjURWq3/Pn/rM1yLqu1fvnRieWjy4AfEatzjAROf453wx3HaI+s10urVQbL9YzRN0Hc9mEUJZdV4+2A9xzsHDhyWjf/nBn+orgOfeFRz6Qa5aoMPR09XZKl5qXnHdEDuRI1x9cRqTlp61RWPTQA3k0wjVvjTDpjvznaZOU4lh542PxnW9RHrem6fX3w4PSrt1JS1lRXojGIEfv9c2VvTLgOM7StjG1PRhJ1MeduftgI1OqQ23dFesKMO6k55wNajUseKorbDhOUyl8cnnAxlpk/lm7zhhFk9Qm+/u8mdKZqs4pRvzj9HqJWgyHYwHzLmF7YtU7em44ybtaVtuXitQVO7tqqMAP1S3sfo7YnWIzn2tbXTxeH8w04JI2rasnn1SKL43feFP1oMu+uqt2v3zuuHbcgla/j1hE51I/T207Yoh2u50h1VL/ANyCsm/L29X98Ia6R9bX5xWlbEvmvHGMo2oS/fjKhOtFZSSFll0b4vuh1Sr3ha7MlIoBq78ZvSIFW+vpgBpynJqTjIA0tko3veBE7+q69fTHzdJghE5/BkVrJS7F8OFsxB3259YBHu6q2lu/TNRtfZx6yhE4yZLGN/T1m6aQ7lqT/jNsirLq6dtxzpWrGvq24opdMh3PcMVr3/P3yPUiTkkfV7GejrRIlwjdbtb37zz9SJGMutGUXk8lZjmtWGaBFCxJcmNeTxgaahdBZzeFXcL62zbBGtHqm1Ye/dZkOk/VOJJ2/nrB+KlJhOziqvEX/TGq/OBZ1K9wXWDCVam7uGw8YGnuM4rth6R1aklKrdwKTm03rcMXJ34lxz4xrtvzfrFyZCStr+3AmkKHAcVlmkQ1IlxOs2ZXd5LObPUuMdje3zlXwjFZKIS53zPXjU9f/9k=');
        const l10GroundTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#2d2419'; ctx.fillRect(0, 0, w, h);
        }, 72, 72, '__ZHD__:hd_025:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAQAF/8QALhABAAIBAwQABQMDBQAAAAAAAQIRAAMhMRIiQVEEE2FxgTLB8CNSoUJikbHR/8QAFwEBAQEBAAAAAAAAAAAAAAAAAAECA//EABgRAQEBAQEAAAAAAAAAAAAAAAABEQIx/9oADAMBAAIRAxEAPwDyPiJdMQjKPVe/msh1JFVYb+d6+30wlXYGz1i76KW2Xm+KznJjVqnSXYlA3MOC3HydPGZpkv1EiqtE5wv7d0azaJPjIyWRGSy2axPyWhjIl/jKdWoasWMX1fvNklSS08rgZsIkts7Tler0iio7YsnGaO/Hgx3y4aepUpM7p2yClUoQtwJ11Ab1Hd952o7c2+HM6kjCX+kPHjAjlqfLlvv4N/OXfBzhLTl10SXjn7ZDqx6tSYiEqT/a42MWEBZRkm1Xvks2LHSYxRlZf6geT9sB/qVW5yi474vRDTSb1Pl8mRxWEKjMlKX03MQq6EoEYGzs/cw4vDzti9J7bmXZu5zPchGzbm/GVC9dYai9qpVJedK5QS/x7ztpazfFbYZFienjGribQ0+iSyRXkfGOgy6hiFiZmsyANyuXzidGpSFOk93hFuoRuKlG9mZXaFu0arClvEsR+/P3zGi7Nq8cGBONSuu6uXzhS4V2+vOFXXMZbHAuFA0w6bGKe/OKoZymadTl4qrvFOnUZMgfqY6cyXw/JLbZ/OTmpKUOyT0XcmuPtkhVWlHr0gGpcYXSDdDZvitKSm5fUbbY07U4GsoVqLHVZWXxTgEjURWq3/Pn/rM1yLqu1fvnRieWjy4AfEatzjAROf453wx3HaI+s10urVQbL9YzRN0Hc9mEUJZdV4+2A9xzsHDhyWjf/nBn+orgOfeFRz6Qa5aoMPR09XZKl5qXnHdEDuRI1x9cRqTlp61RWPTQA3k0wjVvjTDpjvznaZOU4lh542PxnW9RHrem6fX3w4PSrt1JS1lRXojGIEfv9c2VvTLgOM7StjG1PRhJ1MeduftgI1OqQ23dFesKMO6k55wNajUseKorbDhOUyl8cnnAxlpk/lm7zhhFk9Qm+/u8mdKZqs4pRvzj9HqJWgyHYwHzLmF7YtU7em44ybtaVtuXitQVO7tqqMAP1S3sfo7YnWIzn2tbXTxeH8w04JI2rasnn1SKL43feFP1oMu+uqt2v3zuuHbcgla/j1hE51I/T207Yoh2u50h1VL/ANyCsm/L29X98Ia6R9bX5xWlbEvmvHGMo2oS/fjKhOtFZSSFll0b4vuh1Sr3ha7MlIoBq78ZvSIFW+vpgBpynJqTjIA0tko3veBE7+q69fTHzdJghE5/BkVrJS7F8OFsxB3259YBHu6q2lu/TNRtfZx6yhE4yZLGN/T1m6aQ7lqT/jNsirLq6dtxzpWrGvq24opdMh3PcMVr3/P3yPUiTkkfV7GejrRIlwjdbtb37zz9SJGMutGUXk8lZjmtWGaBFCxJcmNeTxgaahdBZzeFXcL62zbBGtHqm1Ye/dZkOk/VOJJ2/nrB+KlJhOziqvEX/TGq/OBZ1K9wXWDCVam7uGw8YGnuM4rth6R1aklKrdwKTm03rcMXJ34lxz4xrtvzfrFyZCStr+3AmkKHAcVlmkQ1IlxOs2ZXd5LObPUuMdje3zlXwjFZKIS53zPXjU9f/9k=');
        const l10WheatTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#b4832c'; ctx.fillRect(0, 0, w, h);
        }, 2, 2, '__ZHD__:hd_026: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');
        const l10WoodTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#4a3525'; ctx.fillRect(0, 0, w, h);
        }, 4, 1, '__ZHD__:hd_027:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDAAQG/8QALhABAAIBAgMHAwQDAQAAAAAAAQIRACExAxJBIjJRYXGBsVKRoRMzwdEjYnLx/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAED/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A8/L9yMdar+s5+M3w510Kzo736cv9T4znRkcQ88zaLg6vkPpq4nCsnLmAvKwadduU+XNY8Qj9T9sgQ1hM9H8mF7peBKhNCzT5whcJeIYCkdPtkyTzyP8Ady8v3JnSxMmRWTW9yrKE1dtuuULYmvWWntk7/wAZ9XWsaMeQjxJSt7R6FYA1IcMvar88Y043DfATBsHXGj3h8P6wKW8kQ+kyPSXnrlYry+kbyXjeuQVixtlNqJEv7uLqBdKW6emBL03sGvvi8G27NXAEOLzRSJWxIfC86IIEhaUyDEhCUvT21MfhTJCcm/VyjSj2WcesT74CXi680sDMgcnNq0a9cFLruknIMRsFzTtjB3q2vHTEWmL02ytn+N8pfGULa61Vm2Pwq5gvVcVuvbDBOb7uQCcR4cXqAmKvZfF1x0qMT0yE3sLrYZR0xO2u/ZP5xRAk7Br8YTTbqB674u8UrcyBnuyXez5MfsheRm9ib6fJlrXA4+LFZwTrIvOi9ZeU5YOIV7U/jNHVfOb84E+Kc2l6uPsQavvYELvXRwydIm+svjKDLuieGHhgsTrriicsddEwxlyTBNacDSk1GvDJSCcJG92ZQvkG+hg5SIPRv/3Aoauu4D84hY6+GUg9v1D5cJX6pFLJdfDIqMr/AE56eB+TKlonS8RjfD4ibdl/Jj7Rk9MISbzEnY0xIbJ0Jt/fKctxR61gI9qWmvM0eOBMVdPfHRSD0ebT2xdohXad6zQiQ5ZyekjKAxeThI7BjBfHgbFOa6hprmjfOPU/rAMYrw4p4GC6vV31vH5iPDgPUD8ZNkN1sOnnkFeHKMblxHlIx393NZErdLd/LE5TU0RiJ93E4fNb52rgaM2UU7oOp9WudHZea3bIMa4cnxT5MfhzZCMQcoa6jdaJiElL68zmJUctHQcETs+knAArV+GaTUYaKjJr2zWHXGS+Qv6v4wFrQ9MaD2hzJ+D74YGvs4BC+HCzYMjJLf8ArKEtInkZKR2WXvgXh+4h9P8ALgjv5Vg4fevfsny4auOxprkGn3fRPnKRC7yM9bfOPzlkQ7O9YHMRV1ddH8ZSKkX/ALcFhJfI+MPR03k5RKdc8b8Lyse9Fr6vgxGrt3DH05I1prL4MDSdkwwjzUeTiCS4cW9zG4ciPEhHryuB/9k=');

        // Huge Open-air Farm Ground (1200x1200m)
        const gnd = new THREE.Mesh(
          new THREE.PlaneGeometry(1200, 1200),
          new THREE.MeshLambertMaterial({ map: l10GroundTex, color: 0xb4a48c })
        );
        gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; level10Group.add(gnd);

        // Sprawling Muddy Dirt Farm Road Network (±220m)
        const pathMat = new THREE.MeshLambertMaterial({ map: l10DirtTex });
        [
          [0, 0, 6.2, 432], [0, 0, 432, 6.2],
          [-85, 0, 5.0, 400], [85, 0, 5.0, 400], [-165, 0, 4.6, 360], [165, 0, 4.6, 360],
          [0, -85, 400, 5.0], [0, 85, 400, 5.0], [0, -165, 360, 4.6], [0, 165, 360, 4.6]
        ].forEach(([x, z, w, d]) => {
          const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pathMat);
          p.rotation.x = -Math.PI / 2; p.position.set(x, 0.03, z); level10Group.add(p);
        });

        // Outer Wooden Farm Fence Boundary (±220m = 440x440m!) + Inner Field Split Fences
        const fMat = new THREE.MeshLambertMaterial({ map: l10WoodTex });
        [
          [0, -220, 442, 0.9], [0, 220, 442, 0.9], [-220, 0, 0.9, 442], [220, 0, 0.9, 442],
          [-42, 42, 46, 0.6], [42, 42, 46, 0.6], [-42, -42, 46, 0.6], [42, -42, 46, 0.6],
          [-125, 42, 44, 0.6], [125, 42, 44, 0.6], [-125, -42, 44, 0.6], [125, -42, 44, 0.6],
          [-42, -125, 0.6, 44], [42, -125, 0.6, 44], [-42, 125, 0.6, 44], [42, 125, 0.6, 44]
        ].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.85, d), fMat);
          m.position.set(x, 0.92, z); level10Group.add(m);
          l10Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // 2,800 Instanced Golden Wheat Clusters swaying across the 440x440m Sunset Field!
        const wheatGeo = new THREE.ConeGeometry(1.05, 2.15, 5);
        const wheatMat = new THREE.MeshLambertMaterial({ map: l10WheatTex, color: 0xf59e0b });
        l10WheatInst = new THREE.InstancedMesh(wheatGeo, wheatMat, 2800);
        l10WheatInst.frustumCulled = false;
        l10WheatInst.frustumCulled = false;
        const wd = new THREE.Object3D();
        let wCount = 0;
        const roadLines10 = [0, -85, 85, -165, 165];
        for (let gx = -210; gx <= 210 && wCount < 2800; gx += 7.4) {
          for (let gz = -210; gz <= 210 && wCount < 2800; gz += 7.4) {
            let onRoad = false;
            for (let ri = 0; ri < roadLines10.length; ri++) {
              if (Math.abs(gx - roadLines10[ri]) < 5.2 || Math.abs(gz - roadLines10[ri]) < 5.2) { onRoad = true; break; }
            }
            if (onRoad) continue;
            if (Math.hypot(gx - l10Exit.x, gz - l10Exit.z) < 9) continue;
            wd.position.set(gx + (Math.random() - 0.5) * 3.2, 1.02, gz + (Math.random() - 0.5) * 3.2);
            wd.scale.set(0.85 + Math.random() * 0.65, 0.8 + Math.random() * 0.5, 0.85 + Math.random() * 0.65);
            wd.rotation.y = Math.random() * Math.PI;
            wd.updateMatrix();
            l10WheatInst.setMatrixAt(wCount++, wd.matrix);
          }
        }
        l10WheatInst.count = wCount;
        l10WheatInst.instanceMatrix.needsUpdate = true;
        level10Group.add(l10WheatInst);

        // Rolled Straw Hay Bales scattered across the vast fields
        const baleGeo = new THREE.CylinderGeometry(1.1, 1.1, 1.85, 12);
        const baleMat = new THREE.MeshLambertMaterial({ map: l10WheatTex });
        const balePts = [
          [-18, 172, 0.3], [22, 148, -0.5], [-44, 112, 1.1], [44, 108, 0.2],
          [-118, 125, 0.8], [124, 118, -0.4], [-144, 38, 0.6], [142, -44, 1.2],
          [-22, 24, 0.4], [26, -28, -0.7], [-118, -122, 0.9], [118, -122, 0.2],
          [-44, -142, 0.5], [46, -144, 1.0], [-188, -22, 0.3], [188, 22, -0.6]
        ];
        balePts.forEach(([hx, hz, ry]) => {
          const bale = new THREE.Mesh(baleGeo, baleMat);
          bale.rotation.z = Math.PI / 2; bale.rotation.y = ry;
          bale.position.set(hx, 1.1, hz); level10Group.add(bale);
          l10Boxes.push({ x: hx, z: hz, halfX: 1.2, halfZ: 1.2 });
        });

        // Real 3D Wheat Clusters (wheat.glb) lining the main farm tracks
        for (let wz = -180; wz <= 180; wz += 24) {
          spawnRepoProp(level10Group, 'wheat.glb', -5.6, 0, wz, 1.9, wz * 0.3, { centerXZ: true });
          spawnRepoProp(level10Group, 'wheat.glb', 5.6, 0, wz + 8, 1.9, wz * 0.5, { centerXZ: true });
        }

        // 6 Rustic Red Wooden Barns + Tractors + Barn Lamps across the 440m Farm
        [[-108, 108], [108, 108], [-108, 0], [108, 0], [-108, -108], [108, -108]].forEach(([bx, bz], i) => {
          spawnRepoProp(level10Group, 'barn.glb', bx, 0, bz, 9.8, bx < 0 ? Math.PI / 2 : -Math.PI / 2, { centerXZ: true });
          spawnRepoProp(level10Group, 'tractor.glb', bx + (bx < 0 ? 11.0 : -11.0), 0, bz + 4.5, 2.65, i * 1.1, { centerXZ: true });
          l10Boxes.push({ x: bx, z: bz, halfX: 6.2, halfZ: 5.2 });
          spawnGltfProp(level10Group, 'AnisotropyBarnLamp/glTF-Binary/AnisotropyBarnLamp.glb', bx, 4.5, bz + 5.2, 0.9, 0);
        });

        // Barn Basement Exit Hatch (randomly placed at a far corner, unlocked from start)
        const exG = new THREE.Group(); exG.position.set(l10Exit.x, 0, l10Exit.z);
        const hatch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.6, 4.6), new THREE.MeshLambertMaterial({ map: l10WoodTex }));
        hatch.position.y = 0.3; exG.add(hatch);
        const sMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 5.5, 8), sMat);
        beacon.position.y = 2.75; exG.add(beacon);
        const eL = new THREE.PointLight(0x22c55e, 2.0, 22); eL.position.set(0, 3.2, 0); exG.add(eL);
        if (typeof loadGlbIntoGroup === 'function') { loadGlbIntoGroup('door.glb', exG, { x: 0, y: 0.6, z: 0, rotY: 0, targetH: 2.8, flatZ: true }); loadGlbIntoGroup('exit_sign.glb', exG, { x: 0, y: 3.5, z: 0.15, rotY: 0, targetH: 0.44 }); }
        level10Group.add(exG);
        l10Exit.signMat = sMat; l10Exit.light = eL;
      }

      // ============================================================
      // LEVEL 11 — THE ENDLESS CITY (240m SKYSCRAPER METROPOLIS)
      // ============================================================
      const l11Cards = [];
      const l11Exit = { x: 0, z: -142, unlocked: true, signMat: null, light: null };
      const l11Spawn = new THREE.Vector3(0, 1.65, 142);
      const l11MonsterSpawn = new THREE.Vector3(-42, 0, -24);

      function makeSkyscraperTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 512;
        const g = c.getContext('2d');
        g.fillStyle = '#475569'; g.fillRect(0, 0, 256, 512);
        for (let y = 12; y < 500; y += 28) {
          for (let x = 12; x < 244; x += 28) {
            g.fillStyle = Math.random() > 0.72 ? '#bae6fd' : '#1e293b';
            g.fillRect(x, y, 18, 18);
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      }

      function buildLevel11() {
        l11Boxes.length = 0; l11Cards.length = 0;

        const exChoices11 = [[0, -142], [-105, -135], [105, -135]];
        const chEx11 = exChoices11[Math.floor(Math.random() * exChoices11.length)];
        l11Exit.x = chEx11[0]; l11Exit.z = chEx11[1];

        // 1. Seamless Urban Asphalt & Concrete Sidewalk Textures
        const l11AsphaltTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#facc15'; ctx.fillRect(w / 2 - 6, 24, 12, 180); ctx.fillRect(w / 2 - 6, 280, 12, 180); ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.strokeRect(4, 0, w - 8, h);
        }, 2, 48, '__ZHD__:hd_028:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAQACAwX/xAAkEAACAQUAAgICAwAAAAAAAAAAARECITFBUWFxIpEDEqGxwf/EABUBAQEAAAAAAAAAAAAAAAAAAAAB/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A8xYJuxA7kCtjT0z03T0oMv0VUI0jL8gCLRFlkECyQlEs+ibIH5AfoiXsqnAEqZgambVqW8nN5A1oCS6TYBhEmSso0UXWgB9NaYfr8YuKANIoFWZOLkGVZ3CrI/4DzIHSuqKVSsszMsfy2dIbsUa/oKlYtA+sANKy9hnQ5IJv7CUJNWAqn4sZY6CLtgV+BUa4FSA3+R4ZlBW8GlJRLPoaoKkGQGim1kXCWcgIpgSyBJRJlm1cw5lyA6Jr4ySawLWmUFS+M8KSV6WgpA0XSJvwQGrkvslBYbugFXJsaVbJnYGliTOma0DAytdNLHTKNeyjLtVPRJqVAUgaf8A8EgAdeRi2XAK8mnogKplALzAbAXcHixLMk+gf/9k=');
        const l11SidewalkTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; for (let i = 0; i <= w; i += 128) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
        }, 64, 64, '__ZHD__:hd_029:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAQIAAwX/xAAxEAACAQEGAwUJAQEBAAAAAAABAwACBBETIZKxEjNyMTRCUVMUIiMkMkFDYWJScYL/xAAVAQEBAAAAAAAAAAAAAAAAAAAAAf/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APavjIlCQRaO7t6KtpkchXRTtM/kN6KtoI7ur9UU7QOt2UJpuyADtlTQMDlaOQ3oq2MEchXRTtG092b0VbQR3ZXRTtA7TDKTncL4wOZconmr1CIckdrlj/2I4a/To0ibCV6dGkQOb3o9naA5ZJoquArHlJQ9IQoYywRRSPrHlKetYSwhdH0VeEeUyEKKEkqo+inwjygVjpP5l6xNjJv5q9YiUJH4l6REJVdyl6RAMdPrL1iBtCfWXrEoqX6dGkSMFJOal6BA52i0JNnaA5ZPAfGPKFntCBZkguUKsOnLjGWUbRZ0YDCErHunwDyk2ZCTZk/AVfh03ngGeQgdxaEeur/vGI46PWXrEAhNw+CvQJRUu/l0aRAq8Sb87pXbAU3CBzfyW9FW0pPd1D+BtIeSEt8uCrYxSfhL8uEbQOv2mphKEDVSQM5fbC7OBytOVnb0HaTZx8Ff29ynaXaR8u3oq2gjkr6KdoHTt7TNGEAF98qaaBxtA+A2/wDxVtMnkr6Kdo2kfLN/VFWxgjOzKP8AFO0DrEZSc+EX9sfvA18ZP3lCBD+Q0/fgq2kI5K/3RTtLfyG9FW0lHIV0U7CB1uhNMcoEYyfWXrEMdPZjL1iJUsfjo0iSUpPapegQItD0mzNAcsngPjGeUmz2hAsyQXLBC6cjWMspnoRgMOCsHgPgGWULMhPsyL0Lv4KbzwDPKB3D0esrWJsZHrL1iYIRdyV6BEqVfyqMv4EALVX85esRDkjtcvWJipfp0aRNhq9KjSIEWi0I9naA9ZJoqu98eUlLkhChjLvFFORrHlF614LTh0fRV4R5TWdCjZ1EqoPuU58I8oFY6T+VesRxk381esTYCB+FegSgpV2Sl6RAo5yQM5eUAIHK0j5duXgO0LOAEr6KdpdoHy7eiraCOSvpp2gdLr5oiEKDdJvvqulkAyQLhCItHIb0VbGUnuyrv8U7SLQTgM6KtjGzX+zqH8DaB1+01N80YH//2Q==');
        const l11PlazaTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; for (let i = 0; i <= w; i += 64) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
        }, 3, 3, '__ZHD__:hd_030:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAQIAAwX/xAAxEAACAQEGAwUJAQEBAAAAAAABAwACBBETIZKxEjNyMTRCUVMUIiMkMkFDYWJScYL/xAAVAQEBAAAAAAAAAAAAAAAAAAAAAf/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APavjIlCQRaO7t6KtpkchXRTtM/kN6KtoI7ur9UU7QOt2UJpuyADtlTQMDlaOQ3oq2MEchXRTtG092b0VbQR3ZXRTtA7TDKTncL4wOZconmr1CIckdrlj/2I4a/To0ibCV6dGkQOb3o9naA5ZJoquArHlJQ9IQoYywRRSPrHlKetYSwhdH0VeEeUyEKKEkqo+inwjygVjpP5l6xNjJv5q9YiUJH4l6REJVdyl6RAMdPrL1iBtCfWXrEoqX6dGkSMFJOal6BA52i0JNnaA5ZPAfGPKFntCBZkguUKsOnLjGWUbRZ0YDCErHunwDyk2ZCTZk/AVfh03ngGeQgdxaEeur/vGI46PWXrEAhNw+CvQJRUu/l0aRAq8Sb87pXbAU3CBzfyW9FW0pPd1D+BtIeSEt8uCrYxSfhL8uEbQOv2mphKEDVSQM5fbC7OBytOVnb0HaTZx8Ff29ynaXaR8u3oq2gjkr6KdoHTt7TNGEAF98qaaBxtA+A2/wDxVtMnkr6Kdo2kfLN/VFWxgjOzKP8AFO0DrEZSc+EX9sfvA18ZP3lCBD+Q0/fgq2kI5K/3RTtLfyG9FW0lHIV0U7CB1uhNMcoEYyfWXrEMdPZjL1iJUsfjo0iSUpPapegQItD0mzNAcsngPjGeUmz2hAsyQXLBC6cjWMspnoRgMOCsHgPgGWULMhPsyL0Lv4KbzwDPKB3D0esrWJsZHrL1iYIRdyV6BEqVfyqMv4EALVX85esRDkjtcvWJipfp0aRNhq9KjSIEWi0I9naA9ZJoqu98eUlLkhChjLvFFORrHlF614LTh0fRV4R5TWdCjZ1EqoPuU58I8oFY6T+VesRxk381esTYCB+FegSgpV2Sl6RAo5yQM5eUAIHK0j5duXgO0LOAEr6KdpdoHy7eiraCOSvpp2gdLr5oiEKDdJvvqulkAyQLhCItHIb0VbGUnuyrv8U7SLQTgM6KtjGzX+zqH8DaB1+01N80YH//2Q==');

        // City Concrete Ground (800x800m)
        const gnd = new THREE.Mesh(
          new THREE.PlaneGeometry(800, 800),
          new THREE.MeshLambertMaterial({ map: l11SidewalkTex })
        );
        gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; level11Group.add(gnd);

        // Outer City Barricades (±160m = 320x320m Endless City)
        const bMat = new THREE.MeshLambertMaterial({ map: l11PlazaTex, color: 0x94a3b8 });
        [[0, -160, 322, 1.5], [0, 160, 322, 1.5], [-160, 0, 1.5, 322], [160, 0, 1.5, 322]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, d), bMat);
          m.position.set(x, 2.1, z); level11Group.add(m);
          l11Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Wide City Avenues + Dashed Lane Markings + Zebra Crosswalks
        const roadMat = new THREE.MeshLambertMaterial({ map: l11AsphaltTex });
        const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
        const aveLines = [-105, 0, 105];
        aveLines.forEach((c) => {
          const r1 = new THREE.Mesh(new THREE.PlaneGeometry(12.5, 316), roadMat);
          r1.rotation.x = -Math.PI / 2; r1.position.set(c, 0.03, 0); level11Group.add(r1);
          const r2 = new THREE.Mesh(new THREE.PlaneGeometry(316, 12.5), roadMat);
          r2.rotation.x = -Math.PI / 2; r2.position.set(0, 0.025, c); level11Group.add(r2);
          for (let d = -148; d <= 148; d += 12) {
            const d1 = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 5.2), dashMat);
            d1.rotation.x = -Math.PI / 2; d1.position.set(c, 0.04, d); level11Group.add(d1);
            const d2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.32), dashMat);
            d2.rotation.x = -Math.PI / 2; d2.position.set(d, 0.04, c); level11Group.add(d2);
          }
        });

        // Real 3D Skyscraper Metropolis: Warsaw Tower, London Tower, Skyscraper + City Buildings
        const skyTex = makeSkyscraperTex();
        const bldgCols = [0x94a3b8, 0x64748b, 0x78716c, 0x6b7280];
        const slots = [-136, -68, -28, 28, 68, 136];
        const l11TowerSlots = [];
        let bIdx = 0;
        slots.forEach((bx) => {
          slots.forEach((bz) => {
            if (Math.abs(bx) < 35 && Math.abs(bz) < 35) { bIdx++; return; }
            if (Math.hypot(bx - l11Exit.x, bz - l11Exit.z) < 22) { bIdx++; return; }
            if (bIdx % 5 === 4) { bIdx++; return; }
            const h = 38 + ((bIdx * 17) % 52);
            const w = 22, d = 22;
            const mat = new THREE.MeshLambertMaterial({ map: skyTex, color: bldgCols[bIdx % bldgCols.length] });
            const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
            b.position.set(bx, h / 2, bz); level11Group.add(b);
            l11Boxes.push({ x: bx, z: bz, halfX: w / 2 + 0.3, halfZ: d / 2 + 0.3 });
            l11TowerSlots.push({ bx, bz, h, idx: bIdx, fallbackMesh: b });
            bIdx++;
          });
        });

        if (l11TowerSlots.length > 0) {
          const wSlot = l11TowerSlots[0]; wSlot.fallbackMesh.visible = false;
          spawnRepoProp(level11Group, 'warsaw_tower.glb', wSlot.bx, 0, wSlot.bz, 72, 0, { centerXZ: true });
        }
        if (l11TowerSlots.length > 1) {
          const lSlot = l11TowerSlots[1]; lSlot.fallbackMesh.visible = false;
          spawnRepoProp(level11Group, 'london_tower.glb', lSlot.bx, 0, lSlot.bz, 66, Math.PI / 2, { centerXZ: true });
        }
        if (l11TowerSlots.length > 2) {
          const sSlot = l11TowerSlots[2]; sSlot.fallbackMesh.visible = false;
          spawnRepoProp(level11Group, 'skyscraper.glb', sSlot.bx, 0, sSlot.bz, 50, 0, { centerXZ: true });
        }
        if (typeof gltfLoader !== 'undefined') {
          gltfLoader.load(REPO_GLB_BASE + 'city_buildings.glb', (gltf) => {
            const root = gltf.scene;
            stripGltfLights(root);
            const towers = [];
            root.traverse((o) => {
              if (o.isMesh && !/ground/i.test(o.name) && (!o.parent || !/ground/i.test(o.parent.name))) towers.push(o);
            });
            if (towers.length > 0) {
              for (let i = 3; i < l11TowerSlots.length; i++) {
                const slot = l11TowerSlots[i];
                const srcT = towers[(i - 3) % towers.length];
                const cl = srcT.clone();
                cl.updateMatrixWorld(true);
                const tb = new THREE.Box3().setFromObject(cl);
                const tsz = new THREE.Vector3(); tb.getSize(tsz);
                const maxW = Math.max(tsz.x, tsz.z, 0.1);
                cl.scale.set(20.5 / maxW, slot.h / Math.max(0.1, tsz.y), 20.5 / maxW);
                cl.updateMatrixWorld(true);
                const tb2 = new THREE.Box3().setFromObject(cl);
                const tctr = new THREE.Vector3(); tb2.getCenter(tctr);
                cl.position.set(slot.bx - tctr.x, -tb2.min.y, slot.bz - tctr.z);
                slot.fallbackMesh.visible = false;
                level11Group.add(cl);
              }
            }
          }, undefined, () => {});
        }

        // Streetlamps along City Avenues
        [[-8, 52], [8, -52], [-113, 12], [113, -12], [-8, -112], [8, 112], [-97, 88], [97, -88]].forEach(([lx, lz], i) => {
          spawnRepoProp(level11Group, 'streetlamp.glb', lx, 0, lz, 7.8, i * 1.57, { centerXZ: true });
        });

        // 4 Enterable Ground-Floor Office Lobbies along Level 11 plazas
        const l11WallMat = new THREE.MeshLambertMaterial({ map: l11PlazaTex, color: 0x64748b });
        const l11FloorMat = new THREE.MeshLambertMaterial({ map: l11PlazaTex, color: 0x94a3b8 });
        [[-16, 48], [16, 12], [-16, -42], [16, -84]].forEach(([ox, oz]) => {
          const fl = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 8.4), l11FloorMat);
          fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.position.set(ox, 0.04, oz); level11Group.add(fl);
          const rf = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.4, 8.8), l11WallMat);
          rf.position.set(ox, 4.2, oz); level11Group.add(rf);
          [[ox, oz - 4.1, 10.0, 0.4], [ox - 4.8, oz, 0.4, 8.4], [ox + 4.8, oz, 0.4, 8.4],
           [ox - 3.25, oz + 4.1, 3.5, 0.4], [ox + 3.25, oz + 4.1, 3.5, 0.4]].forEach(([wx, wz, ww, wd]) => {
            const wm = new THREE.Mesh(new THREE.BoxGeometry(ww, 4.2, wd), l11WallMat);
            wm.position.set(wx, 2.1, wz); level11Group.add(wm);
            l11Boxes.push({ x: wx, z: wz, halfX: ww / 2 + 0.15, halfZ: wd / 2 + 0.15 });
          });
          const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 1.1), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
          desk.position.set(ox, 0.48, oz - 2.2); level11Group.add(desk);
          spawnRepoProp(level11Group, 'crt_pc.glb', ox, 0.96, oz - 2.2, 0.72, 0, { centerXZ: true });
          spawnGltfProp(level11Group, 'SheenChair/glTF-Binary/SheenChair.glb', ox, 0, oz - 3.1, 0.95, 0);
        });

        // Traffic Light Poles & Vending Machines
        [[-8, 92], [8, -92], [-96, 8], [96, -8]].forEach(([tx, tz], i) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.2, 8), new THREE.MeshLambertMaterial({ color: 0x334155 }));
          pole.position.set(tx, 3.1, tz); level11Group.add(pole);
          const redL = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xef4444 : 0x22c55e }));
          redL.position.set(tx, 5.8, tz); level11Group.add(redL);
          spawnGltfProp(level11Group, 'CommercialRefrigerator/glTF-Binary/CommercialRefrigerator.glb', tx + 2.2, 0, tz, 2.0, i);
        });

        // Abandoned Cars along Endless City avenues (car.glb)
        [[-4, 118, 0], [4, -18, Math.PI], [-108, -62, 0.15], [108, 65, -Math.PI + 0.1], [-4, -85, 0.05]].forEach(([cx, cz, ry]) => {
          spawnRepoProp(level11Group, 'car.glb', cx, 0, cz, 2.45, ry, { centerXZ: true });
        });

        // Grand Central Metro Entrance EXIT (unlocked from start)
        const exG = new THREE.Group(); exG.position.set(l11Exit.x, 0, l11Exit.z);
        const arch = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.8, 1.3), new THREE.MeshLambertMaterial({ map: l11PlazaTex, color: 0x475569 }));
        arch.position.y = 2.4; exG.add(arch);
        const sMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.85, 1.45), sMat);
        sign.position.y = 4.1; exG.add(sign);
        const eL = new THREE.PointLight(0x22c55e, 2.0, 24); eL.position.set(0, 3.5, 2.0); exG.add(eL);
        if (typeof loadGlbIntoGroup === 'function') { loadGlbIntoGroup('double_door.glb', exG, { x: 0, y: 0, z: 0.72, rotY: 0, targetH: 3.2, flatZ: true }); loadGlbIntoGroup('exit_sign.glb', exG, { x: 0, y: 3.35, z: 0.8, rotY: 0, targetH: 0.44 }); }
        level11Group.add(exG);
        l11Exit.signMat = sMat; l11Exit.light = eL;
      }

      // ============================================================
      // THE END — DECEPTIVE PUBLIC LIBRARY & COMPUTER TERMINAL
      // ============================================================
      const lEndDisks = [];
      const lEndTerminal = { x: 0, z: 0 };
      const lEndExit = { x: 0, z: -40, unlocked: true, signMat: null, light: null };
      const lEndSpawn = new THREE.Vector3(0, 1.65, 38);
      const lEndMonsterSpawn = new THREE.Vector3(-22, 0, -18);

      function makeBookshelfTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#3b1f10'; g.fillRect(0, 0, 256, 256);
        const cols = ['#991b1b', '#1e40af', '#166534', '#92400e', '#581c87', '#d97706', '#0f766e'];
        for (let row = 0; row < 5; row++) {
          const y = 8 + row * 50;
          g.fillStyle = '#241208'; g.fillRect(6, y + 38, 244, 8);
          for (let x = 10; x < 242; x += 14) {
            const h = 28 + Math.floor(Math.random() * 10);
            g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
            g.fillRect(x, y + (38 - h), 11, h);
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        return tex;
      }

      function buildLevelEnd() {
        lEndBoxes.length = 0; lEndDisks.length = 0;
        const S = 44, H = 5.6;

        const lEndCarpetTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#4c1d18'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(217,119,6,0.22)'; ctx.lineWidth = 3;
          for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
            ctx.strokeRect(x + 8, y + 8, 48, 48);
            ctx.fillStyle = 'rgba(120,53,15,0.28)'; ctx.fillRect(x + 24, y + 24, 16, 16);
          }
        }, 16, 16, '__ZHD__:hd_031:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAgEAAwb/xAAkEAACAgIBAwUBAQAAAAAAAAAAARExIUFxUWGBAhKRwdHw4f/EABYBAQEBAAAAAAAAAAAAAAAAAAABAv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APAwWDCSMtpBYElNGCjBYHGSAGDe3A4NCA5wSDrE0BgCDC2F2EUSIhIBJZMkVCS7BoUiijsTwBoJA4nQYAO2GDp48BgDmF2dGgsIyGsAQ1AC1ViXIVnX+iXyFVQW6J/SK3kijjx0M4TNsn9wBHC0TA5wnf2B1gqC4CxsDsIiEgLkfp2A04Ll/pE5LIVt/Q0HajZU8VOaAznZI4/S+fJsOYsgjdhdeCvNBZQfVzZGKn3A3lhBsaOaHiQjpJkFPOCqo6BouRJsKyZvsBXnBNM01ojvkCzt/IZ6lphAjYWyuwsII1gBUVDT7C6ZAmzSRXSYoyeIQJKmBWze6OQyaQLPYjeCe4jYFC2aTMI//9k=');
        const lEndWoodTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#5c341b'; ctx.fillRect(0, 0, w, h);
          for (let x = 0; x < w; x += 48) {
            ctx.fillStyle = (x / 48) % 2 === 0 ? 'rgba(0,0,0,0.12)' : 'rgba(255,215,170,0.06)';
            ctx.fillRect(x, 0, 48, h);
            ctx.strokeStyle = '#2e180a'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
          }
          ctx.fillStyle = '#2e180a'; ctx.fillRect(0, h - 36, w, 36);
        }, 8, 1, '__ZHD__:hd_032:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQABAQEBAQEAAAAAAAAAAAAAAgEDAAQG/8QALxAAAgEBBAgFBQEBAAAAAAAAAAECEQMSITETIkFRcYGRoQQyUlNhIzNjkrFiwf/EABcBAQEBAQAAAAAAAAAAAAAAAAIBAAP/xAAYEQEBAQEBAAAAAAAAAAAAAAAAEQFBIf/aAAwDAQACEQMRAD8A+IaVWOMVekH1Dh55HHXbDUEOME28CR2GsM2HdPMGdnFWU8Ni/pVZxvRw3FtX9GfL+lWMo8jcaelGEXG0qsmyeFgnfw2Ci6RnxYfDOl7gRm+ijuBo47jSuQG/kivJ4mEVSgJxSa4I18SZzxpwQ8DWVPMKL1mRbSp67XyZmizQ4vWBEca3gmk39KXL+jT1ocDO0eo+QlmnwLxGuSnvxD4dpXuBU63+ZnYsnF69EZZEbrsBXFFeRFY2+IJ7OQ7XZxBaOrXIWDrG9Rsms5NqOYW418yx+GJaP1LoxhWsdJ7Yq2qb1O5mnZ+uPRnfTz0i6MMKrJzuu9Chop4x4f8ATKtn60+TLGcHNVmkkqZMsStlJK/zBZ6VYxg2nvI5Wal9xUfwyp2XuLoyRa0+vWuiI9PT7dOYa2W20XRkrY1+6ujJGozdpTWhQknW6WWh9a6Mybg351gtzFErKmOJU47ytZlhg5CFU4bW+4qw+erKniVSez+BpA5Q3vuSlJYVx+RWlbuIqayruRqkClcW3h8iTjsk+5NrLBtVSyMxK56n3I3De+rHCUtrLKcqYEpRg3He+4XHHCvUdo26VI86cBDA3iTxYKlTxZWw01ViXmQFmJ7GEnTeqy11lwBJ4FT1jJSWciLzErmdF4mY6lb7ErkRshJaBfmR02RvFU3CwNZVzKqZ3qcjmlXJ9RJf57iF2HuPoXDbaPoVJel9S3V6O5FCVKeevIqePQTjRVuPqdGKr5XXiZgrmJJPO0pyG4VxUX84ljFPKD/YlaDSPvP9WRqPuvoa3fxv9iOP43+xqsYSUfcryI3lwNJJLOHcFFV6r6lR/9k=');
        const lEndBookTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#3b1f10'; ctx.fillRect(0, 0, w, h);
          const cols = ['#7f1d1d', '#1e3a8a', '#14532d', '#78350f', '#581c87', '#92400e'];
          for (let y = 16; y < h - 32; y += 96) {
            ctx.fillStyle = '#261208'; ctx.fillRect(0, y + 74, w, 16);
            for (let x = 8; x < w - 16; x += 22) {
              ctx.fillStyle = cols[((x + y) / 22 | 0) % cols.length];
              ctx.fillRect(x, y + 6, 18, 68);
            }
          }
        }, 2, 1, '__ZHD__:hd_033:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAgMEAQAFBv/EADUQAAEEAQICBggGAwEAAAAAAAEAAgMRIRIxBEETIlFSccEzYXKBkbHR8BQjMkJDoXOC4bL/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAbEQEBAAMBAQEAAAAAAAAAAAAAAREhQTECUf/aAAwDAQACEQMRAD8A+VIojP3aFzAZYscgf7UPTT3+srunnNfmHGyy3nWFw9G2ubjan/lffdKQZ5h+/ZFA9z3u1G+qUTq6L9NdrSf7C1p/NPgoHyzNkIa+gMBZ00/f/pFr0gOpZ73mF0Ys198153TT1WsrRPxAyJCFMLLtZE0BrSBnVv7isk6rXgbBxCjE0/J5QO4ibIL79yvWVMQtjvb8lUw26Yd14/8AKj4dznQOdz1eSASziyH5O+N0WKtDBkNGbBWCOJxssz2DZLHERkY1GrOAubxMIqy7HqRZ6bTNJ6jduzwSi1rJXBooaSVn4mHTVnatvD6IRK2SQlp/aUZnqgtaWMcWgkWmRRxaQ0tBB7d9wp3zsY0NcHCudYRM4uJgBIfXbXh9FONyzIhGwEtIBFjzWhrHvDXN3xY8Ur8TGHW4PG3LkuHERtcxx1V4b5VYMEcYsBvJa6ON7Q0sHWOSBnYJR4qLtd8F34uGxl2PV6h9EWsixG6sdfyVEjGGR1tqz8FNC4GNxBsF3Z6kb+Ji1WdQzeQnThuKOBltbKHiQ1rxpAFjkqNfEH+Jo5VaCSGSSnOYLAqg5EwONjRG0FoLtIJx2koSAJHUAMHksLpmlzuhvAbg9iwF5kdrbpIBRT7sMByNQ81QwNLohpFXtW+Aog6UupsQwbBJq1v4qeNzSYaLTYtCayocc0ciqN+5C9rDEzUwbGsbbpQkncxz+hHVxV5+C1ruIkaAIR2UTR+8omEkLdc8bO1wVumN0esMbRvl4pLIJYntexgJrfUuY+ZrGxiA1WLKAoao0Kp/kqCdUvWAODv7SliJMbnaaOrb3Jmuc9cQC6qr7SgZnpDk7j5rSTpJvkPkoelmu9Ztd003fKdXOsLZDW2MJMnpDn9indNLzeVsT3Pc7Ub6qHVgJ1R+z9VpNuYd8ffyUbpJA8gOIAOFgkl7yFXx5DrP7iuYTrvO/mFB0so2etEsw2eVCXC9py29v+lAXHW3NZtRiabvlA6eXv7KpVMR65/yJ4cQ6QknfzKkgc4xlx31eSEyzV+vdF4aIDdFwurXN4Z7nGi2hse1NH6hfYjiBonwx8Euj53UjuGfW43WRxuje7V3SqpLrBOw+SVJ6T/T6Jw8rHQuNOFU6z4Im8K4sDi4CxdVkI/42/fMpp9ELvY/NRr9TN4dx3cBssMDgRtvXgnMsge7yXP2/wBvMK9YnmSW8NI5pI0jPMpb+FkzscWPWro+eeZ+aAE9I33/ADSetWalTQNLWFp73kjdC9pIrY/FDHs72vJUPvXjtKdTmShFJ1rmJ6uFM980RoyG6vCuBGbI2Uk8bnTNoYIGUTYhHO5t9KPBC0PEjg92rBVLD+W6+bj5pLvSnngoQXRucLbK5p3qsIzw7y4NbO7bmF0Ywdtk5rh0t2NvJSrPKlMTwQOmd8Fr4pQ1rmykkiz/AMTXjrCiKv6LTljQNwD5qptC2aUuDQ82TQT3Q8QLPTA0lcNG4cRG54poN5VLT+SNWHcx68oExB2khxzq3TnQvvqzu9dgJMYwfa8lVeDkb/VFf//Z');

        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(S * 2 + 4, S * 2 + 4),
          new THREE.MeshLambertMaterial({ map: lEndCarpetTex })
        );
        floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; levelEndGroup.add(floor);
        const ceil = new THREE.Mesh(
          new THREE.PlaneGeometry(S * 2 + 4, S * 2 + 4),
          new THREE.MeshLambertMaterial({ map: lEndWoodTex, color: 0x644c3c })
        );
        ceil.rotation.x = Math.PI / 2; ceil.position.y = H; levelEndGroup.add(ceil);

        // Library Mahogany Wood Panel Outer Walls
        const wMat = new THREE.MeshLambertMaterial({ map: lEndWoodTex });
        [[0, -S, S * 2, 1.0], [0, S, S * 2, 1.0], [-S, 0, 1.0, S * 2], [S, 0, 1.0, S * 2]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wMat);
          m.position.set(x, H / 2, z); levelEndGroup.add(m);
          lEndBoxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Rows of Tall Mahogany Bookshelves (24 rows across the 88x88m Library)
        const bkMat = new THREE.MeshLambertMaterial({ map: lEndBookTex });
        [-32, -20, -10, 10, 20, 32].forEach((bx) => {
          [-26, -10, 10, 26].forEach((bz) => {
            const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.45, 4.6, 8.2), bkMat);
            shelf.position.set(bx, 2.3, bz); levelEndGroup.add(shelf);
            lEndBoxes.push({ x: bx, z: bz, halfX: 0.85, halfZ: 4.2 });
          });
        });

        // Warm Library Ceiling Lights
        [[-20, -20], [20, -20], [-20, 20], [20, 20]].forEach(([lx, lz]) => {
          const pl = new THREE.PointLight(0xfde68a, 0.9, 26);
          pl.position.set(lx, 4.8, lz); levelEndGroup.add(pl);
        });

        // Central Desk + Iconic Glowing Retro Computer Terminal + "THE END IS NEAR" Banner
        const desk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.0, 1.7), wMat);
        desk.position.set(0, 0.5, 0); levelEndGroup.add(desk);
        lEndBoxes.push({ x: 0, z: 0, halfX: 1.85, halfZ: 0.9 });
        spawnRepoProp(levelEndGroup, 'crt_pc.glb', 0, 1.0, 0, 0.85, 0, { centerXZ: true });
        const tLight = new THREE.PointLight(0x22c55e, 1.5, 14); tLight.position.set(0, 2.0, 1.0); levelEndGroup.add(tLight);

        const ban = new THREE.Mesh(
          new THREE.PlaneGeometry(6.6, 1.25),
          new THREE.MeshBasicMaterial({ map: makeMetroSign('THE END IS NEAR', 'KOMPYUTER TERMINALI', '#1c1917', '#facc15') })
        );
        ban.position.set(0, 4.3, -1.5); levelEndGroup.add(ban);

        // Real 3D Library Props (.glb)
        spawnGltfProp(levelEndGroup, 'SheenChair/glTF-Binary/SheenChair.glb', 0, 0, 1.6, 1.05, Math.PI);
        spawnGltfProp(levelEndGroup, 'GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', -6.5, 0, 22, 1.0, Math.PI / 2);
        spawnGltfProp(levelEndGroup, 'GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', 6.5, 0, -22, 1.0, -Math.PI / 2);
        [
          [-14, -18, Math.PI / 2], [14, -18, -Math.PI / 2],
          [-14, 18, Math.PI / 2], [14, 18, -Math.PI / 2],
          [-26, 0, 0], [26, 0, Math.PI]
        ].forEach(([sx, sz, sry]) => {
          spawnRepoProp(levelEndGroup, 'bookshelf.glb', sx, 0, sz, 3.6, sry, { centerXZ: true });
        });
        spawnGltfProp(levelEndGroup, 'AntiqueCamera/glTF-Binary/AntiqueCamera.glb', 1.2, 1.0, 0, 0.45, -0.4);
        spawnGltfProp(levelEndGroup, 'Lantern/glTF-Binary/Lantern.glb', -1.2, 1.0, 0, 0.55, 0);

        // Secret Library Back-Door EXIT (z = -40, unlocked from start)
        const exG = new THREE.Group(); exG.position.set(lEndExit.x, 0, lEndExit.z);
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 0.5), new THREE.MeshLambertMaterial({ color: 0x292524 }));
        door.position.y = 1.8; exG.add(door);
        const sMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.6), sMat);
        sign.position.y = 3.2; exG.add(sign);
        const eL = new THREE.PointLight(0x22c55e, 1.8, 16); eL.position.set(0, 2.8, 1.2); exG.add(eL);
        levelEndGroup.add(exG);
        lEndExit.signMat = sMat; lEndExit.light = eL;
        spawnRepoProp(exG, 'door_anim.glb', 0, 0, 0.32, 3.2, 0, { centerXZ: true, flatZ: true });
      }

      // ============================================================
      // LEVEL 6.1 — THE SNACKROOMS (SAFE COZY NEON DINER & HUB)
      // ============================================================
      const l61Counters = [];
      const l61Exit = { x: 0, z: -34.5 };
      const l61Spawn = new THREE.Vector3(0, 1.65, 18);

      function buildLevel61() {
        l61Boxes.length = 0; l61Counters.length = 0;
        const S = 36;

        const l61FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#27272a'; ctx.lineWidth = 3; for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? '#27272a' : '#18181b'; ctx.fillRect(x, y, 64, 64); }
        }, 14, 14, '__ZHD__:hd_034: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');
        const l61WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#2e1065'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#a855f7'; ctx.fillRect(0, Math.floor(h * 0.45), w, 12); ctx.strokeStyle = '#1e1b4b'; ctx.lineWidth = 4; for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 6, 1, '__ZHD__:hd_035:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAAECAwQFBv/EAB4QAAICAwEBAQEAAAAAAAAAAAABAhEDEiExE0Fh/8QAGAEBAQEBAQAAAAAAAAAAAAAAAAECAwT/xAAZEQEBAQEBAQAAAAAAAAAAAAAAARECIQP/2gAMAwEAAhEDEQA/APjq4NRKUbRahw6NYzURao206LUrLHUVemriS16Bm1wVFtAkBNBRVDoCKBLpdCroHVCFo2jideFYYqjthjTiR6OedjgeP+CeM7nj6T8+G5NcO/HnygYtendkx0cs1Vixzl1g0CRTQ4oy3CUSlEqK6bRhaLG5HPqLXp06EONM3iVtilw7MeVJUeXCdI1jl4cnSd5HoPImxbqmcf1D6/03K4/T1tkkjiyPrLnkMJSstrnzMII+isEzLpG0fTeDVHKmaKdIsdZWzkjOTM3MhzNb4zWaZcZGKY0zky23YtzOxWVK0ciWyb6K/QirFZNgFabBsRYrCtNibJsLASY0yQIiv0LFYAOxCsAHYJiBAMBCYFWIQAAxUxoAYh0woBIBiAAD8ABsQxAAAAH/2Q==');

        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(S * 2, S * 2),
          new THREE.MeshLambertMaterial({ map: l61FloorTex })
        );
        floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; level61Group.add(floor);
        const ceil = new THREE.Mesh(new THREE.PlaneGeometry(S * 2, S * 2), new THREE.MeshLambertMaterial({ color: 0x161224 }));
        ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.8; level61Group.add(ceil);

        // Diner Neon Walls
        const wMat = new THREE.MeshLambertMaterial({ map: l61WallTex });
        [[0, -S, S * 2, 1.0], [0, S, S * 2, 1.0], [-S, 0, 1.0, S * 2], [S, 0, 1.0, S * 2]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 4.8, d), wMat);
          m.position.set(x, 2.4, z); level61Group.add(m);
          l61Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Kitchen Pass-Through Divider Walls
        [[-18, -14, 14, 0.7], [18, -14, 14, 0.7]].forEach(([dx, dz, dw, dd]) => {
          const dm = new THREE.Mesh(new THREE.BoxGeometry(dw, 3.6, dd), wMat);
          dm.position.set(dx, 1.8, dz); level61Group.add(dm);
          l61Boxes.push({ x: dx, z: dz, halfX: dw / 2, halfZ: dd / 2 });
        });

        // Glowing Neon Trim Strips & Signs
        const pinkTrim = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
        const cyanTrim = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        [-20, 0, 20].forEach((tz, ti) => {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(S * 1.8, 0.12, 0.18), ti % 2 === 0 ? pinkTrim : cyanTrim);
          strip.position.set(0, 4.68, tz); level61Group.add(strip);
        });

        const n1 = new THREE.Mesh(
          new THREE.PlaneGeometry(9.6, 1.9),
          new THREE.MeshBasicMaterial({ map: makeMetroSign('THE SNACKROOMS • 24/7', 'XAVFSIZ RESTORAN • BODOM SUVI BEPUL', '#3b0764', '#f472b6') })
        );
        n1.position.set(0, 3.6, -S + 0.65); level61Group.add(n1);

        // Warm Pink/Cyan Diner Lighting
        const p1 = new THREE.PointLight(0xf472b6, 1.35, 34); p1.position.set(-14, 4.0, 0); level61Group.add(p1);
        const p2 = new THREE.PointLight(0x22d3ee, 1.35, 34); p2.position.set(14, 4.0, 0); level61Group.add(p2);

        // 3 Interactive Snack & Almond Water Bar Counters
        const barSpecs = [
          { x: -14, z: 8, label: 'BODOM SUVI BARI' },
          { x: 14, z: 8, label: "ISSIQ CHOY & GAZAK" },
          { x: 0, z: -6, label: 'MARKAZIY KAFE BARI' }
        ];
        barSpecs.forEach((bs, i) => {
          const cnt = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.1, 1.5), new THREE.MeshLambertMaterial({ color: i === 2 ? 0xec4899 : 0x06b6d4 }));
          cnt.position.set(bs.x, 0.55, bs.z); level61Group.add(cnt);
          l61Boxes.push({ x: bs.x, z: bs.z, halfX: 2.4, halfZ: 0.85 });
          const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 8), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
          glow.position.set(bs.x, 1.38, bs.z); level61Group.add(glow);
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup('almond_water.glb', level61Group, { x: bs.x + 0.6, y: 1.1, z: bs.z, rotY: 0.4, targetH: 0.48 });
            loadGlbIntoGroup('almond_water.glb', level61Group, { x: bs.x - 0.6, y: 1.1, z: bs.z, rotY: -0.3, targetH: 0.48 });
          }
          l61Counters.push({ x: bs.x, z: bs.z, used: false, label: bs.label });
        });

        // Real 3D Internet Diner Props (.glb)
        spawnGltfProp(level61Group, 'CommercialRefrigerator/glTF-Binary/CommercialRefrigerator.glb', -26, 0, -22, 2.2, Math.PI / 2);
        spawnRepoProp(level61Group, 'vending_machine.glb', -29, 0, 0, 2.25, Math.PI / 2, { centerXZ: true });
        if (typeof loadGlbIntoGroup === 'function') loadGlbIntoGroup('sink_cabinet.glb', level61Group, { x: 28, y: 0, z: -20, rotY: -Math.PI / 2, targetH: 1.05 });
        spawnRepoProp(level61Group, 'vending_machine.glb', 29, 0, 0, 2.25, -Math.PI / 2, { centerXZ: true });
        spawnGltfProp(level61Group, 'CommercialRefrigerator/glTF-Binary/CommercialRefrigerator.glb', 26, 0, -22, 2.2, -Math.PI / 2);
        spawnGltfProp(level61Group, 'GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', -24, 0, 18, 1.05, Math.PI / 2);
        spawnGltfProp(level61Group, 'GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', 24, 0, 18, 1.05, -Math.PI / 2);
        spawnGltfProp(level61Group, 'BoomBox/glTF-Binary/BoomBox.glb', 0, 1.1, -6, 0.55, 0);
        spawnGltfProp(level61Group, 'WaterBottle/glTF-Binary/WaterBottle.glb', -13, 1.1, 8, 0.42, 0);
        spawnGltfProp(level61Group, 'SheenChair/glTF-Binary/SheenChair.glb', -14, 0, 10.2, 1.0, Math.PI);
        spawnGltfProp(level61Group, 'SheenChair/glTF-Binary/SheenChair.glb', 14, 0, 10.2, 1.0, Math.PI);

        // Always-Open Glowing Green VIP Metro Exit Door (z = -28)
        const exG = new THREE.Group(); exG.position.set(l61Exit.x, 0, l61Exit.z);
        spawnRepoProp(exG, 'double_door.glb', 0, 0, 0.28, 3.2, 0, { centerXZ: true, flatZ: true });
        const door = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 0.5), new THREE.MeshLambertMaterial({ color: 0x0f172a }));
        door.position.y = 1.8; exG.add(door);
        const sign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 0.6), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
        sign.position.y = 3.2; exG.add(sign);
        const eL = new THREE.PointLight(0x22c55e, 1.8, 16); eL.position.set(0, 2.8, 1.5); exG.add(eL);
        level61Group.add(exG);
      }

      // ============================================================
      // LEVEL 3 — ELECTRICAL STATION (122m DARK BRICK LABYRINTH)
      // ============================================================
      const l3Breakers = [];
      const l3Arcs = [];
      const l3Lockers = [];
      const l3OpenCells = [];
      const l3Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      const l3Spawn = new THREE.Vector3(0, 1.65, 0);
      const l3MonsterSpawn = new THREE.Vector3(0, 0, 0);

      function makeBrickWallTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#291a16'; g.fillRect(0, 0, 256, 256);
        for (let row = 0; row < 8; row++) {
          const y = row * 32;
          const off = (row % 2) * 32;
          for (let col = -1; col < 5; col++) {
            const shade = 72 + Math.floor(Math.random() * 28);
            g.fillStyle = 'rgb(' + (shade + 22) + ',' + Math.floor(shade * 0.58) + ',' + Math.floor(shade * 0.45) + ')';
            g.fillRect(col * 64 + off + 2, y + 2, 60, 28);
          }
        }
        return new THREE.CanvasTexture(c);
      }

      function buildLevel3() {
        l3Arcs.length = 0; l3Boxes.length = 0; l3Breakers.length = 0; l3Lockers.length = 0; l3OpenCells.length = 0;
        const R = 101, C = 8.0, H = 4.4;
        const g = generateWindingMaze(R, R, 30303, 0.16); const _R3 = g.length;
        const half = (R * C) / 2;
        const cellP = (r, c) => ({ x: c * C - half + C / 2, z: r * C - half + C / 2 });

        const fc3 = document.createElement('canvas'); fc3.width = 512; fc3.height = 512;
        const fg3 = fc3.getContext('2d'); fg3.fillStyle = '#262626'; fg3.fillRect(0, 0, 512, 512);
        const l3FlTex = new THREE.CanvasTexture(fc3);
        l3FlTex.wrapS = l3FlTex.wrapT = THREE.RepeatWrapping;
        l3FlTex.repeat.set(R, R);
        try {
          const im3F = new Image();
          im3F.onload = function() { window.__zulmatDrawHd(fg3, im3F, l3FlTex); };
          im3F.src = window.__zulmatRegImg('hd_036', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDAAQF/8QAKxAAAgIBAgUEAQQDAAAAAAAAAQIAESEDMRITQVGRIjJCYXEEI1JyYoGh/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAH/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDwsg4GDEfAJqF3oVVkyepuuaG5kUVbiANxxvvFGdtowgLp/Ov5SgEkCwZgq3nvGLag+A8yBiLiMSumLGZhqOccH+5m5jD2iUZDY2r8xpIl0AJAxi7ht6wB5gSY3qt/adS5nGOLmkHfinWpkEw5bb/sYAC+t95LSRlEqNzYrMoIjBc31ikXsYyNYzvARCAdQk0AesYkAA3ucVNp+5/zDqUQDsAYGIi6hZUJSNVmNWIEFPNT1b9YVFIAeglCKzFBBuBzHGuT04p0E1tI6g9eO8GoNRjV4Mg6gc1W0mWqyxoXiO43isAwo5EoImHuiKCCADjt2jk8PQmz0gRZ3TUfhIye0HP1K+PiZ/Vqmx1zL8tBgIK/Eg5x+o1O48RhrvWWHiXVRn0jxAQN6EohznYDI8QqWvDDP1G4QT7R4jDTUfESCYRiz2RYbMqFJ61F0xw8f52lRkSjEXJsxXTFjMI1H25dQMXYH0jzAKGxdUfuNIlnQAlRjG8biehQECTH91v7YnSMzkBPNo78U6lOIDZBwMGIxpbqZ3oUBZMTUq0zQ6wCjcYsGP13ig2MbQiAunu3XMqNpFeIM9Lee8ficfAeYDERNQsqEpKVNWIEF/d0/Vv1jKCqKD0EowrMQEG4HO2Ncn/KdLHtiQcHjNd5tQajGgcGQUDFvb5MIUC+t95NEKgSouzYlBEYKLvrF32NGFGBq8Z2gKpAOoSQADuYxIFG9zMmGf7M2oBQ+iIHPz9TOR4hGs/Vh4lwq/xHiD0iyAJBA6zsBkeIU479wz9RiilvaPEYIoOwhSBWLOGIw28pRN0YNMUdT7aUGZUAdu0Qtw2WNC8R22isAwoixAIhA9URRRoHHQdoxIQbEknpAk7suo3DX3AdbU+vED0dUgj5bS/AgGFWvxIr/9k=', im3F);
        } catch (e) {}
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(R * C + 4, R * C + 4), new THREE.MeshLambertMaterial({ map: l3FlTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level3Group.add(fl);
        const clTex3 = l1CeilTex.clone(); clTex3.needsUpdate = true; clTex3.repeat.set(R, R);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(R * C + 4, R * C + 4), new THREE.MeshLambertMaterial({ map: clTex3, color: 0x94a3b8 }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; level3Group.add(cl);

        const wallCoords = [];
        for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
          const p = cellP(r, c);
          if (g[r][c] === '#') {
            wallCoords.push(p);
            l3Boxes.push({ x: p.x, z: p.z, halfX: C / 2, halfZ: C / 2 });
          } else l3OpenCells.push(p);
        }
        const wc3 = document.createElement('canvas'); wc3.width = 512; wc3.height = 512;
        const wg3 = wc3.getContext('2d'); wg3.fillStyle = '#4a3228'; wg3.fillRect(0, 0, 512, 512);
        const l3WaTex = new THREE.CanvasTexture(wc3);
        l3WaTex.wrapS = l3WaTex.wrapT = THREE.RepeatWrapping;
        try {
          const im3W = new Image();
          im3W.onload = function() {
            window.__zulmatDrawHd(wg3, im3W, l3WaTex, () => {
              const gr = wg3.createLinearGradient(0, 0, 0, 512);
              gr.addColorStop(0, 'rgba(12, 10, 8, 0.55)');
              gr.addColorStop(0.2, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(0.82, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(1, 'rgba(10, 8, 6, 0.65)');
              wg3.fillStyle = gr; wg3.fillRect(0, 0, 512, 512);
            });
          };
          im3W.src = window.__zulmatRegImg('hd_037', 'data:image/jpeg;base64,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', im3W);
        } catch (e) {}
        const wInst = new THREE.InstancedMesh(
          new THREE.BoxGeometry(C, H, C),
          new THREE.MeshLambertMaterial({ map: l3WaTex }),
          wallCoords.length
        );
        wInst.frustumCulled = false;
        const dmy = new THREE.Object3D();
        wallCoords.forEach((p, i) => { dmy.position.set(p.x, H / 2, p.z); dmy.updateMatrix(); wInst.setMatrixAt(i, dmy.matrix); });
        level3Group.add(window.__zulmatBakeInstanced ? window.__zulmatBakeInstanced(wInst) : wInst);

        l3Spawn.set(l3OpenCells[0].x, 1.65, l3OpenCells[0].z);
        const exP = pickRandomFarExitCell(l3OpenCells, l3Spawn);
        l3Exit.x = exP.x; l3Exit.z = exP.z;
        const mP = l3OpenCells[Math.floor(l3OpenCells.length * 0.55)];
        l3MonsterSpawn.set(mP.x, 0, mP.z);

        // 8 High-Voltage Breaker Panels
        for (let i = 0; i < 8; i++) {
          const p = l3OpenCells[Math.floor(l3OpenCells.length * (0.08 + i * 0.105))];
          const bg = new THREE.Group(); bg.position.set(p.x, 0, p.z);
          const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.5), new THREE.MeshLambertMaterial({ color: 0x334155 }));
          cab.position.y = 0.9; bg.add(cab);
          const lMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
          const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lMat);
          lamp.position.y = 1.92; bg.add(lamp);
          level3Group.add(bg);
          l3Breakers.push({ x: p.x, z: p.z, active: false, lMat, mesh: bg });
        }

        // 10 Live Sparking Electric Arc Traps
        for (let i = 0; i < 10; i++) {
          const p = l3OpenCells[Math.floor(l3OpenCells.length * (0.12 + i * 0.082))];
          const arc = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.55, 2.2, 8),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
          );
          arc.position.set(p.x, 1.1, p.z); level3Group.add(arc);
          l3Arcs.push({ x: p.x, z: p.z, mesh: arc, phase: i * 1.3 });
        }

        // 6 Metal Hiding Lockers & Real 3D Props
        for (let i = 0; i < 6; i++) {
          const p = l3OpenCells[Math.floor(l3OpenCells.length * (0.1 + i * 0.14))];
          const lk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.3, 0.7), new THREE.MeshLambertMaterial({ color: 0x475569 }));
          lk.position.set(p.x, 1.15, p.z); level3Group.add(lk);
          l3Lockers.push({ x: p.x, z: p.z, mesh: lk });
          if (i < 3) spawnGltfProp(level3Group, 'AnisotropyBarnLamp/glTF-Binary/AnisotropyBarnLamp.glb', p.x + 0.8, 2.8, p.z, 0.75, i);
          if (i < 2) spawnRepoProp(level3Group, 'generator.glb', p.x - 1.1, 0, p.z, 1.35, i * 1.5, { centerXZ: true });
          if (i === 2) spawnRepoProp(level3Group, 'crt_pc.glb', p.x + 1.1, 0, p.z, 0.85, 0, { centerXZ: true });
        }

        // Industrial Elevator EXIT
        const exG = new THREE.Group(); exG.position.set(l3Exit.x, 0, l3Exit.z);
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.4), new THREE.MeshLambertMaterial({ color: 0x64748b }));
        door.position.y = 1.6; exG.add(door);
        const sMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.48, 0.45), sMat);
        sign.position.y = 3.0; exG.add(sign);
        const eL = new THREE.PointLight(0xef4444, 1.6, 12); eL.position.set(0, 2.6, 1.0); exG.add(eL);
        level3Group.add(exG);
        l3Exit.signMat = sMat; l3Exit.light = eL;
        spawnRepoProp(exG, 'metal_door.glb', 0, 0, 0.32, 3.1, 0, { centerXZ: true, flatZ: true });
      }

      // ============================================================
      // LEVEL 4 — ABANDONED OFFICE (130m CLEAN WHITE OFFICE + WINDOW TRAPS)
      // ============================================================
      const l4Badges = [];
      const l4Coolers = [];
      const l4WindowTraps = [];
      const l4OpenCells = [];
      const l4Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      const l4Spawn = new THREE.Vector3(0, 1.65, 0);

      function makeOfficeWallTex() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#e5e7eb'; g.fillRect(0, 0, 256, 256);
        g.fillStyle = '#cbd5e1'; g.fillRect(0, 224, 256, 32);
        g.strokeStyle = 'rgba(148,163,184,0.45)'; g.lineWidth = 3;
        g.strokeRect(4, 4, 248, 218);
        return new THREE.CanvasTexture(c);
      }

      function buildLevel4() {
        l4Badges.length = 0; l4Boxes.length = 0; l4Coolers.length = 0; l4OpenCells.length = 0; l4WindowTraps.length = 0;
        const R = 101, C = 8.0, H = 4.2;
        const g = generateWindingMaze(R, R, 40404, 0.22);
        const half = (R * C) / 2;
        const cellP = (r, c) => ({ x: c * C - half + C / 2, z: r * C - half + C / 2 });

        const fc4 = document.createElement('canvas'); fc4.width = 512; fc4.height = 512;
        const fg4 = fc4.getContext('2d'); fg4.fillStyle = '#9ca3af'; fg4.fillRect(0, 0, 512, 512);
        const l4FlTex = new THREE.CanvasTexture(fc4);
        l4FlTex.wrapS = l4FlTex.wrapT = THREE.RepeatWrapping; l4FlTex.repeat.set(R, R);
        try {
          const im4F = new Image();
          im4F.onload = function() { window.__zulmatDrawHd(fg4, im4F, l4FlTex); };
          im4F.src = window.__zulmatRegImg('hd_038', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAFwAAAwEAAAAAAAAAAAAAAAAAAAECA//EACQQAAIDAAICAwEAAwEAAAAAAAABAhEhMUESUQMiYYEykaFx/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A2TwdWRFNLXbKvPRlQ5Ul7sdp98GM/JtJZvJqlm9ATO2jNL7WbY2kKUVVIIaeD6RnGLUXbbZa40KbdLWF32RPmk9HCOWA57FmMU3OzZ1x7F4YEUkJrklTtotu1YVL2SSKUf5ZF/bB45UnoFZdf9HKO4C+vobn9XJgSo5+CaxlRnFrRN9ATLlOilYsbwEtQDy6KcfQLJewc8t9AZKCz8DjP0FKkhvPzQIpt+PdWEfhj435NT92NJJtrl8ld68AmE5TS8l/CZt3SeI1lCKjXV9EfJbdRiAvjd23yaeVvDFJx/2aLUv/AEBx+0XTKVKOa0RFRTdY3yaKm6sqIj8jd2klfQp66XBb+OKjKuZMHG0RS4jqClmII7DdFWaA21X6Uqcb69GU1fBpFVECZf4mStzTZs6vP6JwzADhaCqlgJXGmHVsBt0toFVX0R8izllQTUaoAlxpkr8k7Nu60lxy6AtUuQaVNhB+S3Abx+ugJ5apZ7KrDOKT4z9LUVFrkAa+6tFP8J2L9obly+AG42lvYNUiVJOK5HdpgTLXg9oSp8FRj4tX/ooG1a7DBVT6rsb9paQFUhXyFP0DTvjAME5uTceso3hbjUuUSqi79/8AS9a5oCHPyXlwTP8Apo1UcRLTatAG+N0C11+aNL68B9vIDNxldo1+N3Gneeya2y95TKJcrSsHrqmXS8c6E12iD//Z', im4F);
        } catch (e) {}
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(R * C + 4, R * C + 4), new THREE.MeshLambertMaterial({ map: l4FlTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level4Group.add(fl);

        const cc4 = document.createElement('canvas'); cc4.width = 512; cc4.height = 512;
        const cg4 = cc4.getContext('2d'); cg4.fillStyle = '#e2e8f0'; cg4.fillRect(0, 0, 512, 512);
        const l4ClTex = new THREE.CanvasTexture(cc4);
        l4ClTex.wrapS = l4ClTex.wrapT = THREE.RepeatWrapping; l4ClTex.repeat.set(R, R);
        try {
          const im4C = new Image();
          im4C.onload = function() { window.__zulmatDrawHd(cg4, im4C, l4ClTex); };
          im4C.src = window.__zulmatRegImg('hd_039', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAQIAAwb/xAAmEAACAQEIAwEBAQEAAAAAAAAAAgEDERITM0FScZEiMTIjclEh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A9kARImVD5bcSanlrxAPP5txJNNvBeIA6DoTaa0CpAIkQB8tuJNTy14gzz+bcSTTbwXiALHQm01oHO+tv0vY30s+17NhJZ8L0aKaWfC9AS9RbjeS22TqRTqLcXyj1/pdSkmG3gvqdASkmGs3F9Rp7ArETevY303L2MU0s+F6NhpsXoAvruXsb6b17NNNbPhegiklnwvQE1Ki3GsZfU6k06i3F8o9f6NSmmG3gvqdBSmlxZuLM2RoA303r2N9Ny9jhpsXo2EmxegLMIAFTLbiSU+F4gp/huJBLcNeIAqBCPRQAFgmAmpltxJKfC8QU+W3EgmWvEAVBpNHoQNJiYkQB/huJCnlp/MGfLbiQpz+a8QBYwSa0CpMFpgB/huJNTy0/mAfLfiQpz+a/zAFiTaa0DnfXcvZWIm9exmmlnwvQYSbF6Ah6iYb+a+p1Jp1FuL5L6jUqpSTDabi+p0MlNMNZuLM2RoA4ib17G+m9exw02L0OGmxegJiou5exxE3r2M002L0GElnwvQEVKqXG8l9TqTTqLcXyj1GpVSkmG3gvqdDJTp4azcW2yNAHETevY303L2OGmxejYabF6AsQsMBNTLbiQp5acQNTLbiQTLX+YA6GCJ/4IGMYAJqZb8SFPLTiBqZbcSZMteIAoQgQP//Z', im4C);
        } catch (e) {}
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(R * C + 4, R * C + 4), new THREE.MeshLambertMaterial({ map: l4ClTex }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; level4Group.add(cl);

        const wallCoords = [];
        for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) {
          const p = cellP(r, c);
          if (g[r][c] === '#') {
            wallCoords.push(p);
            l4Boxes.push({ x: p.x, z: p.z, halfX: C / 2, halfZ: C / 2 });
          } else l4OpenCells.push(p);
        }
        const wc4 = document.createElement('canvas'); wc4.width = 512; wc4.height = 512;
        const wg4 = wc4.getContext('2d'); wg4.fillStyle = '#c5bfb0'; wg4.fillRect(0, 0, 512, 512);
        const l4WaTex = new THREE.CanvasTexture(wc4);
        l4WaTex.wrapS = l4WaTex.wrapT = THREE.RepeatWrapping;
        try {
          const im4W = new Image();
          im4W.onload = function() {
            window.__zulmatDrawHd(wg4, im4W, l4WaTex, () => {
              const gr = wg4.createLinearGradient(0, 0, 0, 512);
              gr.addColorStop(0, 'rgba(30, 28, 24, 0.36)');
              gr.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(0.84, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(1, 'rgba(20, 18, 15, 0.45)');
              wg4.fillStyle = gr; wg4.fillRect(0, 0, 512, 512);
            });
          };
          im4W.src = window.__zulmatRegImg('hd_040', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAEGBf/EAB0QAQABBQEBAQAAAAAAAAAAAAABAgQVU5IxEUH/xAAXAQEBAQEAAAAAAAAAAAAAAAAAAQID/8QAFREBAQAAAAAAAAAAAAAAAAAAABH/2gAMAwEAAhEDEQA/AOmA5tCR6oAAAACKCgAgCKoAIAAAAAAAAIAoAAKCAAAAAACAKCgAAgAAAAAAigoAIAAAACfVRQFABmMvfbaeIMvfbaeIFjTp+szl77bTxBl73ZTxARpxmMvfbKeIMvfbKeICNOMxl77ZTxBl77ZTxARpp9GZy99sp4gy99sp4gI04zGXvtlPEGXvtlPEBH//2Q==', im4W);
        } catch (e) {}
        const wInst = new THREE.InstancedMesh(
          new THREE.BoxGeometry(C, H, C),
          new THREE.MeshLambertMaterial({ map: l4WaTex }),
          wallCoords.length
        );
        wInst.frustumCulled = false;
        if (typeof loadGlbIntoGroup === 'function') {
          loadGlbIntoGroup('level_4_office.glb', level4Group, { x: l4OpenCells[0] ? l4OpenCells[0].x - 16 : -20, y: 0, z: l4OpenCells[0] ? l4OpenCells[0].z : 0, rotY: 0, targetH: 4.2 });
        }
        const dmy = new THREE.Object3D();
        wallCoords.forEach((p, i) => { dmy.position.set(p.x, H / 2, p.z); dmy.updateMatrix(); wInst.setMatrixAt(i, dmy.matrix); });
        level4Group.add(window.__zulmatBakeInstanced ? window.__zulmatBakeInstanced(wInst) : wInst);

        l4Spawn.set(l4OpenCells[0].x, 1.65, l4OpenCells[0].z);
        const exP = pickRandomFarExitCell(l4OpenCells, l4Spawn);
        l4Exit.x = exP.x; l4Exit.z = exP.z;

        // 6 Office Security Badges
        for (let i = 0; i < 6; i++) {
          const p = l4OpenCells[Math.floor(l4OpenCells.length * (0.1 + i * 0.14))];
          const bg = new THREE.Group(); bg.position.set(p.x, 1.15, p.z);
          const card = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 0.05), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
          bg.add(card, ring); level4Group.add(bg);
          l4Badges.push({ x: p.x, z: p.z, taken: false, mesh: bg });
          spawnRepoProp(bg, 'keycard.glb', 0, 0.9, 0, 0.45, 0.3, { centerXZ: true, centerY: true, useMaxDim: true, hideOldChildren: true });
        }

        // 4 Almond Water Coolers (full battery + stamina refill!) & Real 3D Office Props
        for (let i = 0; i < 4; i++) {
          const p = l4OpenCells[Math.floor(l4OpenCells.length * (0.16 + i * 0.21))];
          const cg = new THREE.Group(); cg.position.set(p.x, 0, p.z);
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.0, 0.65), new THREE.MeshLambertMaterial({ color: 0xf8fafc }));
          base.position.y = 0.5; cg.add(base);
          const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.65, 10), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
          jug.position.y = 1.32; cg.add(jug);
          level4Group.add(cg);
          l4Coolers.push({ x: p.x, z: p.z, mesh: cg });
          spawnGltfProp(level4Group, 'SheenChair/glTF-Binary/SheenChair.glb', p.x + 1.1, 0, p.z, 0.95, i * 1.2);
          if (typeof loadGlbIntoGroup === 'function') loadGlbIntoGroup('almond_water.glb', level4Group, { x: p.x - 0.75, y: 0, z: p.z, rotY: 0.5, targetH: 0.45 });
          spawnRepoProp(level4Group, 'crt_pc.glb', p.x + 1.1, 0.82, p.z, 0.62, i * 1.2, { centerXZ: true });
        }

        // 6 Glowing Eerie "Window Entity" Traps (stay away from bright non-blacked-out windows!)
        for (let i = 0; i < 6; i++) {
          const p = l4OpenCells[Math.floor(l4OpenCells.length * (0.14 + i * 0.145))];
          const wg = new THREE.Group(); wg.position.set(p.x, 0, p.z);
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.4, 0.18), new THREE.MeshBasicMaterial({ color: 0xffffff }));
          frame.position.y = 1.7; wg.add(frame);
          const sil = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), new THREE.MeshBasicMaterial({ color: 0x09090b }));
          sil.position.set(0, 1.8, 0.08); wg.add(sil);
          level4Group.add(wg);
          l4WindowTraps.push({ x: p.x, z: p.z, mesh: wg });
        }

        // Office Stairwell / Elevator EXIT
        const exG = new THREE.Group(); exG.position.set(l4Exit.x, 0, l4Exit.z);
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.4), new THREE.MeshLambertMaterial({ color: 0x334155 }));
        door.position.y = 1.6; exG.add(door);
        const sMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 0.45), sMat);
        sign.position.y = 3.0; exG.add(sign);
        const eL = new THREE.PointLight(0xef4444, 1.5, 12); eL.position.set(0, 2.6, 1.0); exG.add(eL);
        level4Group.add(exG);
        l4Exit.signMat = sMat; l4Exit.light = eL;
        spawnRepoProp(exG, 'door_anim.glb', 0, 0, 0.32, 3.1, 0, { centerXZ: true, flatZ: true });
      }

      // ============================================================
      // LEVEL 5 — TERROR HOTEL (1930s GRAND HOTEL WITH 10 REAL ENTERABLE
      // NUMBERED GUEST ROOMS 101-110, HINGED DOORS & VINTAGE INTERIORS!)
      // ============================================================
      const l5Keys = [];
      const l5Lockers = [];
      const l5RoomDoors = [];
      const l5OpenCells = [];
      const l5Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      const l5Spawn = new THREE.Vector3(0, 1.65, 42);
      const l5MonsterSpawn = new THREE.Vector3(0, 0, -24);

      function makeHotelWallTex() {
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const g = c.getContext('2d');
        g.fillStyle = '#4c1118'; g.fillRect(0, 0, 512, 512);
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        try {
          const im = new Image();
          im.onload = function() {
            window.__zulmatDrawHd(g, im, t, () => {
              const gr = g.createLinearGradient(0, 0, 0, 512);
              gr.addColorStop(0, 'rgba(18, 6, 8, 0.48)');
              gr.addColorStop(0.18, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(0.84, 'rgba(0, 0, 0, 0)');
              gr.addColorStop(1, 'rgba(18, 6, 8, 0.56)');
              g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
              g.fillStyle = '#381508'; g.fillRect(0, 488, 512, 24);
            });
          };
          im.src = window.__zulmatRegImg('hd_041', 'data:image/jpeg;base64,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', im);
        } catch (e) {}
        return t;
      }

      function makeHotelCarpetTex() {
        const c = document.createElement('canvas'); c.width = 512; c.height = 512;
        const g = c.getContext('2d');
        g.fillStyle = '#450a0a'; g.fillRect(0, 0, 512, 512);
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 28);
        try {
          const im = new Image();
          im.onload = function() { window.__zulmatDrawHd(g, im, t); };
          im.src = window.__zulmatRegImg('hd_042', 'data:image/jpeg;base64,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', im);
        } catch (e) {}
        return t;
      }

      function makeRoomPlaqueTex(num) {
        const c = document.createElement('canvas'); c.width = 128; c.height = 64;
        const g = c.getContext('2d');
        g.fillStyle = '#78350f'; g.fillRect(0, 0, 128, 64);
        g.strokeStyle = '#facc15'; g.lineWidth = 4; g.strokeRect(4, 4, 120, 56);
        g.fillStyle = '#fef08a'; g.font = 'bold 34px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(num), 64, 34);
        return new THREE.CanvasTexture(c);
      }

      const l5ExitRooms = [];
      l5Spawn.set(0, 1.65, 42); l5MonsterSpawn.set(0, 4.2, -16);
      l5Exit.yBase = 16.8; l5Exit.floor = 4; l5Exit.group = null;
      const L5_FLOORS = 5, L5_FH = 4.2;
      window.__zulmatL5FloorY = function(x, z, curY) {
        const curFloor = Math.max(0, Math.min(L5_FLOORS - 1, Math.round((curY - 1.65) / L5_FH)));
        // Walkable Grand Staircase Ramp at Z: 48..60, X: -3.8..+3.8
        if (Math.abs(x) < 3.8 && z >= 48 && z <= 60) {
          const t = (z - 48) / 12.0;
          // Determine if climbing from curFloor or descending from curFloor+1
          const baseF = (curY - 1.65 > curFloor * L5_FH + 2.1 && curFloor > 0) ? curFloor : curFloor;
          if (curFloor < L5_FLOORS - 1 && Math.abs((curY - 1.65) - (curFloor * L5_FH + t * L5_FH)) < 2.2) {
            return curFloor * L5_FH + t * L5_FH;
          }
          if (curFloor > 0 && Math.abs((curY - 1.65) - ((curFloor - 1) * L5_FH + t * L5_FH)) < 2.2) {
            return (curFloor - 1) * L5_FH + t * L5_FH;
          }
        }
        if (Math.abs(x) < 3.8 && z > 60 && z <= 66) {
          const upper = Math.min(L5_FLOORS - 1, Math.max(1, Math.round((curY - 1.65) / L5_FH)));
          return upper * L5_FH;
        }
        return curFloor * L5_FH;
      };
      window.__zulmatL5PickRandomExit = function() {
        if (!l5ExitRooms.length) return;
        const pick = l5ExitRooms[Math.floor(Math.random() * l5ExitRooms.length)];
        l5Exit.x = pick.x; l5Exit.z = pick.z; l5Exit.floor = pick.floor; l5Exit.yBase = pick.floor * L5_FH;
        if (l5Exit.group) l5Exit.group.position.set(pick.x, l5Exit.yBase, pick.z);
      };

      function buildLevel5() {
        l5Boxes.length = 0; l5Keys.length = 0; l5Lockers.length = 0; l5OpenCells.length = 0; l5RoomDoors.length = 0; l5ExitRooms.length = 0;
        const FH = L5_FH, WH = 3.9;
        const wallTex = makeHotelWallTex();
        const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
        const carpetMat = new THREE.MeshLambertMaterial({ map: makeHotelCarpetTex() });
        const ceilMat = new THREE.MeshLambertMaterial({ color: 0x26120c });
        const _hwCv = document.createElement('canvas');
        _hwCv.width = 512; _hwCv.height = 512;
        const _hwCtx = _hwCv.getContext('2d');
        _hwCtx.fillStyle = '#4a210d';
        _hwCtx.fillRect(0, 0, 512, 512);
        for (let py = 0; py < 512; py += 64) {
          _hwCtx.fillStyle = (py % 128 === 0) ? '#542610' : '#441d0b';
          _hwCtx.fillRect(0, py, 512, 62);
          _hwCtx.fillStyle = 'rgba(20,8,2,0.55)';
          _hwCtx.fillRect(0, py + 62, 512, 2);
          for (let g = 0; g < 18; g++) {
            _hwCtx.strokeStyle = g % 3 === 0 ? 'rgba(138,74,36,0.22)' : 'rgba(28,10,3,0.24)';
            _hwCtx.lineWidth = 1.5 + (g % 2);
            _hwCtx.beginPath();
            const y0 = py + 4 + ((g * 17) % 54);
            _hwCtx.moveTo(0, y0);
            _hwCtx.lineTo(170, y0 + Math.sin(g) * 5); _hwCtx.lineTo(340, y0 - Math.cos(g) * 5); _hwCtx.lineTo(512, y0);
            _hwCtx.stroke();
          }
        }
        const _hwTex = new THREE.CanvasTexture(_hwCv);
        _hwTex.wrapS = _hwTex.wrapT = THREE.RepeatWrapping;
        _hwTex.repeat.set(2, 1);
        const stairWoodMat = new THREE.MeshStandardMaterial({ map: _hwTex, roughness: 0.48, metalness: 0.08 });
        const woodMat = new THREE.MeshLambertMaterial({ map: _hwTex, color: 0xd6b090 });
        const doorWoodMat = new THREE.MeshLambertMaterial({ map: _hwTex, color: 0xe6c3a5 });
        const brassMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const lampGlow = new THREE.MeshBasicMaterial({ color: 0xfef08a });

        const roomZs = [40, 30.4, 20.8, 11.2, 1.6, -8.0, -17.6, -27.2, -36.8, -46.4]; // 10 rows x 2 sides = 20 rooms/floor -> 100 rooms total!
        const wallInstances = [];
        const sconceInstances = [];
        const bedPositions = [];

        for (let f = 0; f < L5_FLOORS; f++) {
          const yB = f * FH;
          // Floor slab (West, East, North + Stairwell landing) leaving Z:48..60 X:-4..4 open for stairs!
          const flMain = new THREE.Mesh(new THREE.PlaneGeometry(44, 108), carpetMat);
          flMain.rotation.x = -Math.PI / 2; flMain.position.set(0, yB + 0.01, -1);
          level5Group.add(flMain);
          if (f > 0) {
            const flLand = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), carpetMat);
            flLand.rotation.x = -Math.PI / 2; flLand.position.set(0, yB + 0.01, 63);
            level5Group.add(flLand);
          }
          const cl = new THREE.Mesh(new THREE.PlaneGeometry(44, 102), ceilMat);
          cl.rotation.x = Math.PI / 2; cl.position.set(0, yB + WH, -3);
          level5Group.add(cl);
          if (f === L5_FLOORS - 1) {
            const clStairTop = new THREE.Mesh(new THREE.PlaneGeometry(10, 20), ceilMat);
            clStairTop.rotation.x = Math.PI / 2; clStairTop.position.set(0, yB + WH, 57);
            level5Group.add(clStairTop);
          }

          // Register walkable floor & rear landing in walkPlatforms
          walkPlatforms.push({ zone: 'level5', minX: -20.5, maxX: 20.5, minZ: -52.5, maxZ: 48.4, topY: yB });
          if (f > 0) {
            walkPlatforms.push({ zone: 'level5', minX: -4.4, maxX: 4.4, minZ: 59.4, maxZ: 66.8, topY: yB });
          }

          const addW = (x, z, w, d) => {
            l5Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2, floor: f });
            if (w >= d && w > 4.2) {
              const n = Math.ceil(w / 3.8);
              const sw = w / n;
              for (let k = 0; k < n; k++) {
                wallInstances.push({ x: x - w / 2 + (k + 0.5) * sw, y: yB + WH / 2, z, w: sw, h: WH, d });
              }
            } else if (d > w && d > 4.2) {
              const n = Math.ceil(d / 3.8);
              const sd = d / n;
              for (let k = 0; k < n; k++) {
                wallInstances.push({ x, y: yB + WH / 2, z: z - d / 2 + (k + 0.5) * sd, w, h: WH, d: sd });
              }
            } else {
              wallInstances.push({ x, y: yB + WH / 2, z, w, h: WH, d });
            }
          };

          // Outer Hotel Perimeter per floor (X:-20..20, Z:-52..66)
          addW(0, -52, 40, 0.8);
          addW(-20, 4, 0.8, 114);
          addW(20, 4, 0.8, 114);
          addW(-12, 50, 16, 0.8);
          addW(12, 50, 16, 0.8);
          addW(0, 66.5, 10, 0.8);

          // Grand Hotel Solid Mahogany + Carpeted Staircase connecting floor f -> f+1 (Z: 48..60)
          if (f < L5_FLOORS - 1) {
            const stairStepH = FH / 12;
            for (let st = 0; st < 12; st++) {
              const topY = yB + (st + 1) * stairStepH;
              const blockH = (st + 1) * stairStepH;
              const sz = 48.5 + st;
              // Solid mahogany wood step block from floor yB up to step top
              const riser = new THREE.Mesh(new THREE.BoxGeometry(7.2, blockH, 1.02), stairWoodMat);
              riser.position.set(0, yB + blockH * 0.5, sz);
              level5Group.add(riser);
              // Polished wood tread cap + centered crimson-gold carpet runner so wood grain & runner both shine
              const woodCap = new THREE.Mesh(new THREE.BoxGeometry(7.32, 0.06, 1.08), stairWoodMat);
              woodCap.position.set(0, topY - 0.01, sz);
              level5Group.add(woodCap);
              const tread = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.03, 1.06), carpetMat);
              tread.position.set(0, topY + 0.025, sz);
              level5Group.add(tread);
              // Brass stair nosing strip on step edge
              const nosing = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.035, 0.07), brassMat);
              nosing.position.set(0, topY + 0.03, sz - 0.49);
              level5Group.add(nosing);
              // Walkable step collider in walkPlatforms
              walkPlatforms.push({ zone: 'level5', minX: -3.7, maxX: 3.7, minZ: sz - 0.55, maxZ: sz + 0.55, topY: topY });
            }
            // Ornate Mahogany & Brass Handrails along both sides of the Grand Staircase
            [-3.55, 3.55].forEach((hx) => {
              const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 13.8), stairWoodMat);
              rail.position.set(hx, yB + FH * 0.5 + 0.95, 54.0);
              rail.rotation.x = -Math.atan2(FH, 12.0);
              level5Group.add(rail);
              for (let pi = 0; pi <= 4; pi++) {
                const pz = 48.2 + pi * 2.9;
                const py = yB + (pi / 4) * FH;
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), brassMat);
                post.position.set(hx, py + 0.52, pz);
                level5Group.add(post);
              }
            });
            const stairGlow = new THREE.PointLight(0xfde68a, 1.15, 16);
            stairGlow.position.set(0, yB + FH * 0.72 + 2.2, 54.5);
            level5Group.add(stairGlow);
            // Staircase side walls
            addW(-4.2, 57, 0.6, 18);
            addW(4.2, 57, 0.6, 18);
          }

          // 20 Enterable Numbered Hotel Guest Rooms on this floor (10 West, 10 East)
          roomZs.forEach((rz, rIdx) => {
            [-1, 1].forEach((side) => {
              const num = (f + 1) * 100 + rIdx * 2 + (side > 0 ? 2 : 1);
              const rw = 14.0, rd = 9.4;
              const rx = side * (5.2 + rw / 2);
              const hallWallX = side * 5.2;

              // Room Back, North, South walls
              addW(rx, rz - rd / 2, rw, 0.42);
              addW(rx, rz + rd / 2, rw, 0.42);
              const segLen = (rd - 2.2) / 2;
              addW(hallWallX, rz - (rd / 2 - segLen / 2), 0.42, segLen);
              addW(hallWallX, rz + (rd / 2 - segLen / 2), 0.42, segLen);
              wallInstances.push({ x: hallWallX, y: yB + WH - 0.5, z: rz, w: 0.42, h: 1.0, d: 2.3 });

              // Hinged Wooden Room Door + Brass Number Plaque
              const hinge = new THREE.Group();
              hinge.position.set(hallWallX, yB, rz - 1.05);
              const dPanel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 2.08), doorWoodMat);
              dPanel.position.set(0, 1.45, 1.04); hinge.add(dPanel);
              const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), brassMat);
              knob.position.set(-side * 0.11, 1.35, 1.82); hinge.add(knob);
              if (rIdx % 2 === 0 || f === 0) {
                const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.26), new THREE.MeshBasicMaterial({ map: makeRoomPlaqueTex(num), side: THREE.DoubleSide }));
                plaque.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
                plaque.position.set(-side * 0.09, 2.1, 1.04); hinge.add(plaque);
              }
              level5Group.add(hinge);
              l5RoomDoors.push({ num, x: hallWallX, z: rz, yBase: yB, floor: f, hinge, open: false, side });

              // Bed & Wardrobe inside room
              const bedX = rx + side * 3.2;
              bedPositions.push({ x: bedX, y: yB, z: rz, rotY: side > 0 ? -Math.PI / 2 : Math.PI / 2 });
              l5OpenCells.push({ x: 0, z: rz, yBase: yB, floor: f }, { x: rx, z: rz, yBase: yB, floor: f });

              // Register upper-floor rooms (Floors 2..5) as random Exit candidates (NEVER near Floor 1 spawn!)
              if (f >= 1) {
                l5ExitRooms.push({ x: rx - side * 1.5, z: rz, floor: f, num });
              }

              // Wardrobe locker in every 4th room
              if ((rIdx + f) % 3 === 0) {
                const wx = rx + side * 5.2, wz = rz - 3.2;
                const wg = new THREE.Group();
                wg.position.set(wx, yB, wz);
                const ward = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 1.2), woodMat);
                ward.position.y = 1.1; wg.add(ward);
                if (typeof loadGlbIntoGroup === 'function') {
                  loadGlbIntoGroup('locker.glb', wg, { x: 0, y: 0, z: 0, rotY: side > 0 ? -Math.PI / 2 : Math.PI / 2, targetH: 2.2 });
                  ward.visible = false;
                }
                level5Group.add(wg);
                l5Lockers.push({ x: wx, z: wz, yBase: yB, floor: f, mesh: wg });
              }
            });
            sconceInstances.push({ x: 0, y: yB + 3.4, z: rz });
          });
        }

        // Batch all 5-story walls into 1 InstancedMesh for smooth 60 FPS!
        if (wallInstances.length > 0) {
          const unitBox = new THREE.BoxGeometry(1, 1, 1);
          const wInst = new THREE.InstancedMesh(unitBox, wallMat, wallInstances.length);
          wInst.frustumCulled = false;
          wInst.frustumCulled = false;
          const dm = new THREE.Object3D();
          wallInstances.forEach((w, i) => {
            dm.position.set(w.x, w.y, w.z); dm.scale.set(w.w, w.h, w.d); dm.updateMatrix();
            wInst.setMatrixAt(i, dm.matrix);
          });
          wInst.instanceMatrix.needsUpdate = true;
          level5Group.add(window.__zulmatBakeInstanced ? window.__zulmatBakeInstanced(wInst) : wInst);
        }
        if (sconceInstances.length > 0) {
          const sInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 8), lampGlow, sconceInstances.length);
          sInst.frustumCulled = false;
          sInst.frustumCulled = false;
          const dm = new THREE.Object3D();
          sconceInstances.forEach((s, i) => { dm.position.set(s.x, s.y, s.z); dm.scale.setScalar(1); dm.updateMatrix(); sInst.setMatrixAt(i, dm.matrix); });
          sInst.instanceMatrix.needsUpdate = true;
          level5Group.add(sInst);
        }
        // Load hotel_bed.glb ONCE and clone into rooms (fast!)
        if (typeof gltfLoader !== 'undefined') {
          gltfLoader.load(REPO_GLB_BASE + 'hotel_bed.glb', (gltf) => {
            const proto = gltf.scene;
            if (window.__zulmatNormalizeRigged) window.__zulmatNormalizeRigged(proto, 2.55);
            bedPositions.forEach((bp, bi) => {
              if (bi % 2 !== 0) return;
              const cl = proto.clone(true);
              cl.position.set(bp.x, bp.y, bp.z);
              cl.rotation.y = bp.rotY;
              level5Group.add(cl);
            });
          }, undefined, () => {});
        }

        // Random Upper-Floor Room EXIT Door (unlocked & glowing green!)
        const exG = new THREE.Group();
        const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.2, 0.35), new THREE.MeshLambertMaterial({ color: 0xb45309 }));
        door.position.y = 1.6; exG.add(door);
        const sMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.4), sMat);
        sign.position.y = 3.1; exG.add(sign);
        const eL = new THREE.PointLight(0x22c55e, 1.8, 14); eL.position.set(0, 2.6, 1.2); exG.add(eL);
        level5Group.add(exG);
        l5Exit.group = exG; l5Exit.signMat = sMat; l5Exit.light = eL;
        if (typeof loadGlbIntoGroup === 'function') {
          loadGlbIntoGroup('double_door.glb', exG, { x: 0, y: 0, z: 0.15, rotY: 0, targetH: 2.9, flatZ: true });
        }
        window.__zulmatL5PickRandomExit();
      }

      // ============================================================
      // TRUE BACKROOMS PSYCHOLOGICAL HORROR ENGINE:
      // 1) PERIPHERAL SHADOW WATCHER (vanishes when looked at!)
      // 2) NO-CLIP GLITCH ANOMALY WALLS (unexpected level-slip!)
      // 3) CRYPTIC HANDWRITTEN SURVIVOR WALL SCRAWLS
      // 4) SANITY / HALLUCINATION / FLUORESCENT BLINK SHIFTS
      // ============================================================
      const phantomWatcher = new THREE.Group();
      const pwMat = new THREE.MeshBasicMaterial({ color: 0x040406, transparent: true, opacity: 0.85 });
      if (typeof loadGlbIntoGroup === 'function') {
        loadGlbIntoGroup('skinstealer.glb', phantomWatcher, { x: 0, y: 0, z: 0, rotY: 0, targetH: 2.35 });
      }
      phantomWatcher.visible = false;
      scene.add(phantomWatcher);

      function makeWallScrawlTex(linesArr) {
        const c = document.createElement('canvas'); c.width = 512; c.height = 256;
        const g = c.getContext('2d');
        g.clearRect(0, 0, 512, 256);
        g.fillStyle = 'rgba(18, 14, 12, 0.84)';
        g.font = 'italic bold 36px Georgia, serif';
        g.textAlign = 'center';
        linesArr.forEach((txt, idx) => {
          g.save();
          g.translate(256, 76 + idx * 54);
          g.rotate((idx % 2 === 0 ? -1 : 1) * 0.045);
          g.fillText(txt, 0, 0);
          g.restore();
        });
        return new THREE.CanvasTexture(c);
      }

      // (Old mid-air scrawls removed — replaced by wall-flush placeLevel0Graffiti!)

      // No-Clip Glitch Anomaly Walls: walking into one tears reality & slips you into a deeper Backrooms level!
      const noclipAnomalies = [];
      function makeGlitchWallTex() {
        const c = document.createElement('canvas'); c.width = 128; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = '#050508'; g.fillRect(0, 0, 128, 256);
        for (let y = 0; y < 256; y += 6) {
          g.fillStyle = Math.random() > 0.72 ? 'rgba(255,255,255,0.22)' : 'rgba(15,15,24,0.85)';
          g.fillRect(Math.random() * 24, y, 60 + Math.random() * 68, 3);
        }
        return new THREE.CanvasTexture(c);
      }
      const glitchAnomalyMat = new THREE.MeshBasicMaterial({ map: makeGlitchWallTex(), transparent: true, opacity: 0.88, side: THREE.DoubleSide });

      (function buildNoclipAnomalies() {
        const addAnomaly = (parentGrp, zoneName, x, y, z, destLvl, hint) => {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), glitchAnomalyMat);
          m.position.set(x, y + 1.6, z);
          parentGrp.add(m);
          noclipAnomalies.push({ zone: zoneName, x, y, z, destLvl, hint, mesh: m });
        };
        if (typeof openCells !== 'undefined' && openCells.length > 30) {
          const p0 = openCells[Math.floor(openCells.length * 0.18)];
          addAnomaly(level0Group, 'level0', p0.x, 0, p0.z, 94, 'NO-CLIP: REALLIK BUZILDI...');
        }
        if (typeof l94Spawn !== 'undefined') {
          const ax = -12, az = 122;
          addAnomaly(level94Group, 'level94', ax, getDreamHillY(ax, az), az, 922, "NO-CLIP: BO'SHLIQQA TUSHIB KETDINGIZ...");
        }
        if (typeof l2OpenCells !== 'undefined' && l2OpenCells.length > 20) {
          const p2 = l2OpenCells[Math.floor(l2OpenCells.length * 0.25)];
          addAnomaly(level2Group, 'level2', p2.x, 0, p2.z, 37, 'NO-CLIP: SUV OVOZI ESHITILMOQDA...');
        }
        if (typeof l4OpenCells !== 'undefined' && l4OpenCells.length > 20) {
          const p4 = l4OpenCells[Math.floor(l4OpenCells.length * 0.25)];
          addAnomaly(level4Group, 'level4', p4.x, 0, p4.z, 'end', 'NO-CLIP: JIMJIT KUTUBXONA...');
        }
      })();

      // ============================================================
      // INTERCONNECTED IMPOSSIBLE DOORS & WEIRD LIMINAL OBJECTS:
      // - Freestanding Doors connecting levels directly (Level 0 <-> 5 <-> 94 <-> 37 <-> End!)
      // - Staircases leading straight into solid ceilings
      // - Floating upside-down chairs, crooked pillars, glowing static TVs in empty rooms
      // ============================================================
      const liminalDoors = [];
      const floatingWeirdObjs = [];

      (function buildLiminalChaos() {
        const woodDoorMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
        const redDoorMat = new THREE.MeshLambertMaterial({ color: 0x991b1b });
        const cyanDoorMat = new THREE.MeshLambertMaterial({ color: 0x0e7490 });
        const whiteDoorMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
        const knobMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const stairMat = new THREE.MeshLambertMaterial({ color: 0x737373 });
        const tvMat = new THREE.MeshLambertMaterial({ color: 0x262626 });
        const staticMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });

        function addStrangeDoor(parentGrp, zoneName, x, y, z, rotY, doorMat, destLvl, label, isFake = false) {
          const dg = new THREE.Group();
          dg.position.set(x, y, z);
          dg.rotation.y = rotY;
          const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.24), whiteDoorMat);
          frameL.position.set(-0.68, 1.28, 0); dg.add(frameL);
          const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.24), whiteDoorMat);
          frameR.position.set(0.68, 1.28, 0); dg.add(frameR);
          const frameT = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.16, 0.24), whiteDoorMat);
          frameT.position.set(0, 2.52, 0); dg.add(frameT);
          const panel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.4, 0.12), doorMat);
          panel.position.set(0, 1.22, 0); dg.add(panel);
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), knobMat);
          knob.position.set(0.45, 1.12, 0.1); dg.add(knob);
          parentGrp.add(dg);
          liminalDoors.push({ zone: zoneName, x, y, z, destLvl, label, isFake, mesh: dg });
          spawnRepoProp(dg, 'door.glb', 0, 0, 0, 2.75, 0, { centerXZ: true, flatZ: true });
        }

        function addStairToCeiling(parentGrp, x, y, z, rotY) {
          const sg = new THREE.Group();
          sg.position.set(x, y, z);
          sg.rotation.y = rotY;
          for (let s = 0; s < 11; s++) {
            const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 0.36), stairMat);
            step.position.set(0, 0.15 + s * 0.32, -s * 0.3);
            sg.add(step);
          }
          parentGrp.add(sg);
        }

        function addFloatingWeirdObject(parentGrp, x, y, z, kind) {
          const fg = new THREE.Group();
          fg.position.set(x, kind === 'chair' ? 0.45 : y, z);
          if (kind === 'chair') {
            // Grounded upright wooden chair
            const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.55), woodDoorMat);
            const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.07), woodDoorMat);
            back.position.set(0, 0.34, -0.24);
            fg.add(seat, back);
            [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([lx, lz]) => {
              const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.06), woodDoorMat);
              leg.position.set(lx, -0.225, lz); fg.add(leg);
            });
          } else {
            // Unplugged glowing static CRT TV sitting strangely on floor or hovering
            const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.72), tvMat);
            const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.52), staticMat);
            scr.position.set(0, 0.02, 0.37);
            fg.add(box, scr);
          }
          parentGrp.add(fg);
          if (kind !== 'chair') floatingWeirdObjs.push({ mesh: fg, baseY: y, phase: Math.random() * 6.28 });
        }

        function snapCellToWall(c) {
          const halfC = (typeof CELL !== 'undefined' ? CELL : 4.2) * 0.5 - 0.12;
          if (typeof MAZE_MAP !== 'undefined' && MAZE_MAP[c.r]) {
            if (c.r > 0 && MAZE_MAP[c.r - 1][c.c] === '#') return { x: c.x, z: c.z - halfC, rotY: 0 };
            if (c.r < MAZE_MAP.length - 1 && MAZE_MAP[c.r + 1][c.c] === '#') return { x: c.x, z: c.z + halfC, rotY: Math.PI };
            if (c.c > 0 && MAZE_MAP[c.r][c.c - 1] === '#') return { x: c.x - halfC, z: c.z, rotY: Math.PI / 2 };
            if (c.c < MAZE_MAP[c.r].length - 1 && MAZE_MAP[c.r][c.c + 1] === '#') return { x: c.x + halfC, z: c.z, rotY: -Math.PI / 2 };
          }
          return null;
        }

        // LEVEL 0: Interconnected doors mounted FLUSH on solid walls (never crooked in corridor center)
        if (typeof openCells !== 'undefined' && openCells.length > 40) {
          const wallCands = openCells.map((c) => ({ c, w: snapCellToWall(c) })).filter((item) => item.w);
          const pickWall = (frac, fb) => wallCands.length ? wallCands[Math.min(wallCands.length - 1, Math.floor(wallCands.length * frac))].w : { x: fb.x, z: fb.z, rotY: 0 };
          const wA = pickWall(0.07, openCells[Math.floor(openCells.length * 0.07)]);
          addStrangeDoor(level0Group, 'level0', wA.x, 0, wA.z, wA.rotY, redDoorMat, 5, "QIZIL MEHMONXONA ESHIGI (E)");
          const wB = pickWall(0.14, openCells[Math.floor(openCells.length * 0.14)]);
          addStrangeDoor(level0Group, 'level0', wB.x, 0, wB.z, wB.rotY, whiteDoorMat, 94, "OQ UY ESHIGI (E)");
          const wC = pickWall(0.22, openCells[Math.floor(openCells.length * 0.22)]);
          addStrangeDoor(level0Group, 'level0', wC.x, 0, wC.z, wC.rotY, woodDoorMat, null, "G'ALATI ESHIKNI OCHISH (E)", true);
          for (let i = 0; i < 6; i++) {
            const ps = openCells[Math.floor(openCells.length * (0.05 + i * 0.14))];
            const ws = snapCellToWall(ps);
            if (i % 2 === 0 && ws) addStairToCeiling(level0Group, ws.x, 0, ws.z, ws.rotY);
            else if (i % 2 !== 0) addFloatingWeirdObject(level0Group, ps.x, 1.95, ps.z, i % 3 === 0 ? 'tv' : 'chair');
          }
        }

        function snapBoxWall(c, boxes) {
          if (!c || !boxes || !boxes.length) return { x: c ? c.x : 0, z: c ? c.z : 0, rotY: 0 };
          let best = null, bestD = 9;
          for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            if (b.isProp || b.lockerRef) continue;
            const hx = b.halfX !== undefined ? b.halfX : (b.half || 2);
            const hz = b.halfZ !== undefined ? b.halfZ : (b.half || 2);
            const dx = c.x - b.x, dz = c.z - b.z;
            if (Math.abs(dx) < hx + 0.2 && Math.abs(dz) > hz && Math.abs(dz) < hz + 4.5) {
              const d = Math.abs(dz) - hz;
              if (d < bestD) { bestD = d; best = { x: c.x, z: b.z + (dz > 0 ? hz + 0.14 : -hz - 0.14), rotY: dz > 0 ? 0 : Math.PI }; }
            } else if (Math.abs(dz) < hz + 0.2 && Math.abs(dx) > hx && Math.abs(dx) < hx + 4.5) {
              const d = Math.abs(dx) - hx;
              if (d < bestD) { bestD = d; best = { x: b.x + (dx > 0 ? hx + 0.14 : -hx - 0.14), z: c.z, rotY: dx > 0 ? Math.PI / 2 : -Math.PI / 2 }; }
            }
          }
          return best || { x: c.x, z: c.z, rotY: 0 };
        }

        // LEVEL 1: Wall-mounted Cyan Pool Door -> Level 37 + Wall-aligned Stair + Chair
        const w1 = snapBoxWall({ x: 12, z: -18 }, l1Boxes);
        addStrangeDoor(level1Group, 'level1', w1.x, 0, w1.z, w1.rotY, cyanDoorMat, 37, "KAFELLI HOVUZ ESHIGI (E)");
        const w1s = snapBoxWall({ x: -14, z: -24 }, l1Boxes);
        addStairToCeiling(level1Group, w1s.x, 0, w1s.z, w1s.rotY);
        addFloatingWeirdObject(level1Group, 16, 1.9, -40, 'chair');

        // LEVEL 4 (Office): Wall-mounted Pastel Door -> Level 94
        if (typeof l4OpenCells !== 'undefined' && l4OpenCells.length > 20) {
          const p4a = l4OpenCells[Math.floor(l4OpenCells.length * 0.12)];
          const w4a = snapBoxWall(p4a, l4Boxes);
          addStrangeDoor(level4Group, 'level4', w4a.x, 0, w4a.z, w4a.rotY, whiteDoorMat, 94, "TUSH ESHIGI (E)");
          const p4b = l4OpenCells[Math.floor(l4OpenCells.length * 0.28)];
          const w4b = snapBoxWall(p4b, l4Boxes);
          addStairToCeiling(level4Group, w4b.x, 0, w4b.z, w4b.rotY);
          addFloatingWeirdObject(level4Group, p4a.x + 1.0, 2.0, p4a.z, 'tv');
        }

        // LEVEL 5 (Terror Hotel): Wall-mounted Boiler Door -> Level 2
        if (typeof l5OpenCells !== 'undefined' && l5OpenCells.length > 20) {
          const p5a = l5OpenCells[Math.floor(l5OpenCells.length * 0.11)];
          const w5a = snapBoxWall(p5a, l5Boxes);
          addStrangeDoor(level5Group, 'level5', w5a.x, 0, w5a.z, w5a.rotY, woodDoorMat, 2, "QOZONXONA ESHIGI (E)");
          addFloatingWeirdObject(level5Group, p5a.x, 2.1, p5a.z + 1.2, 'chair');
        }

        // LEVEL 94 (Dreamcore): Freestanding Red Door on a grassy hill -> Level 5, Library Door -> The End, Floating Chairs & Impossible Stairs on hills!
        if (typeof getDreamHillY === 'function') {
          addStrangeDoor(level94Group, 'level94', 18, getDreamHillY(18, 162), 162, -0.35, redDoorMat, 5, "TEPALIKDAGI QIZIL ESHIK (E)");
          addStrangeDoor(level94Group, 'level94', -24, getDreamHillY(-24, 96), 96, 0.5, woodDoorMat, 'end', "KUTUBXONA ESHIGI (E)");
          addStrangeDoor(level94Group, 'level94', 10, getDreamHillY(10, 42), 42, 0.1, cyanDoorMat, 37, "BASSEYN ESHIGI (E)");
          addStairToCeiling(level94Group, -18, getDreamHillY(-18, 168), 168, 0.6);
          addStairToCeiling(level94Group, 26, getDreamHillY(26, 85), 85, -0.9);
          addFloatingWeirdObject(level94Group, 0, getDreamHillY(0, 155) + 2.2, 155, 'chair');
          addFloatingWeirdObject(level94Group, -14, getDreamHillY(-14, 140) + 1.4, 140, 'tv');
        }
      })();


      window.__zulmatGetBoxesForGroup = function(parentGroup) {
        if (!parentGroup) return null;
        if (typeof level0Group !== 'undefined' && parentGroup === level0Group && typeof wallBoxes !== 'undefined') return wallBoxes;
        if (typeof level1Group !== 'undefined' && parentGroup === level1Group && typeof l1Boxes !== 'undefined') return l1Boxes;
        if (typeof level2Group !== 'undefined' && parentGroup === level2Group && typeof l2Boxes !== 'undefined') return l2Boxes;
        if (typeof level3Group !== 'undefined' && parentGroup === level3Group && typeof l3Boxes !== 'undefined') return l3Boxes;
        if (typeof level4Group !== 'undefined' && parentGroup === level4Group && typeof l4Boxes !== 'undefined') return l4Boxes;
        if (typeof level5Group !== 'undefined' && parentGroup === level5Group && typeof l5Boxes !== 'undefined') return l5Boxes;
        if (typeof level6Group !== 'undefined' && parentGroup === level6Group && typeof l6Boxes !== 'undefined') return l6Boxes;
        if (typeof level8Group !== 'undefined' && parentGroup === level8Group && typeof l8Boxes !== 'undefined') return l8Boxes;
        if (typeof level11Group !== 'undefined' && parentGroup === level11Group && typeof l11Boxes !== 'undefined') return l11Boxes;
        if (typeof level14Group !== 'undefined' && parentGroup === level14Group && typeof l14Boxes !== 'undefined') return l14Boxes;
        if (typeof level15Group !== 'undefined' && parentGroup === level15Group && typeof l15Boxes !== 'undefined') return l15Boxes;
        if (typeof level22Group !== 'undefined' && parentGroup === level22Group && typeof l22Boxes !== 'undefined') return l22Boxes;
        if (typeof level33Group !== 'undefined' && parentGroup === level33Group && typeof l33Boxes !== 'undefined') return l33Boxes;
        if (typeof level36Group !== 'undefined' && parentGroup === level36Group && typeof l36Boxes !== 'undefined') return l36Boxes;
        if (typeof level46Group !== 'undefined' && parentGroup === level46Group && typeof l46Boxes !== 'undefined') return l46Boxes;
        if (typeof level61Group !== 'undefined' && parentGroup === level61Group && typeof l61Boxes !== 'undefined') return l61Boxes;
        if (typeof level188Group !== 'undefined' && parentGroup === level188Group && typeof l188Boxes !== 'undefined') return l188Boxes;
        if (typeof level974Group !== 'undefined' && parentGroup === level974Group && typeof l974Boxes !== 'undefined') return l974Boxes;
        if (typeof level3999Group !== 'undefined' && parentGroup === level3999Group && typeof l3999Boxes !== 'undefined') return l3999Boxes;
        if (typeof levelEndGroup !== 'undefined' && parentGroup === levelEndGroup && typeof lEndBoxes !== 'undefined') return lEndBoxes;
        if (typeof levelFunGroup !== 'undefined' && parentGroup === levelFunGroup && typeof lFunBoxes !== 'undefined') return lFunBoxes;
        if (typeof levelShadyGroup !== 'undefined' && parentGroup === levelShadyGroup && typeof lShadyBoxes !== 'undefined') return lShadyBoxes;
        if (typeof levelManilaGroup !== 'undefined' && parentGroup === levelManilaGroup && typeof lManilaBoxes !== 'undefined') return lManilaBoxes;
        if (typeof levelMirrorGroup !== 'undefined' && parentGroup === levelMirrorGroup && typeof lMirrorBoxes !== 'undefined') return lMirrorBoxes;
        return null;
      };
      function loadGlbIntoGroup(filename, parentGroup, opts = {}) {
        const _zulmatGlbSceneCache = window._zulmatGlbSceneCache || (window._zulmatGlbSceneCache = {});
        const _zulmatGlbWaiters = window._zulmatGlbWaiters || (window._zulmatGlbWaiters = {});
        if (!gltfLoader || !parentGroup) return;
        const _spawnCached = (srcScene) => {
          try {
            const obj = srcScene.clone(true);
            const box = new THREE.Box3().setFromObject(obj);
            const sz = new THREE.Vector3();
            box.getSize(sz);
            const targetH = opts.targetH || 2.2;
            const sc = targetH / Math.max(sz.y || 1, 0.01);
            obj.scale.setScalar(sc);
            if (opts.flatZ && sz.z > sz.x) {
              obj.rotation.y += Math.PI / 2;
            }
            obj.updateMatrixWorld(true);
            const box2 = new THREE.Box3().setFromObject(obj);
            const ctr = new THREE.Vector3();
            box2.getCenter(ctr);
            const pivot = new THREE.Group();
            pivot.position.set(opts.x || 0, opts.y || 0, opts.z || 0);
            if (opts.rotY) pivot.rotation.y = opts.rotY;
            obj.position.set(-ctr.x, -box2.min.y, -ctr.z);
            obj.traverse((o) => { if (o.isMesh) o.castShadow = (typeof _isMobGpu !== 'undefined' && !_isMobGpu && typeof state !== 'undefined' && (state.gfxQuality === 'high' || state.gfxQuality === 'ultra')); });
            pivot.add(obj);
            const isDoorOrSign = filename.includes('door') || filename.includes('exit_sign') || filename.includes('streetlamp') || filename.includes('mirror');
            if (!opts.ceiling && !isDoorOrSign && (opts.y || 0) <= 0.08 && typeof makeContactShadow === 'function') {
              const sz2 = new THREE.Vector3();
              box2.getSize(sz2);
              const rx = Math.min(4.2, Math.max(0.24, sz2.x * 0.68));
              const rz = Math.min(4.2, Math.max(0.24, sz2.z * 0.68));
              const cs = makeContactShadow(rx, rz);
              cs.position.set(0, 0.018, 0);
              pivot.add(cs);
            }
            const _nonSolid = /door|exit_sign|streetlamp|mirror|almond_water|birthday_cake|grass|wheat|battery|key|cassette|flashlight|radar/i.test(filename);
            let _targetBoxes = opts.boxes || (window.__zulmatGetBoxesForGroup ? window.__zulmatGetBoxesForGroup(parentGroup) : null);
            if (opts.checkOverlap && _targetBoxes && Array.isArray(_targetBoxes)) {
              const _pad = opts.overlapRad || 0.95;
              const _ox = opts.x || 0, _oz = opts.z || 0;
              for (let bi = 0; bi < _targetBoxes.length; bi++) {
                const _b = _targetBoxes[bi];
                if (_b && Math.abs(_ox - _b.x) < (_b.halfX + _pad) && Math.abs(_oz - _b.z) < (_b.halfZ + _pad)) return;
              }
            }
            if (filename === 'exit_sign.glb') {
              parentGroup.children.forEach((ch) => {
                if (ch && ch.isMesh && ch.position.y >= 2.4 && ch.geometry && ch.geometry.type === 'BoxGeometry') {
                  ch.visible = false;
                }
              });
            }
            parentGroup.add(pivot);
            if (!opts.noCollide && !opts.ceiling && !_nonSolid && (opts.y || 0) <= 0.15) {
              let _targetBoxes = opts.boxes || null;
              if (!_targetBoxes) {
                if (typeof level0Group !== 'undefined' && parentGroup === level0Group && typeof wallBoxes !== 'undefined') _targetBoxes = wallBoxes;
                else if (typeof level1Group !== 'undefined' && parentGroup === level1Group && typeof l1Boxes !== 'undefined') _targetBoxes = l1Boxes;
                else if (typeof level2Group !== 'undefined' && parentGroup === level2Group && typeof l2Boxes !== 'undefined') _targetBoxes = l2Boxes;
                else if (typeof level3Group !== 'undefined' && parentGroup === level3Group && typeof l3Boxes !== 'undefined') _targetBoxes = l3Boxes;
                else if (typeof level4Group !== 'undefined' && parentGroup === level4Group && typeof l4Boxes !== 'undefined') _targetBoxes = l4Boxes;
                else if (typeof level5Group !== 'undefined' && parentGroup === level5Group && typeof l5Boxes !== 'undefined') _targetBoxes = l5Boxes;
                else if (typeof level6Group !== 'undefined' && parentGroup === level6Group && typeof l6Boxes !== 'undefined') _targetBoxes = l6Boxes;
                else if (typeof level8Group !== 'undefined' && parentGroup === level8Group && typeof l8Boxes !== 'undefined') _targetBoxes = l8Boxes;
                else if (typeof level11Group !== 'undefined' && parentGroup === level11Group && typeof l11Boxes !== 'undefined') _targetBoxes = l11Boxes;
                else if (typeof level14Group !== 'undefined' && parentGroup === level14Group && typeof l14Boxes !== 'undefined') _targetBoxes = l14Boxes;
                else if (typeof level15Group !== 'undefined' && parentGroup === level15Group && typeof l15Boxes !== 'undefined') _targetBoxes = l15Boxes;
                else if (typeof level22Group !== 'undefined' && parentGroup === level22Group && typeof l22Boxes !== 'undefined') _targetBoxes = l22Boxes;
                else if (typeof level33Group !== 'undefined' && parentGroup === level33Group && typeof l33Boxes !== 'undefined') _targetBoxes = l33Boxes;
                else if (typeof level36Group !== 'undefined' && parentGroup === level36Group && typeof l36Boxes !== 'undefined') _targetBoxes = l36Boxes;
                else if (typeof level46Group !== 'undefined' && parentGroup === level46Group && typeof l46Boxes !== 'undefined') _targetBoxes = l46Boxes;
                else if (typeof level61Group !== 'undefined' && parentGroup === level61Group && typeof l61Boxes !== 'undefined') _targetBoxes = l61Boxes;
                else if (typeof level188Group !== 'undefined' && parentGroup === level188Group && typeof l188Boxes !== 'undefined') _targetBoxes = l188Boxes;
                else if (typeof level974Group !== 'undefined' && parentGroup === level974Group && typeof l974Boxes !== 'undefined') _targetBoxes = l974Boxes;
                else if (typeof level3999Group !== 'undefined' && parentGroup === level3999Group && typeof l3999Boxes !== 'undefined') _targetBoxes = l3999Boxes;
                else if (typeof levelEndGroup !== 'undefined' && parentGroup === levelEndGroup && typeof lEndBoxes !== 'undefined') _targetBoxes = lEndBoxes;
                else if (typeof levelFunGroup !== 'undefined' && parentGroup === levelFunGroup && typeof lFunBoxes !== 'undefined') _targetBoxes = lFunBoxes;
                else if (typeof levelShadyGroup !== 'undefined' && parentGroup === levelShadyGroup && typeof lShadyBoxes !== 'undefined') _targetBoxes = lShadyBoxes;
                else if (typeof levelManilaGroup !== 'undefined' && parentGroup === levelManilaGroup && typeof lManilaBoxes !== 'undefined') _targetBoxes = lManilaBoxes;
                else if (typeof levelMirrorGroup !== 'undefined' && parentGroup === levelMirrorGroup && typeof lMirrorBoxes !== 'undefined') _targetBoxes = lMirrorBoxes;
              }
              if (_targetBoxes && Array.isArray(_targetBoxes)) {
                const _csz = new THREE.Vector3();
                box2.getSize(_csz);
                const _rot90 = opts.rotY && Math.abs(Math.sin(opts.rotY)) > 0.7;
                const _hx = Math.min(1.5, Math.max(0.32, (_rot90 ? _csz.z : _csz.x) * 0.44));
                const _hz = Math.min(1.5, Math.max(0.32, (_rot90 ? _csz.x : _csz.z) * 0.44));
                _targetBoxes.push({ x: opts.x || 0, z: opts.z || 0, halfX: _hx, halfZ: _hz, isProp: true });
              }
            }
          } catch (e) {}
        };
        if (_zulmatGlbSceneCache[filename]) {
          _spawnCached(_zulmatGlbSceneCache[filename]);
          return;
        }
        if (_zulmatGlbWaiters[filename]) {
          _zulmatGlbWaiters[filename].push(_spawnCached);
          return;
        }
        _zulmatGlbWaiters[filename] = [_spawnCached];
        const _onGlbOk = (gltf) => {
          gltf.scene.traverse((o) => { o.userData._sharedGlb = true; if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m) { m.userData = m.userData || {}; m.userData._sharedGlb = true; if (m.map) { m.map.userData = m.map.userData || {}; m.map.userData._sharedGlb = true; } } }); } });
          _zulmatGlbSceneCache[filename] = gltf.scene;
          const q = _zulmatGlbWaiters[filename] || [];
          delete _zulmatGlbWaiters[filename];
          for (let qi = 0; qi < q.length; qi++) q[qi](gltf.scene);
        };
        const url = REPO_GLB_BASE + filename;
        const fbUrl = 'https://revilend.github.io/backrooms-game/models/' + filename;
        gltfLoader.load(url, _onGlbOk, undefined, () => {
          gltfLoader.load(fbUrl, _onGlbOk, undefined, () => {
            delete _zulmatGlbWaiters[filename];
          });
        });
      }

      // ============================================================
      // LEVEL 6 (Lights Out), LEVEL 7 (Thalassophobia), LEVEL 8 (Cave System)
      // ============================================================
      // --- LEVEL 6: LIGHTS OUT (Pitch-Black Industrial Maze + 6 Emergency Beacons) ---
      let l6Spawn = new THREE.Vector3(0, 1.65, 0), l6MonsterSpawn = new THREE.Vector3(24, 0, 24);
      const l6OpenCells = [], l6Switches = [], l6Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      function snapExitToWall(eg, exitObj, boxes) {
        if (!eg || !exitObj || !Array.isArray(boxes) || !boxes.length) return;
        const ox = eg.position.x, oz = eg.position.z;
        let best = null, bestD = 7.5;
        for (let i = 0; i < boxes.length; i++) {
          const b = boxes[i];
          if (!b || b.isProp || b.ventCeil) continue;
          const hx = b.halfX || b.half || 2.0, hz = b.halfZ || b.half || 2.0;
          const cands = [
            { fx: b.x, fz: b.z + hz, nx: 0, nz: 1 },
            { fx: b.x, fz: b.z - hz, nx: 0, nz: -1 },
            { fx: b.x + hx, fz: b.z, nx: 1, nz: 0 },
            { fx: b.x - hx, fz: b.z, nx: -1, nz: 0 }
          ];
          for (let k = 0; k < 4; k++) {
            const c = cands[k];
            const d = Math.hypot(c.fx - ox, c.fz - oz);
            if (d < bestD) { bestD = d; best = c; }
          }
        }
        if (best) {
          eg.position.set(best.fx + best.nx * 0.14, 0, best.fz + best.nz * 0.14);
          eg.rotation.y = Math.atan2(best.nx, best.nz);
          exitObj.x = best.fx + best.nx * 0.85;
          exitObj.z = best.fz + best.nz * 0.85;
        }
      }
      function buildLevel6() {
        l6Boxes.length = 0; l6OpenCells.length = 0; l6Switches.length = 0;
        const CELL6 = 8.0, H6 = 4.2;
        const maze = generateWindingMaze(101, 101, 0.20, 4);
        const rows = maze.length, cols = maze[0].length;
        const wc6 = document.createElement('canvas'); wc6.width = 512; wc6.height = 512;
        const wg6 = wc6.getContext('2d'); wg6.fillStyle = '#1f2328'; wg6.fillRect(0, 0, 512, 512);
        const l6WaTex = new THREE.CanvasTexture(wc6); l6WaTex.wrapS = l6WaTex.wrapT = THREE.RepeatWrapping;
        try {
          const im6W = new Image();
          im6W.onload = function() { window.__zulmatDrawHd(wg6, im6W, l6WaTex); };
          im6W.src = window.__zulmatRegImg('hd_043', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAQACAwb/xAAdEAEBAQACAwEBAAAAAAAAAAAAAREhMQJBURJx/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAH/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDyuDGsIjOGRpZQC01kFaNF7QNUS8BAjFIcA8fUcU7BdfDszuNcfms6A8rGLT5VmgNWqr2BMEakAz+w8fUeABYl1Wg3fLhn9cMWqAbyFRQPDN7JwFGp0yoDZ3hnVoMxWoAl6OGQAcMhBhGgEtC9ASzGgFGmqQDDP6oZzAMz6bn2LYLQYufWWvJnQK4+jeADecpmU0CKlaBl6OuerQdP0NZhAUNDAOKw+j6BnCQD/9k=', im6W);
        } catch (e) {}
        const fc6 = document.createElement('canvas'); fc6.width = 512; fc6.height = 512;
        const fg6 = fc6.getContext('2d'); fg6.fillStyle = '#14171a'; fg6.fillRect(0, 0, 512, 512);
        const l6FlTex = new THREE.CanvasTexture(fc6); l6FlTex.wrapS = l6FlTex.wrapT = THREE.RepeatWrapping; l6FlTex.repeat.set(cols, rows);
        try {
          const im6F = new Image();
          im6F.onload = function() { window.__zulmatDrawHd(fg6, im6F, l6FlTex); };
          im6F.src = window.__zulmatRegImg('hd_044', 'data:image/jpeg;base64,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', im6F);
        } catch (e) {}
        const clTex6 = l1CeilTex.clone(); clTex6.needsUpdate = true; clTex6.repeat.set(rows, cols);
        const darkMat = new THREE.MeshLambertMaterial({ color: 0xd4d4d8, map: l6WaTex });
        const pipeMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.45, metalness: 0.65 });
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL6, rows * CELL6), new THREE.MeshLambertMaterial({ map: l6FlTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level6Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL6, rows * CELL6), new THREE.MeshLambertMaterial({ color: 0x52525b, map: clTex6 }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H6; level6Group.add(cl);
        const wGeo = new THREE.BoxGeometry(CELL6, H6, CELL6);
        const wPos6 = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - cols / 2 + 0.5) * CELL6, z = (r - rows / 2 + 0.5) * CELL6;
            if (maze[r][c] === '#') {
              wPos6.push({ x, z });
              l6Boxes.push({ x, z, half: CELL6 / 2 });
            } else {
              l6OpenCells.push({ x, z });
            }
          }
        }
        const inst6 = new THREE.InstancedMesh(wGeo, darkMat, wPos6.length);
        inst6.frustumCulled = false;
        inst6.frustumCulled = false;
        const dm6 = new THREE.Object3D();
        wPos6.forEach((p, idx) => { dm6.position.set(p.x, H6 / 2, p.z); dm6.updateMatrix(); inst6.setMatrixAt(idx, dm6.matrix); });
        inst6.instanceMatrix.needsUpdate = true; level6Group.add(inst6);
        for (let pi = -48; pi <= 48; pi += 16) {
          const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 160, 8), pipeMat);
          pp.rotation.x = Math.PI / 2; pp.position.set(pi, H6 - 0.3, 0);
          level6Group.add(pp);
        }
        const sp = l6OpenCells[1] || { x: 0, z: 0 };
        l6Spawn.set(sp.x, 1.65, sp.z);
        const ms = l6OpenCells[Math.floor(l6OpenCells.length * 0.72)] || { x: 20, z: 20 };
        l6MonsterSpawn.set(ms.x, 0, ms.z);
        for (let i = 0; i < 6; i++) {
          const cell = l6OpenCells[Math.floor((i + 1) * l6OpenCells.length / 7.5)] || { x: 8 * (i + 1), z: 0 };
          const g = new THREE.Group(); g.position.set(cell.x, 1.25, cell.z);
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.32), pipeMat);
          const lMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), lMat); bulb.position.set(0, 0.22, 0.18);
          const pt = new THREE.PointLight(0xef4444, 0.9, 6.5); pt.position.set(0, 0.22, 0.35);
          g.add(box, bulb, pt); level6Group.add(g);
          l6Switches.push({ x: cell.x, z: cell.z, active: false, lMat, light: pt });
        }
        const ex = pickRandomFarExitCell(l6OpenCells, l6Spawn);
        l6Exit.x = ex.x; l6Exit.z = ex.z;
        const eg = new THREE.Group(); eg.position.set(ex.x, 0, ex.z);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.45), pipeMat); frame.position.y = 1.6;
        l6Exit.signMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.52), l6Exit.signMat); sign.position.y = 3.05;
        l6Exit.light = new THREE.PointLight(0xef4444, 1.4, 10); l6Exit.light.position.set(0, 2.4, 1.2);
        eg.add(frame, sign, l6Exit.light); level6Group.add(eg); snapExitToWall(eg, l6Exit, l6Boxes);
        loadGlbIntoGroup('metal_door.glb', eg, { x: 0, y: 0, z: 0.05, rotY: 0, targetH: 2.75, flatZ: true });
      }

      // --- LEVEL 7: THALASSOPHOBIA (Endless Dark Ocean + Floating Docks + 5 Glowing Buoys) ---
      let l7Spawn = new THREE.Vector3(0, 1.85, 0), l7MonsterSpawn = new THREE.Vector3(0, -0.4, -42);
      const l7Buoys = [], l7Docks = [], l7Exit = { x: 0, z: -76, unlocked: true, signMat: null, light: null };
      function buildLevel7() {
        l7Buoys.length = 0; l7Docks.length = 0;
        const oc7 = document.createElement('canvas'); oc7.width = 512; oc7.height = 512;
        const og7 = oc7.getContext('2d'); og7.fillStyle = '#041e2f'; og7.fillRect(0, 0, 512, 512);
        const l7OcTex = new THREE.CanvasTexture(oc7); l7OcTex.wrapS = l7OcTex.wrapT = THREE.RepeatWrapping; l7OcTex.repeat.set(40, 40);
        try {
          const im7O = new Image();
          im7O.onload = function() { window.__zulmatDrawHd(og7, im7O, l7OcTex); };
          im7O.src = window.__zulmatRegImg('hd_045', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAQACAwb/xAAnEAACAQMCBgMBAQEAAAAAAAABEQASITECgSJBUWFxkYKx8DKhwf/EABYBAQEBAAAAAAAAAAAAAAAAAAABA//EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APC2/GVjgiHuawMbzRkgQDcCROlYL8yV7CNGu/AbdsSgbwBiFJy40kZCgdzvIC34xscEeIe5rAxvAggbgSJ0rBfmSwhGjXfgNu0oG8AY6wpOXGkjIUDud5BM2BMaizkzPxjcQNt6b6tjBKw1W7QqOai4EvL9SjZpAWkE9SZzv+EX0RkyRAmbAmNRZyesz8YsiQbb031bQIVhqt2hUc1FwJeX6lGzSAtIJ6kznf8ACXhRbECCwmTF94HAacRhse5Ad1LhIvq2Akjk6QoIC8KUOVuzklztGrtC/KEQWEyZPvI4DTiP5bHuUFs/cuEji1bASILZ0hQQkUocvuSXO0au0L8oQW/GIRwR4guxmsDG8CCBuB6kTpWC/MlcIONGu/AbdpQN4AA8zNJy5qkjIW8Dud5AW/GIRaIgvM1gY3hUEDcD1InSsF+cSVwgzGjXfgx2lQN4Ax1maTlzVJVwt4Hc7yBZwTKos3J6zPxiyIG29N9W0CFaoLtAajmouBNWX6lGjSABpBPUzF/wj4Rk2P8AkilmwOqVRZyZn4xZEI23pvq2glYardRCo5qLgS8k+pRo0gIAnqZi/T/I+EZNiQQpwmTF94HkyHEfywR7hQVle5cJHFq2AkQcnSFBAXcBpHL7klztFjpC5xCIU4TJi+/+QOA04jDBHhwC2V7lwkcWrYCRBydIUEIUocvuSXMqLHSF+UI//9k=', im7O);
        } catch (e) {}
        const dc7 = document.createElement('canvas'); dc7.width = 512; dc7.height = 512;
        const dg7 = dc7.getContext('2d'); dg7.fillStyle = '#4a3525'; dg7.fillRect(0, 0, 512, 512);
        const l7DkTex = new THREE.CanvasTexture(dc7); l7DkTex.wrapS = l7DkTex.wrapT = THREE.RepeatWrapping; l7DkTex.repeat.set(2, 2);
        try {
          const im7D = new Image();
          im7D.onload = function() { window.__zulmatDrawHd(dg7, im7D, l7DkTex); };
          im7D.src = window.__zulmatRegImg('hd_046', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgABAQEBAQEBAAAAAAAAAAAAAwIBBAAFBv/EADEQAAICAQMDAgQEBwEBAAAAAAECABEhAxIxIkFhUZETMnGBQlKxwQQjM2LR4fAUof/EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/xAAZEQEBAQEBAQAAAAAAAAAAAAAAARExIUH/2gAMAwEAAhEDEQA/APzKLu3k9szGosPH+ZoFqQpzQP8AmQxBYDwP1nLWm/MoBHex4kq24JdcCp5ejTVT1Z+80g7VP9oMsRGrYFk8jE5EyZ16oOoOcqMkzmQEWDg+ks4OtW6M+JS/1aHbT7/WShA1EQ2bGbnr2k3yF98wq9wDjteLggAC+cURE5Xceea+0AOCCp5xn1xMxDqV+Iov8J+2RH+XcpP2gKB8UXkbTkfURSvex8pMXoxwBpblwzCvrCsF14HSK95mpnYDnacCZqf1zXGz94wWLF32JNynsaagiukXMHyOAM5z7z2oTqJ/LVupRQIr/u0YM1lUmq/DcA6RBtDnk2Ym4lyGFdPPYzEYEsPE1OCkBGsdTBFAfaZqE2GU0alI3SLxYAniFNg+kn1VKwbSoHO0gj7Tn27dXj8IMzRJD6h/CB+0ltQsAQxAC1LPEdKmtRW/tz7xdRguowU8oT9qgabAqCcgDFfvE1Hzq4slDnntJ9BazHd4BEvUIBB5BXHmHqVbD0AMreD0WDt5AlotSpVjyD/uZrdOj0kggCjKTaNNqAzcF3JcirxnzJOjC27UG3IK+2Ya2SeRWIgrSUMPy2fec6MdzGrs2Zodhvp2r8xo33Ez4Ys6amuk17xVba4oA4BHtPA1rNXBTPvM1QBBpblLEg4z9IWnts6Z4Pcx2Xfqizgd4emqslsPI9hGoYaY03oYBF/WVqBVVyvBBrwJBcMdPIvbkekfVC/DYeD+kmjmKL/52FAYxiHp1ZK0OnHvE1FPwVyIBKowvipodW4KmTWM/WQzobCmyBVekg6gJU6jYviu0lkZClt2qj2lgV9uyiBs20B9IOjWxzOl0DbVyBVzn0FZA4bgCTQw1N4TBzVmIoG6wc7P3h/wy1vAortsG4qlQ5J/IR9ZBFm6HE5ztVANoo1muJ0ggMLo4zOZ1vUTNbQDR9IgvRX4moK5Zc+czoKku2m3FHPrzA0iFddvBU/qJ0ag/mGjzcUFqEfCUMAcic5AJruwH6x2I29/9+sKsgjsLPvLOFJpABsd8w/4gdCMQRYl6YZlLLxZrxKKs2koJBUKDXcYk30Xd0RjAgoSEcH5qOfWesgIF/Lnx4nhw48e2ID0FJYfKVoQ9QDcu43g37xXG3T06GCoMBxSMWbO3HvEBkq9bd15zc2iyqck7RC0wd/gGVdoKGDU1B0rsDK1gUpIv0xG1SEs4A8ngTnOmNnV1UMNXE1O+MDx4mbB5gDp7WIEgGmojNAVFFOE3ZyJLIA5PAOf/sqt2fyWA4IOfNSntNB8Z2DgcYMmx8HH5qIhIONxJJABNnMyhGIYqVpejHvAdx1AHPp9prpVnvt/4QV+Y3NQfQG1l5sVQ8SGBZ+QGX/MxHtelCKqeDE6jHaQSLz9ZJASoBvN1QxIQUi36zpCAswPpDJWl20ekCNFscAHFjHmQCAGF5o9/E17JXJwp/WVsAVhz0484lH/2Q==', im7D);
        } catch (e) {}
        const oceanMat = new THREE.MeshStandardMaterial({ map: l7OcTex, roughness: 0.15, metalness: 0.45, transparent: true, opacity: 0.92 });
        const ocean = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), oceanMat);
        ocean.rotation.x = -Math.PI / 2; ocean.position.y = 0.0; level7Group.add(ocean);
        const abyss = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshBasicMaterial({ color: 0x020810 }));
        abyss.rotation.x = -Math.PI / 2; abyss.position.y = -2.6; level7Group.add(abyss);
        const woodMat = new THREE.MeshLambertMaterial({ map: l7DkTex });
        const dockCoords = [
          { x: 0, z: 0, w: 9, d: 9 },
          { x: 0, z: -15, w: 5, d: 14 },
          { x: -16, z: -26, w: 12, d: 6 },
          { x: 16, z: -26, w: 12, d: 6 },
          { x: -24, z: -46, w: 8, d: 14 },
          { x: 24, z: -46, w: 8, d: 14 },
          { x: 0, z: -56, w: 18, d: 7 },
          { x: 0, z: -74, w: 11, d: 11 }
        ];
        dockCoords.forEach((dc) => {
          const deck = new THREE.Mesh(new THREE.BoxGeometry(dc.w, 0.45, dc.d), woodMat);
          deck.position.set(dc.x, 0.18, dc.z); level7Group.add(deck);
          l7Docks.push({ x: dc.x, z: dc.z, hw: dc.w / 2, hd: dc.d / 2 });
        });
        loadGlbIntoGroup('house.glb', level7Group, { x: -34, y: -1.4, z: -32, rotY: 0.4, targetH: 7.5 });
        loadGlbIntoGroup('house.glb', level7Group, { x: 36, y: -1.6, z: -58, rotY: -0.6, targetH: 7.5 });
        const buoyCoords = [{ x: -18, z: -26 }, { x: 18, z: -26 }, { x: -24, z: -50 }, { x: 24, z: -50 }, { x: 0, z: -56 }];
        buoyCoords.forEach((bc) => {
          const bg = new THREE.Group(); bg.position.set(bc.x, 0.4, bc.z);
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.2, 8), new THREE.MeshLambertMaterial({ color: 0x334155 }));
          pole.position.y = 1.1;
          const lMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), lMat); orb.position.y = 2.35;
          const pt = new THREE.PointLight(0x38bdf8, 1.4, 13); pt.position.y = 2.4;
          bg.add(pole, orb, pt); level7Group.add(bg);
          loadGlbIntoGroup('buoy.glb', bg, { x: 0, y: -0.25, z: 0, rotY: 0, targetH: 2.6 });
          l7Buoys.push({ x: bc.x, z: bc.z, active: false, lMat, light: pt });
        });
        const eg = new THREE.Group(); eg.position.set(l7Exit.x, 0.4, l7Exit.z);
        const lhMat = new THREE.MeshLambertMaterial({ color: 0x334155, side: THREE.DoubleSide });
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 7.6, 16, 1, true, 0.35, Math.PI * 2 - 0.7), lhMat);
        tower.position.y = 3.8;
        const topDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.25, 16), woodMat);
        topDeck.position.y = 9.8;
        // Walkable 20-step spiral staircase inside old_lighthouse.glb (0.0m -> 9.8m)
        for (let si = 0; si < 20; si++) {
          const ang = (si / 20) * Math.PI * 2.0 + 0.45;
          const step = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 0.85), woodMat);
          step.position.set(Math.sin(ang) * 1.9, 0.25 + si * (9.6 / 20), Math.cos(ang) * 1.9);
          step.rotation.y = ang;
          eg.add(step);
        }
        l7Exit.yBase = 10.2;
        l7Exit.doorOpen = false;
        l7Exit.doorPivot = null;
        l7Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), l7Exit.signMat); beacon.position.y = 11.4;
        l7Exit.light = new THREE.PointLight(0x22c55e, 2.2, 24); l7Exit.light.position.y = 10.8;
        eg.add(tower, topDeck, beacon, l7Exit.light); level7Group.add(eg);
        if (typeof gltfLoader !== 'undefined') {
          gltfLoader.load(REPO_GLB_BASE + 'old_lighthouse.glb', (gltf) => {
            const lm = gltf.scene;
            lm.scale.setScalar(2.3);
            lm.updateMatrixWorld(true);
            const doorParts = [];
            lm.traverse((o) => {
              if (!o.isMesh) return;
              o.frustumCulled = false;
              const mats = Array.isArray(o.material) ? o.material : [o.material];
              let isDoor = false;
              mats.forEach((m) => {
                if (!m) return;
                m.side = THREE.DoubleSide;
                if (m.name === 'LIGHT') { m.emissive = new THREE.Color(0xfef08a); m.emissiveIntensity = 1.6; }
                if (m.name === 'red_light') { m.emissive = new THREE.Color(0xef4444); m.emissiveIntensity = 1.4; }
                if (m.name === 'door' || m.name === 'handle') isDoor = true;
                m.needsUpdate = true;
              });
              if (isDoor) doorParts.push(o);
            });
            const bx = new THREE.Box3().setFromObject(lm);
            lm.position.set(0, -bx.min.y - 2.2, 0);
            if (doorParts.length > 0) {
              const dBox = new THREE.Box3();
              doorParts.forEach((dp) => dBox.expandByObject(dp));
              const dCtr = dBox.getCenter(new THREE.Vector3());
              const pivot = new THREE.Group();
              pivot.position.set(dBox.min.x, dBox.min.y, dCtr.z);
              lm.add(pivot);
              doorParts.forEach((dp) => {
                pivot.attach(dp);
              });
              l7Exit.doorPivot = pivot;
              l7Exit.doorPos = { x: l7Exit.x + dCtr.x, z: l7Exit.z + dCtr.z };
            }
            tower.visible = false;
            eg.add(lm);
          }, undefined, () => {});
        }
      }

      // --- LEVEL 8: CAVE SYSTEM (Subterranean Rock Cavern + 6 Glowing Crystals) ---
      let l8Spawn = new THREE.Vector3(0, 1.65, 0), l8MonsterSpawn = new THREE.Vector3(24, 0, 24);
      const l8OpenCells = [], l8Crystals = [], l8Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      function buildLevel8() {
        l8Boxes.length = 0; l8Crystals.length = 0; l8OpenCells.length = 0;
        const CELL8 = 6.2, H8 = 4.4;
        const maze = generateWindingMaze(101, 101, 0.16, 4);
        const rows = maze.length, cols = maze[0].length;
        const wc8 = document.createElement('canvas'); wc8.width = 512; wc8.height = 512;
        const wg8 = wc8.getContext('2d'); wg8.fillStyle = '#2e2a38'; wg8.fillRect(0, 0, 512, 512);
        const l8RkTex = new THREE.CanvasTexture(wc8); l8RkTex.wrapS = l8RkTex.wrapT = THREE.RepeatWrapping;
        try {
          const im8R = new Image();
          im8R.onload = function() { window.__zulmatDrawHd(wg8, im8R, l8RkTex); };
          im8R.src = window.__zulmatRegImg('hd_047', 'data:image/jpeg;base64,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', im8R);
        } catch (e) {}
        const fc8 = document.createElement('canvas'); fc8.width = 512; fc8.height = 512;
        const fg8 = fc8.getContext('2d'); fg8.fillStyle = '#181620'; fg8.fillRect(0, 0, 512, 512);
        const l8FlTex = new THREE.CanvasTexture(fc8); l8FlTex.wrapS = l8FlTex.wrapT = THREE.RepeatWrapping; l8FlTex.repeat.set(cols, rows);
        try {
          const im8F = new Image();
          im8F.onload = function() { window.__zulmatDrawHd(fg8, im8F, l8FlTex); };
          im8F.src = window.__zulmatRegImg('hd_048', 'data:image/jpeg;base64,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', im8F);
        } catch (e) {}
        const l8CeilTex = l8RkTex.clone(); l8CeilTex.needsUpdate = true; l8CeilTex.repeat.set(cols, rows);
        const rockMat = new THREE.MeshLambertMaterial({ map: l8RkTex, color: 0xcbd5e1 });
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL8, rows * CELL8), new THREE.MeshLambertMaterial({ map: l8FlTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level8Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL8, rows * CELL8), new THREE.MeshLambertMaterial({ map: l8CeilTex, color: 0x57534e }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H8; level8Group.add(cl);
        // Rough, jagged organic cave rock geometry (rounded & displaced facets instead of flat cubes!)
        const wGeo = new THREE.DodecahedronGeometry(CELL8 * 0.68, 1);
        const posA8 = wGeo.attributes && wGeo.attributes.position;
        if (posA8 && posA8.count && typeof posA8.getX === 'function') {
          for (let vi = 0; vi < posA8.count; vi++) {
            const vx = posA8.getX(vi), vy = posA8.getY(vi), vz = posA8.getZ(vi);
            const n = 1.0 + Math.sin(vx * 1.9 + vy * 2.3) * 0.14 + Math.cos(vz * 2.1 - vx * 1.4) * 0.12;
            if (typeof posA8.setXYZ === 'function') posA8.setXYZ(vi, vx * n, vy * n * 0.85, vz * n);
            else if (posA8.array) { posA8.array[vi * 3] = vx * n; posA8.array[vi * 3 + 1] = vy * n * 0.85; posA8.array[vi * 3 + 2] = vz * n; }
          }
          if (typeof wGeo.computeVertexNormals === 'function') wGeo.computeVertexNormals();
        }
        const wPos8 = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - cols / 2 + 0.5) * CELL8, z = (r - rows / 2 + 0.5) * CELL8;
            if (maze[r][c] === '#') {
              wPos8.push({ x, z });
              l8Boxes.push({ x, z, half: CELL8 * 0.48 });
            } else {
              l8OpenCells.push({ x, z });
            }
          }
        }
        const inst8 = new THREE.InstancedMesh(wGeo, rockMat, wPos8.length);
        inst8.frustumCulled = false;
        inst8.frustumCulled = false;
        const dm8 = new THREE.Object3D();
        wPos8.forEach((p, idx) => {
          dm8.position.set(p.x, H8 * 0.48, p.z);
          dm8.rotation.set(0, (idx * 1.37) % (Math.PI * 2), 0);
          dm8.scale.set(1.0 + (idx % 3) * 0.08, 1.05, 1.0 + ((idx + 1) % 3) * 0.08);
          dm8.updateMatrix();
          inst8.setMatrixAt(idx, dm8.matrix);
        });
        inst8.instanceMatrix.needsUpdate = true; level8Group.add(inst8);
        // Hanging ceiling stalactites along open cave tunnels
        const stalCount = Math.min(240, Math.floor(l8OpenCells.length / 4));
        if (stalCount > 0) {
          const stGeo = new THREE.ConeGeometry(0.42, 1.55, 6);
          const stInst = new THREE.InstancedMesh(stGeo, rockMat, stalCount);
          stInst.frustumCulled = false;
          stInst.frustumCulled = false;
          for (let si = 0; si < stalCount; si++) {
            const oc = l8OpenCells[(si * 4) % l8OpenCells.length];
            dm8.position.set(oc.x + ((si % 3) - 1) * 1.1, H8 - 0.65, oc.z + (((si + 1) % 3) - 1) * 1.1);
            dm8.rotation.set(Math.PI, si * 0.9, 0);
            dm8.scale.set(0.8 + (si % 3) * 0.25, 0.7 + (si % 4) * 0.22, 0.8 + (si % 3) * 0.25);
            dm8.updateMatrix();
            stInst.setMatrixAt(si, dm8.matrix);
          }
          stInst.instanceMatrix.needsUpdate = true; level8Group.add(stInst);
        }
        const sp = l8OpenCells[1] || { x: 0, z: 0 };
        l8Spawn.set(sp.x, 1.65, sp.z);
        const ms = l8OpenCells[Math.floor(l8OpenCells.length * 0.78)] || { x: 24, z: 24 };
        l8MonsterSpawn.set(ms.x, 0, ms.z);
        for (let i = 0; i < 6; i++) {
          const cell = l8OpenCells[Math.floor((i + 1) * l8OpenCells.length / 7.5)] || { x: 10, z: 10 };
          const cg = new THREE.Group(); cg.position.set(cell.x, 0.85, cell.z);
          const cMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa });
          const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), cMat);
          shard.scale.set(0.7, 1.7, 0.7);
          const pt = new THREE.PointLight(0x8b5cf6, 1.4, 9.5); pt.position.y = 0.5;
          cg.add(shard, pt); level8Group.add(cg);
          loadGlbIntoGroup('crystal.glb', cg, { x: 0, y: -0.5, z: 0, rotY: i * 0.8, targetH: 1.45 });
          l8Crystals.push({ x: cell.x, z: cell.z, taken: false, mesh: cg, light: pt });
        }
        const ex = pickRandomFarExitCell(l8OpenCells, l8Spawn);
        l8Exit.x = ex.x; l8Exit.z = ex.z;
        const eg = new THREE.Group(); eg.position.set(ex.x, 0, ex.z);
        const arch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.4, 0.55), rockMat); arch.position.y = 1.7;
        l8Exit.signMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), l8Exit.signMat); gem.position.set(0, 3.1, 0.35);
        l8Exit.light = new THREE.PointLight(0xef4444, 1.6, 12); l8Exit.light.position.set(0, 2.3, 1.2);
        eg.add(arch, gem, l8Exit.light); level8Group.add(eg); snapExitToWall(eg, l8Exit, l8Boxes);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0.1, rotY: 0, targetH: 2.75, flatZ: true });
      }


      // ============================================================
      // LEVEL 188 (Courtyard of Windows), LEVEL 974 (Kitty's House), LEVEL 3999 (The True Ending)
      // ============================================================
      let l188Spawn = new THREE.Vector3(0, 1.65, 16), l188MonsterSpawn = new THREE.Vector3(0, 0, -14);
      const l188Tvs = [], l188Exit = { x: 0, z: -28, unlocked: true, signMat: null, light: null };
      function buildLevel188() {
        l188Boxes.length = 0; l188Tvs.length = 0;

        // Randomize Exit inside one of the far Ground-Floor Interior Hotel Corridors
        const exChoices188 = [[0, -37.32, 0], [-37.32, -18, Math.PI / 2], [37.32, -18, -Math.PI / 2]];
        const chEx188 = exChoices188[Math.floor(Math.random() * exChoices188.length)];
        l188Exit.x = chEx188[0]; l188Exit.z = chEx188[1]; const l188ExitRotY = chEx188[2];

        const C188 = 24, OUT188 = 38, H188 = 21, COR_H = 4.2;

        // 1. Seamless Brutalist Concrete & Courtyard Paving Textures
        const l188WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
          for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          for (let x = 0; x < w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 6, 4, '__ZHD__:hd_049:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAECAwQF/8QALRAAAgICAgEDAwIGAwAAAAAAAQIAEQMhEjFBUWFxEyKBQpEjMjNigrGhwfD/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD3avJftDKQq3ROxI5ZA5sL1DJzZf0gWJlV4ypUkeIPpZljbI3QX4jyZGAohSavuA0sykoIbmaO1aUdesa8ypriB8QjpXqRkNNqSgzB6LqR6VKbG7NopAnGx8mJmYOCBqWMeQDfCAV9GgYUmJF78GSjEoL9JfBybBWQcb48YAKmtdQKAsXUZFqRKwm0o+sb9wM8OOgdj/whmT7v8Za6uJ9n8QiFQWR7SsQpCIfqMafywDd67qQSw2dV6SWfYANHwDBuRxuS37CBtidmTYrxuL6lVc5xkJyAAUK7m/G6MAbIwah6xu5Ir1jKrdyXqgfSFY4Hy8uP2kVc2PM98QZjjbg2xvjNTk+4f6gJWezdVM8mZlYgqCa1NEsX8yWXllB/t/7gVeTmFpbMEOQIKC7+Zoa+qNeDEn9MQiN1sAwAJBFCj3NB8eIGrrY3AzpgugIYxkJVQB+ZRHEV3cg5ghClyuvS4VbFyxA468+sydshQEBZauDZ3xrvqSeXACuoAFBa/aWQo2RuZlmUnQlWxF6gWoBuu5Fb9qgpboBf+YEuPKnUIpiQ6n5khyFrjM3yuSCAtARfUbiCPMDpRiUFijEzAee5Crk6LKPkRMjtSkhfQjzAZy/Zfe6kDK1ml68y/oOF1Wt7MYxt54wp8udkjsSAaFE33+JsFfv7B7bkOrV0kBqAexLoBTIwi1jY7qAIO9+YZBf7QQjdmJyPB8QiCg417QRF4r61KN3+JKGBbE64jdSTlNXR1I5qctEkVr8y8lcCQN+YVpjylkPIVrzGGBqcSOWe2AWx4nSpuqJgWT4B8xG+MK3dyWJ437QjBc2XHkZSqkAfvNMj5SeVKB1EV/jFpTgmvkf7hRiOQqdr7aiY5PIXqUpIWgKg51+IRPJu6EQDAWKjB9PSNSxA9IUiTYJVYEufA3qaBfMD9rQMgj1pQIBcqHTr8EdTdTYPrEa5d+IGbO4/SGECcn07peupoa3CwUPvA//Z');
        const l188CorWallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#64748b'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#475569'; ctx.fillRect(0, h - 42, w, 42);
          ctx.fillStyle = '#334155'; ctx.fillRect(0, Math.floor(h * 0.48), w, 12);
          ctx.strokeStyle = 'rgba(15,23,42,0.4)'; ctx.lineWidth = 3;
          for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 4, 1, '__ZHD__:hd_050:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAECAwQF/8QALRAAAgICAgEDAwIGAwAAAAAAAQIAEQMhEjFBUWFxEyKBQpEjMjNigrGhwfD/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD3avJftDKQq3ROxI5ZA5sL1DJzZf0gWJlV4ypUkeIPpZljbI3QX4jyZGAohSavuA0sykoIbmaO1aUdesa8ypriB8QjpXqRkNNqSgzB6LqR6VKbG7NopAnGx8mJmYOCBqWMeQDfCAV9GgYUmJF78GSjEoL9JfBybBWQcb48YAKmtdQKAsXUZFqRKwm0o+sb9wM8OOgdj/whmT7v8Za6uJ9n8QiFQWR7SsQpCIfqMafywDd67qQSw2dV6SWfYANHwDBuRxuS37CBtidmTYrxuL6lVc5xkJyAAUK7m/G6MAbIwah6xu5Ir1jKrdyXqgfSFY4Hy8uP2kVc2PM98QZjjbg2xvjNTk+4f6gJWezdVM8mZlYgqCa1NEsX8yWXllB/t/7gVeTmFpbMEOQIKC7+Zoa+qNeDEn9MQiN1sAwAJBFCj3NB8eIGrrY3AzpgugIYxkJVQB+ZRHEV3cg5ghClyuvS4VbFyxA468+sydshQEBZauDZ3xrvqSeXACuoAFBa/aWQo2RuZlmUnQlWxF6gWoBuu5Fb9qgpboBf+YEuPKnUIpiQ6n5khyFrjM3yuSCAtARfUbiCPMDpRiUFijEzAee5Crk6LKPkRMjtSkhfQjzAZy/Zfe6kDK1ml68y/oOF1Wt7MYxt54wp8udkjsSAaFE33+JsFfv7B7bkOrV0kBqAexLoBTIwi1jY7qAIO9+YZBf7QQjdmJyPB8QiCg417QRF4r61KN3+JKGBbE64jdSTlNXR1I5qctEkVr8y8lcCQN+YVpjylkPIVrzGGBqcSOWe2AWx4nSpuqJgWT4B8xG+MK3dyWJ437QjBc2XHkZSqkAfvNMj5SeVKB1EV/jFpTgmvkf7hRiOQqdr7aiY5PIXqUpIWgKg51+IRPJu6EQDAWKjB9PSNSxA9IUiTYJVYEufA3qaBfMD9rQMgj1pQIBcqHTr8EdTdTYPrEa5d+IGbO4/SGECcn07peupoa3CwUPvA//Z');
        const l188FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        }, 18, 18, '__ZHD__:hd_051:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQABAQEBAQEAAAAAAAAAAAAAAgMBAAQF/8QALRAAAgECBAUDBAIDAAAAAAAAAQIAESEDEjGREzJBUWEiUnEjQoHBM6EEQ/D/xAAVAQEBAAAAAAAAAAAAAAAAAAAAAf/EABYRAQEBAAAAAAAAAAAAAAAAAAABEf/aAAwDAQACEQMRAD8A+IyDWmkQw1pYSgoRWTU5QwJ00kCGGtNIWw66CVUekfE7vA8wUcSh7fuXCYdiBzCukif5TS9tJ6/ikCOUek5KV1B6TBhB2GYAfEeIpbQ2Go7wqDnL9QKQG2Gg+zYTBh4bKCAKETXYgjMCPMOETQIQRQVlEXUDFAAtSIKs1x9cV0y/uOgkEw6j7hvDiOuWoYby7Ya5eUbSKqpxyMo5e3mAxir7lv5mHET3LvHkT2LtMZFt6V+KQI5l4tcw5e8vxk9y7wLhpxGORTYDSPInsXaMGcVKcy7zkxUpXMt76zThoRyKPxIqijGb0jl7a3lHo4qHVlPiswYqVrUfNYci9htOogqWCjyYEndTjVDDTv5m8RctmG8tkQgHKpHegm8LD1yLtIEetZ5q/V1+3r1vKHHSlmFSO8iGXiCpHL3losKka/1MYMfu/qYGXowP5ml19w/BkAQPna4P4lM1Oa3aBXXM3qFOl5vFTSo83gMP4O0mGBxib1y/uccRaajeFWHELV+3Q/MC9YXIqKrmB1mZ19w3mhxUUYV+YDZvTbU2A7zQaswGg1ks6j7l30mjHTSo3lAdAtKKpv2nFLkMiga1EZN2tSTdiBcHzIKjDQjkXaYcFL+kbTkLC3SabihlHnIXjZaLde0QRR5va0yn1qypoRakgmQtLqLeJoArcVtaojsQCLDpAtaEHQSBqq6BF76TGw1+0AfiaCaj4m3JH/VlEFQHGAyjTtLHCSnKLeJPT/JA6U/c9B9Kmt5RLiJrmG8LvhheYabxHDQEUXXxPObYtqctDbzIKriKBzDeLiL7hvI07gbRgCimi7aQAGU4tcw0763izjow3mkClKCvxMCqBdQR8CA1ZLDMu8wuoNiK/OsnlUXou0KqvENVXTtAqWAPOLeYs61uw3mUToq7TmVMtcq7QMLLxgajl7yhxF9w3gwcNTWoBFTakS4KCtQtOltIGZicSlCABvJH+Qnxp+Y8w7yZHqqO0BWyzQYVBppOY0Hc+TIrmYE0EYPpB6yJW9RrGoNDAR/ul4P9n4/cV6wkHOOpp+5UINrFX0eYKNe0yjUpS0irYTWtEW1NJJDlAERaVH//2Q==');

        // Full 76x76m Floor (Courtyard + Ground-Floor Interior Corridors)
        const fl = new THREE.Mesh(
          new THREE.PlaneGeometry(OUT188 * 2, OUT188 * 2),
          new THREE.MeshLambertMaterial({ map: l188FloorTex })
        );
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level188Group.add(fl);

        // Iconic Level 188 Courtyard Geometric Grass Quadrants + Walkways + Center Circular Medallion
        const turfMat = new THREE.MeshLambertMaterial({ color: 0x3f6212 });
        [[-11.5, -11.5], [11.5, -11.5], [-11.5, 11.5], [11.5, 11.5]].forEach(([gx, gz]) => {
          const turf = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 14.5), turfMat);
          turf.rotation.x = -Math.PI / 2; turf.position.set(gx, 0.02, gz); level188Group.add(turf);
        });
        const walkMat188 = new THREE.MeshLambertMaterial({ map: l188FloorTex, color: 0xcbd5e1 });
        const ctrCircle = new THREE.Mesh(new THREE.CircleGeometry(5.8, 28), walkMat188);
        ctrCircle.rotation.x = -Math.PI / 2; ctrCircle.position.set(0, 0.03, 0); level188Group.add(ctrCircle);

        // Flat Atrium Ceiling at H188 = 21m + Ground-Floor Interior Corridor Ceiling at COR_H = 4.2m
        const sky = new THREE.Mesh(
          new THREE.PlaneGeometry(OUT188 * 2, OUT188 * 2),
          new THREE.MeshBasicMaterial({ color: 0x334155 })
        );
        sky.rotation.x = Math.PI / 2; sky.position.y = H188; level188Group.add(sky);

        const wallM = new THREE.MeshLambertMaterial({ map: l188WallTex });
        const corWallM = new THREE.MeshLambertMaterial({ map: l188CorWallTex });
        const corCeilM = new THREE.MeshLambertMaterial({ color: 0x475569 });
        const winDark = new THREE.MeshBasicMaterial({ color: 0x090d16 });
        const winGlow = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
        const eyeM = new THREE.MeshBasicMaterial({ color: 0xef4444 });

        // Interior Corridor Ceilings (4 strips around the central 48x48m courtyard)
        [
          [0, -(C188 + OUT188) / 2, OUT188 * 2, OUT188 - C188],
          [0, (C188 + OUT188) / 2, OUT188 * 2, OUT188 - C188],
          [-(C188 + OUT188) / 2, 0, OUT188 - C188, C188 * 2],
          [(C188 + OUT188) / 2, 0, OUT188 - C188, C188 * 2]
        ].forEach(([cx, cz, cw, cd]) => {
          const cc = new THREE.Mesh(new THREE.PlaneGeometry(cw, cd), corCeilM);
          cc.rotation.x = Math.PI / 2; cc.position.set(cx, COR_H, cz); level188Group.add(cc);
        });

        // Outer Hotel Perimeter Walls (±38m)
        [[0, -OUT188, OUT188 * 2, 1.2], [0, OUT188, OUT188 * 2, 1.2], [-OUT188, 0, 1.2, OUT188 * 2], [OUT188, 0, 1.2, OUT188 * 2]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, COR_H + 0.5, d), corWallM);
          m.position.set(x, (COR_H + 0.5) / 2, z); level188Group.add(m);
          l188Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // 4 Towering 5-Story Courtyard Walls (±24m) with Ground-Floor Open Archways into Interior Corridors!
        const sides = [
          { x: 0, z: -C188, w: C188 * 2, d: 1.2, rx: 0 },
          { x: 0, z: C188, w: C188 * 2, d: 1.2, rx: 0 },
          { x: -C188, z: 0, w: 1.2, d: C188 * 2, rx: 1 },
          { x: C188, z: 0, w: 1.2, d: C188 * 2, rx: 1 }
        ];
        sides.forEach((s) => {
          // Upper 4 stories (from COR_H to H188)
          const upH = H188 - COR_H;
          const upM = new THREE.Mesh(new THREE.BoxGeometry(s.w, upH, s.d), wallM);
          upM.position.set(s.x, COR_H + upH / 2, s.z); level188Group.add(upM);

          // Ground floor split into Left & Right piers leaving a 7.0m wide central archway into the hotel corridors!
          const pierLen = (C188 * 2 - 7.0) / 2;
          const pierOff = 3.5 + pierLen / 2;
          [-pierOff, pierOff].forEach((off) => {
            const pw = s.rx ? s.w : pierLen, pd = s.rx ? pierLen : s.d;
            const px = s.rx ? s.x : off, pz = s.rx ? off : s.z;
            const pm = new THREE.Mesh(new THREE.BoxGeometry(pw, COR_H, pd), corWallM);
            pm.position.set(px, COR_H / 2, pz); level188Group.add(pm);
            l188Boxes.push({ x: px, z: pz, halfX: pw / 2, halfZ: pd / 2 });
          });

          // 4 Upper Stories of Recessed Windows (y = 6.2m .. 18.8m)
          for (let flr = 0; flr < 4; flr++) {
            for (let k = -4; k <= 4; k++) {
              const isLit = ((flr * 3 + k + 7) % 5 === 0);
              const wm = new THREE.Mesh(new THREE.BoxGeometry(s.rx ? 0.2 : 2.5, 2.3, s.rx ? 2.5 : 0.2), isLit ? winGlow : winDark);
              const px = s.rx ? (s.x > 0 ? s.x - 0.65 : s.x + 0.65) : k * 4.8;
              const pz = s.rx ? k * 4.8 : (s.z > 0 ? s.z - 0.65 : s.z + 0.65);
              wm.position.set(px, 6.2 + flr * 3.8, pz); level188Group.add(wm);
              if (!isLit && (flr + k) % 3 === 0) {
                const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), eyeM);
                e1.position.set(px + (s.rx ? 0 : -0.16), 6.3 + flr * 3.8, pz + (s.rx ? -0.16 : 0));
                const e2 = e1.clone();
                e2.position.set(px + (s.rx ? 0 : 0.16), 6.3 + flr * 3.8, pz + (s.rx ? 0.16 : 0));
                level188Group.add(e1, e2);
              }
            }
          }
        });

        // Interior Hotel Corridor Partition Walls, Benches & Warm Sconce Lights
        [[-31, -28], [31, -28], [-31, 28], [31, 28]].forEach(([px, pz], idx) => {
          const pl = new THREE.PointLight(0xfef3c7, 0.9, 18);
          pl.position.set(px, 3.6, pz); level188Group.add(pl);
          spawnRepoProp(level188Group, 'bench.glb', px, 0, pz, 0.95, idx * (Math.PI / 2), { centerXZ: true });
        });
        const deskMat188 = new THREE.MeshLambertMaterial({ color: 0x475569 });
        [-31, 31].forEach((dx) => {
          const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 1.55), deskMat188);
          dTop.position.set(dx, 0.66, 0); level188Group.add(dTop);
          [[-0.42, -0.66], [0.42, -0.66], [-0.42, 0.66], [0.42, 0.66]].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.08), deskMat188);
            leg.position.set(dx + lx, 0.33, lz); level188Group.add(leg);
          });
          l188Boxes.push({ x: dx, z: 0, halfX: 0.58, halfZ: 0.82, isProp: true });
        });
        loadGlbIntoGroup('crt_pc.glb', level188Group, { x: -31, y: 0.7, z: 0, rotY: Math.PI / 2, targetH: 0.85, centerXZ: true });
        loadGlbIntoGroup('crt_pc.glb', level188Group, { x: 31, y: 0.7, z: 0, rotY: -Math.PI / 2, targetH: 0.85, centerXZ: true });

        // Exit Door inside the far Interior Corridor (unlocked from start)
        const eg = new THREE.Group(); eg.position.set(l188Exit.x, 0, l188Exit.z); eg.rotation.y = l188ExitRotY;
        l188Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 0.4), l188Exit.signMat); sign.position.y = 3.1;
        l188Exit.light = new THREE.PointLight(0x22c55e, 1.9, 14); l188Exit.light.position.set(0, 2.5, 1.2);
        eg.add(sign, l188Exit.light); level188Group.add(eg);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0, rotY: 0, targetH: 2.8, flatZ: true });
        loadGlbIntoGroup('exit_sign.glb', eg, { x: 0, y: 2.9, z: 0.25, rotY: 0, targetH: 0.44 });
      }

      function makeLevelPatternTex(bg, lineCol, accentCol, mode, rep) {
        const c = document.createElement('canvas'); c.width = 256; c.height = 256;
        const g = c.getContext('2d');
        g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
        if (mode === 'wallpaper') {
          g.strokeStyle = lineCol; g.lineWidth = 4;
          for (let x = 16; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
          g.fillStyle = accentCol;
          for (let y = 24; y < 256; y += 64) for (let x = 32; x < 256; x += 64) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); }
        } else if (mode === 'tile') {
          g.strokeStyle = lineCol; g.lineWidth = 3;
          for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
          g.fillStyle = accentCol; g.fillRect(4, 4, 56, 56); g.fillRect(132, 132, 56, 56);
        } else if (mode === 'neon') {
          g.strokeStyle = lineCol; g.lineWidth = 2;
          for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
          g.fillStyle = accentCol; g.fillRect(0, 212, 256, 12); g.fillRect(0, 28, 256, 6);
        } else {
          g.strokeStyle = lineCol; g.lineWidth = 2;
          for (let y = 0; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
          g.fillStyle = accentCol;
          for (let i = 0; i < 40; i++) g.fillRect((i * 73) % 248, (i * 41) % 248, 6, 6);
        }
        const t = new THREE.CanvasTexture(c);
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(rep || 1, rep || 1);
        return t;
      }

      function buildMazeFromGrid(grp, boxes, grid, cellSize, wallH, wallMat, trimMat, lampMat) {
        const rows = grid.length, cols = grid[0].length;
        const halfR = (rows * cellSize) / 2, halfC = (cols * cellSize) / 2;
        const wallCoords = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (grid[r][c] === 1 || grid[r][c] === '#') {
              const wx = c * cellSize - halfC + cellSize / 2;
              const wz = r * cellSize - halfR + cellSize / 2;
              wallCoords.push([wx, wz]);
              boxes.push({ x: wx, z: wz, halfX: cellSize / 2, halfZ: cellSize / 2 });
            }
          }
        }
        if (wallCoords.length > 0) {
          const wInst = new THREE.InstancedMesh(new THREE.BoxGeometry(cellSize, wallH, cellSize), wallMat, wallCoords.length);
          wInst.frustumCulled = false;
          wInst.frustumCulled = false;
          const tInst = new THREE.InstancedMesh(new THREE.BoxGeometry(cellSize + 0.05, 0.18, cellSize + 0.05), trimMat, wallCoords.length);
          tInst.frustumCulled = false;
          tInst.frustumCulled = false;
          const dm = new THREE.Object3D();
          wallCoords.forEach(([wx, wz], idx) => {
            dm.position.set(wx, wallH / 2, wz); dm.updateMatrix(); wInst.setMatrixAt(idx, dm.matrix);
            dm.position.set(wx, 0.09, wz); dm.updateMatrix(); tInst.setMatrixAt(idx, dm.matrix);
          });
          wInst.instanceMatrix.needsUpdate = true; tInst.instanceMatrix.needsUpdate = true;
          grp.add(wInst, tInst);
        }
        if (lampMat) {
          const lamps = [];
          for (let r = 1; r < rows - 1; r += 2) for (let c = 1; c < cols - 1; c += 2) {
            if (grid[r][c] === 0 || grid[r][c] === '.') lamps.push([c * cellSize - halfC + cellSize / 2, r * cellSize - halfR + cellSize / 2]);
          }
          if (lamps.length > 0) {
            const lInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.08, 1.6), lampMat, lamps.length);
            lInst.frustumCulled = false;
            lInst.frustumCulled = false;
            const dm = new THREE.Object3D();
            lamps.forEach(([lx, lz], idx) => { dm.position.set(lx, wallH - 0.05, lz); dm.updateMatrix(); lInst.setMatrixAt(idx, dm.matrix); });
            lInst.instanceMatrix.needsUpdate = true; grp.add(lInst);
          }
        }
      }

      let l974Spawn = new THREE.Vector3(0, 1.65, 16), l974MonsterSpawn = new THREE.Vector3(0, 0, -14);
      const l974Items = [], l974Exit = { x: 0, z: -26.5, unlocked: true, signMat: null, light: null };
      function buildLevel974() {
        l974Boxes.length = 0; l974Items.length = 0;
        const W974 = 498, H974 = 4.4, C974 = 6.0;

        const l974FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#fce7f3'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#fbcfe8'; ctx.lineWidth = 4; for (let i = 0; i <= w; i += 64) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
        }, 72, 72, ZULMAT_BIOME_B64.kitty_floor);
        const l974WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#f9a8d4'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.22)'; for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 24, h); ctx.fillStyle = '#fdf2f8'; ctx.fillRect(0, h - 32, w, 32);
        }, 2, 1, ZULMAT_BIOME_B64.kitty_wall);

        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W974, W974), new THREE.MeshLambertMaterial({ map: l974FloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level974Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W974, W974), new THREE.MeshLambertMaterial({ map: l974FloorTex, color: 0xfdf2f8 }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H974; level974Group.add(cl);

        const pinkWall = new THREE.MeshLambertMaterial({ map: l974WallTex });
        const trimWall = new THREE.MeshLambertMaterial({ color: 0xdb2777 });
        const lamp974 = new THREE.MeshBasicMaterial({ color: 0xfef08a });

        // 83x83 = 498m x 498m Pastel Mansion Maze with Carved Bedrooms & Lounges!
        const maze = generateWindingMaze(83, 83, 0.24, 4);
        // Carve main central living hall + 8 furnished room chambers across the 500x500m mansion
        const roomCenters = [
          [41, 41], [21, 21], [61, 21], [21, 61], [61, 61], [41, 15], [41, 67], [15, 41], [67, 41]
        ];
        roomCenters.forEach(([rr, cc]) => {
          for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
            if (maze[rr + dr] && maze[rr + dr][cc + dc] !== undefined) maze[rr + dr][cc + dc] = 0;
          }
        });
        for (let k = 1; k < 82; k++) maze[k][41] = 0;

        buildMazeFromGrid(level974Group, l974Boxes, maze, C974, H974, pinkWall, trimWall, lamp974);
        l974Spawn.set(0, 1.65, 10);

        const exChoices974 = [[0, -234], [-120, -120], [120, -120], [-156, 0], [156, 0]]; // All inside carved roomCenters
        const chEx974 = exChoices974[Math.floor(Math.random() * exChoices974.length)];
        l974Exit.x = chEx974[0]; l974Exit.z = chEx974[1];

        // Furnish all 9 Mansion Rooms with Beds, Bookshelves, Cabinets, Sofas & Interior Doors!
        roomCenters.forEach(([rr, cc], idx) => {
          const rx = (cc - 41) * C974;
          const rz = (rr - 41) * C974;
          spawnRepoProp(level974Group, 'hotel_bed.glb', rx - 6, 0, rz - 4, 2.55, idx * 0.8, { centerXZ: true });
          loadGlbIntoGroup('bookshelf.glb', level974Group, { x: rx + 6, y: 0, z: rz - 4, rotY: -Math.PI / 2, targetH: 2.5 });
          loadGlbIntoGroup('sink_cabinet.glb', level974Group, { x: rx + 6, y: 0, z: rz + 5, rotY: -Math.PI / 2, targetH: 1.05 });
          loadGlbIntoGroup('door.glb', level974Group, { x: rx, y: 0, z: rz - 11.5, rotY: 0, targetH: 2.8, flatZ: true });
          if (idx < 4) {
            spawnGltfProp(level974Group, 'GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb', rx - 5, 0, rz + 5, 1.0, Math.PI / 2);
          }
        });

        const eg = new THREE.Group(); eg.position.set(l974Exit.x, 0, l974Exit.z);
        l974Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const sign = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 0.35), trimWall); sign.position.y = 3.1;
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), l974Exit.signMat); dot.position.set(0, 3.1, 0.25);
        l974Exit.light = new THREE.PointLight(0x22c55e, 1.9, 14); l974Exit.light.position.set(0, 2.5, 1.2);
        eg.add(sign, dot, l974Exit.light); level974Group.add(eg);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0, rotY: 0, targetH: 2.8, flatZ: true });
      }

      let l3999Spawn = new THREE.Vector3(0, 1.65, 22);
      const l3999Tasks = [], l3999Exit = { x: 0, z: -26, unlocked: true, signMat: null, light: null };
      function buildLevel3999() {
        l3999Boxes.length = 0; l3999Tasks.length = 0;
        const W3999 = 168, H3999 = 5.4, C3999 = 8.0;

        const l3999FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#090d1f'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(56,189,248,0.28)'; ctx.lineWidth = 2;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        }, 22, 22, ZULMAT_BIOME_B64.arcade_floor);
        const l3999WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#1e1b4b'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 4;
          for (let y = 64; y < h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          ctx.strokeStyle = 'rgba(192,132,252,0.3)';
          for (let x = 64; x < w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 2, 1, ZULMAT_BIOME_B64.arcade_wall);
        const l3999CeilTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, w, h);
        }, 22, 22, ZULMAT_BIOME_B64.arcade_wall);

        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W3999, W3999), new THREE.MeshLambertMaterial({ map: l3999FloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level3999Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W3999, W3999), new THREE.MeshLambertMaterial({ map: l3999CeilTex, color: 0x312e81 }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H3999; level3999Group.add(cl);

        const wallM = new THREE.MeshLambertMaterial({ map: l3999WallTex });
        const trimM = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        const lampM = new THREE.MeshBasicMaterial({ color: 0xe879f9 });
        const maze = generateWindingMaze(21, 21, 0.28, 3);
        for (let r = 8; r <= 12; r++) for (let c = 8; c <= 12; c++) maze[r][c] = 0;
        for (let k = 1; k < 20; k++) maze[k][10] = 0;
        buildMazeFromGrid(level3999Group, l3999Boxes, maze, C3999, H3999, wallM, trimM, lampM);

        l3999Spawn.set(0, 1.65, 16); l3999Exit.x = 0; l3999Exit.z = -75.8;
        [-12, 0, 12].forEach((nx) => {
          const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 144), new THREE.MeshBasicMaterial({ color: nx === 0 ? 0x38bdf8 : 0xe879f9 }));
          strip.rotation.x = -Math.PI / 2; strip.position.set(nx, 0.03, 0); level3999Group.add(strip);
        });
        [[-14, -10], [-14, 6], [14, -10], [14, 6], [-56, 48], [56, -48]].forEach(([vx, vz]) => {
          loadGlbIntoGroup('vending_machine.glb', level3999Group, { x: vx, y: 0, z: vz, rotY: vx < 0 ? Math.PI / 2 : -Math.PI / 2, targetH: 2.2 });
          l3999Boxes.push({ x: vx, z: vz, half: 0.9 });
        });
        const arcCoords = [[-12, 14], [12, 14], [-12, 0], [12, 0], [-12, -14], [12, -14], [-48, -48], [48, -48], [-48, 48], [48, 48]];
        arcCoords.forEach(([tx, tz], idx) => {
          const pt = new THREE.PointLight(idx % 2 === 0 ? 0x38bdf8 : 0xe879f9, 1.4, 12); pt.position.set(tx, 1.8, tz);
          level3999Group.add(pt);
          loadGlbIntoGroup('arcade_machine.glb', level3999Group, { x: tx, y: 0, z: tz, rotY: tx < 0 ? Math.PI / 2 : -Math.PI / 2, targetH: 2.05 });
        });

        const eg = new THREE.Group(); eg.position.set(l3999Exit.x, 0, l3999Exit.z);
        l3999Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const portal = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 0.3), l3999Exit.signMat); portal.position.y = 1.8;
        l3999Exit.light = new THREE.PointLight(0x22c55e, 2.0, 16); l3999Exit.light.position.set(0, 2.4, 1.5);
        eg.add(portal, l3999Exit.light); level3999Group.add(eg);
        loadGlbIntoGroup('double_door.glb', eg, { x: 0, y: 0, z: 0.25, rotY: 0, targetH: 3.1, flatZ: true });
      }

      // LEVEL 33 (Infinite Mall), LEVEL 36 (Timeless Airport)
      let l33Spawn = new THREE.Vector3(0, 1.65, 22), l33MonsterSpawn = new THREE.Vector3(-18, 0, -18);
      const l33Nodes = [], l33Exit = { x: 0, z: -34, unlocked: true, signMat: null, light: null };
      function buildLevel33() {
        l33Boxes.length = 0; l33Nodes.length = 0;
        const W = 344, H = 5.4, C33 = 8.0;

        const l33FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
          for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
            ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? '#3b4a5e' : '#293548';
            ctx.fillRect(x, y, 64, 64);
            ctx.strokeRect(x, y, 64, 64);
          }
        }, 44, 44, ZULMAT_BIOME_B64.mall_floor);
        const l33WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#334155'; ctx.fillRect(0, h - 48, w, 48);
          ctx.fillStyle = '#2dd4bf'; ctx.fillRect(0, Math.floor(h * 0.48), w, 10);
          ctx.strokeStyle = 'rgba(15,23,42,0.45)'; ctx.lineWidth = 3;
          for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 2, 1, ZULMAT_BIOME_B64.mall_wall);
        const l33CeilTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
        }, 44, 44, ZULMAT_BIOME_B64.mall_wall);

        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshLambertMaterial({ map: l33FloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level33Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshLambertMaterial({ map: l33CeilTex, color: 0x64748b }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; level33Group.add(cl);

        const wallM = new THREE.MeshLambertMaterial({ map: l33WallTex });
        const trimM = new THREE.MeshLambertMaterial({ color: 0x0f172a });
        const lampM = new THREE.MeshBasicMaterial({ color: 0x99f6e4 });
        const maze = generateWindingMaze(43, 43, 0.25, 4);
        for (let r = 19; r <= 23; r++) for (let c = 19; c <= 23; c++) maze[r][c] = 0;
        for (let k = 1; k < 42; k++) maze[k][21] = 0;
        buildMazeFromGrid(level33Group, l33Boxes, maze, C33, H, wallM, trimM, lampM);

        l33Spawn.set(0, 1.65, 16); l33Exit.x = 0; l33Exit.z = -163.8;
        [[-12, -8], [12, -8], [-12, 10], [12, 10], [-64, -56], [64, 56], [-112, 96], [112, -96]].forEach(([sx, sz]) => {
          loadGlbIntoGroup('shelf.glb', level33Group, { x: sx, y: 0, z: sz + 1.8, rotY: 0, targetH: 1.9 });
          loadGlbIntoGroup('vending_machine.glb', level33Group, { x: sx + 3.5, y: 0, z: sz + 1.8, rotY: 0, targetH: 2.1 });
        });
        [[-6, 12], [7, 4], [-8, -14], [9, -12], [-48, 48], [48, -48]].forEach(([cx, cz], idx) => {
          loadGlbIntoGroup('shopping_cart.glb', level33Group, { x: cx, y: 0, z: cz, rotY: idx * 1.1, targetH: 1.05 });
        });
        [[0, 6], [0, -6]].forEach(([bx, bz]) => {
          loadGlbIntoGroup('bench.glb', level33Group, { x: bx, y: 0, z: bz, rotY: Math.PI / 2, targetH: 0.95 });
        });

        const eg = new THREE.Group(); eg.position.set(l33Exit.x, 0, l33Exit.z);
        l33Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.35), l33Exit.signMat); s.position.y = 3.2;
        l33Exit.light = new THREE.PointLight(0x22c55e, 1.8, 14); l33Exit.light.position.set(0, 2.5, 1.2);
        eg.add(s, l33Exit.light); level33Group.add(eg);
        loadGlbIntoGroup('double_door.glb', eg, { x: 0, y: 0, z: 0.2, rotY: 0, targetH: 2.9, flatZ: true });


      }

      let l36Spawn = new THREE.Vector3(0, 1.65, 22), l36MonsterSpawn = new THREE.Vector3(16, 0, -16);
      const l36Tickets = [], l36Exit = { x: 0, z: -35, unlocked: true, signMat: null, light: null };
      function buildLevel36() {
        l36Boxes.length = 0; l36Tickets.length = 0;
        const W = 344, H = 5.8, C36 = 8.0;

        const l36FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
          for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
            ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? 'rgba(148,163,184,0.06)' : 'rgba(15,23,42,0.16)';
            ctx.fillRect(x + 2, y + 2, 60, 60);
          }
        }, 44, 44, '__ZHD__:hd_052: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');
        const l36WallTex = makeL9Tex((ctx, w, h) => {
          const g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, '#334155'); g.addColorStop(0.75, '#273548'); g.addColorStop(1, '#1e293b');
          ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(15,23,42,0.55)'; ctx.lineWidth = 4;
          for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
          ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, Math.floor(h * 0.44), w, 14);
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, h - 34, w, 34);
          ctx.strokeStyle = 'rgba(148,163,184,0.18)'; ctx.lineWidth = 2;
          ctx.strokeRect(10, 18, w - 20, h - 64);
        }, 2, 1, '__ZHD__:hd_053:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAgUBAwQABv/EAC0QAAEDAgQEBgIDAQAAAAAAAAIAAQMRkQQSUqEhIjEyE0FCUWOSBWIUM4FD/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AafwFD4FN8kvxbqHCX4t1pghmwzgohw2d0yxQSefh7ocLHJXh4e6DO2BdT/BdNWCX4t1OSX4t0CcsC9Eox0Dxu69aYS0f+rdef/JAeZ65P8qg8+bPVQLPVXmL18kIi9fJRW3BQubsnIYF6LH+MA8zUyf7VehjCWjf1bqotaUNY/ZlzyhrH7MoYAp2D9WUOAaB+rIMuJkB/WN2Q4eQG9Y3ZWTANOwbMq4hGvaNkGwZg1j9mReMGsfsyARCnYNmRZQ0DZkASTBlfnH7MkWPISd6EN08MAp2DZkqxwNxoLWQIJKV6tdQDNXq11bKzZn4MgjHm6Mim/49xF25hunkUwUbnH7MkuAjbhytZOYwCnYNmREMU1Ose65ym+PdVtKFO8bsueUNY3QBKUvn4e6CN5a/8910so6xugCQdY3QaxKX490Wab491S0oaxuyLxQ1jdARFL7x7pdjXOj1ybrc8oU7xuyXYyQX9Q3UCiXNV+IoY618kUpNXq10AE1erXRTjBEfCmTdNQKX490mwUgt6mumoShTvG7IgGYado2XcukbKhjk/TdTmk/TdAZ5dI2Qjlr2jZATye4boWeRvMN0GpsukbIuXSNlmzSto3U55P03QXEw6RsywYunGjNZaHKT9N1ixOd/MN0C6WlejIA69GVkkZV7hs6AYyr1GzoplhKcODWTIWGnaNkqw7GNOI7rcJSe4boOYx1NdS8g6huq2YfZrKeXS1kQTmGoboWMdQ3UFTSNkLZfMWsgtYx1DdTnHUN1TQdLWU8ulrID8QdTXWXEGPHma6v5dLWWeans1kGMyH3a6ECavVrqTp7NZCNK9GsitsJDw5mutYmOprrDEzezWWsWbS1kHMx+4brqH7hupqod0QL528w3UMRvo3UGSESQW0kfzCzqcsnuG65nRVQA4nTqG6yz52bqO62OXBYcSbcUVjOQq9GUDKVejIDJqqBJqoN8BET+ndbRY6dQ3WDDEyYi/BB//9k=');
        const l36CeilTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        }, 44, 44, '__ZHD__:hd_054:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAgUBAwQABv/EAC0QAAEDAgQEBgIDAQAAAAAAAAIAAQMRkQQSUqEhIjEyE0FCUWOSBWIUM4FD/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AafwFD4FN8kvxbqHCX4t1pghmwzgohw2d0yxQSefh7ocLHJXh4e6DO2BdT/BdNWCX4t1OSX4t0CcsC9Eox0Dxu69aYS0f+rdef/JAeZ65P8qg8+bPVQLPVXmL18kIi9fJRW3BQubsnIYF6LH+MA8zUyf7VehjCWjf1bqotaUNY/ZlzyhrH7MoYAp2D9WUOAaB+rIMuJkB/WN2Q4eQG9Y3ZWTANOwbMq4hGvaNkGwZg1j9mReMGsfsyARCnYNmRZQ0DZkASTBlfnH7MkWPISd6EN08MAp2DZkqxwNxoLWQIJKV6tdQDNXq11bKzZn4MgjHm6Mim/49xF25hunkUwUbnH7MkuAjbhytZOYwCnYNmREMU1Ose65ym+PdVtKFO8bsueUNY3QBKUvn4e6CN5a/8910so6xugCQdY3QaxKX490Wab491S0oaxuyLxQ1jdARFL7x7pdjXOj1ybrc8oU7xuyXYyQX9Q3UCiXNV+IoY618kUpNXq10AE1erXRTjBEfCmTdNQKX490mwUgt6mumoShTvG7IgGYado2XcukbKhjk/TdTmk/TdAZ5dI2Qjlr2jZATye4boWeRvMN0GpsukbIuXSNlmzSto3U55P03QXEw6RsywYunGjNZaHKT9N1ixOd/MN0C6WlejIA69GVkkZV7hs6AYyr1GzoplhKcODWTIWGnaNkqw7GNOI7rcJSe4boOYx1NdS8g6huq2YfZrKeXS1kQTmGoboWMdQ3UFTSNkLZfMWsgtYx1DdTnHUN1TQdLWU8ulrID8QdTXWXEGPHma6v5dLWWeans1kGMyH3a6ECavVrqTp7NZCNK9GsitsJDw5mutYmOprrDEzezWWsWbS1kHMx+4brqH7hupqod0QL528w3UMRvo3UGSESQW0kfzCzqcsnuG65nRVQA4nTqG6yz52bqO62OXBYcSbcUVjOQq9GUDKVejIDJqqBJqoN8BET+ndbRY6dQ3WDDEyYi/BB//9k=');

        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshLambertMaterial({ map: l36FloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level36Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshLambertMaterial({ map: l36CeilTex, color: 0x475569 }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; level36Group.add(cl);

        const wallM = new THREE.MeshLambertMaterial({ map: l36WallTex });
        const trimM = new THREE.MeshLambertMaterial({ color: 0x0f172a });
        const lampM = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
        const maze = generateWindingMaze(43, 43, 0.25, 4);
        for (let r = 18; r <= 24; r++) for (let c = 18; c <= 24; c++) maze[r][c] = 0;
        for (let k = 1; k < 42; k++) maze[k][21] = 0;
        buildMazeFromGrid(level36Group, l36Boxes, maze, C36, H, wallM, trimM, lampM);

        l36Spawn.set(0, 1.65, 18); l36Exit.x = 0; l36Exit.z = -163.8;
        [[-10, 0], [10, 0], [-10, -14], [10, -14], [-56, 48], [56, -48]].forEach(([px, pz]) => {
          loadGlbIntoGroup('cabinet.glb', level36Group, { x: px + 2.4, y: 0, z: pz, rotY: 0, targetH: 1.05 });
        });
        [[-14, 6], [-14, 12], [14, 6], [14, 12], [-56, -48], [56, 48]].forEach(([bx, bz]) => {
          loadGlbIntoGroup('bench.glb', level36Group, { x: bx, y: 0, z: bz, rotY: bx < 0 ? Math.PI / 2 : -Math.PI / 2, targetH: 0.95 });
        });
        loadGlbIntoGroup('airplane.glb', level36Group, { x: 0, y: 0, z: -18, rotY: Math.PI / 4, targetH: 4.8 });
        loadGlbIntoGroup('airplane.glb', level36Group, { x: -16, y: 0, z: -4, rotY: -Math.PI / 6, targetH: 4.5 });
        loadGlbIntoGroup('airplane.glb', level36Group, { x: 16, y: 0, z: -4, rotY: Math.PI / 3, targetH: 4.5 });

        const eg = new THREE.Group(); eg.position.set(l36Exit.x, 0, l36Exit.z);
        l36Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.35), l36Exit.signMat); s.position.y = 3.2;
        l36Exit.light = new THREE.PointLight(0x22c55e, 1.8, 14); l36Exit.light.position.set(0, 2.5, 1.2);
        eg.add(s, l36Exit.light); level36Group.add(eg);
        loadGlbIntoGroup('metal_door.glb', eg, { x: 0, y: 0, z: 0.1, rotY: 0, targetH: 2.8, flatZ: true });
      }

      let lShadySpawn = new THREE.Vector3(0, 1.65, 0), lShadyMonsterSpawn = new THREE.Vector3(20, 0, 20);
      const lShadyOpenCells = [], lShadyAnomalies = [], lShadyExit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };
      function buildLevelShady() {
        lShadyAnomalies.length = 0; lShadyBoxes.length = 0; lShadyOpenCells.length = 0;
        const CELL = 8.0, H = 4.2;
        const maze = generateWindingMaze(101, 101, 0.22, 4);
        const rows = maze.length, cols = maze[0].length;

        const lShadyWallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#52525b'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = 4;
          for (let y = 0; y < h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          for (let x = 0; x < w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        }, 2, 1, ZULMAT_BIOME_B64.shady_wall);
        const lShadyFloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#27272a'; ctx.lineWidth = 3; for (let i = 0; i <= w; i += 64) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
        }, cols, rows, ZULMAT_BIOME_B64.shady_floor);
        const lShadyCeilTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#09090b'; ctx.fillRect(0, 0, w, h);
        }, cols, rows, ZULMAT_BIOME_B64.shady_floor);

        const greyMat = new THREE.MeshLambertMaterial({ map: lShadyWallTex, color: 0xa1a1aa });
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL, rows * CELL), new THREE.MeshLambertMaterial({ map: lShadyFloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; levelShadyGroup.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL, rows * CELL), new THREE.MeshLambertMaterial({ map: lShadyCeilTex, color: 0x52525b }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; levelShadyGroup.add(cl);

        const wGeo = new THREE.BoxGeometry(CELL, H, CELL);
        const wPosS = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - cols / 2 + 0.5) * CELL, z = (r - rows / 2 + 0.5) * CELL;
            if (maze[r][c] === '#') {
              wPosS.push({ x, z });
              lShadyBoxes.push({ x, z, half: CELL / 2 });
            } else lShadyOpenCells.push({ x, z });
          }
        }
        const instS = new THREE.InstancedMesh(wGeo, greyMat, wPosS.length);
        instS.frustumCulled = false;
        instS.frustumCulled = false;
        const dmS = new THREE.Object3D();
        wPosS.forEach((p, idx) => { dmS.position.set(p.x, H / 2, p.z); dmS.updateMatrix(); instS.setMatrixAt(idx, dmS.matrix); });
        instS.instanceMatrix.needsUpdate = true; levelShadyGroup.add(instS);

        const sp = lShadyOpenCells[1] || { x: 0, z: 0 }; lShadySpawn.set(sp.x, 1.65, sp.z);
        const ms = lShadyOpenCells[Math.floor(lShadyOpenCells.length * 0.75)] || { x: 18, z: 18 }; lShadyMonsterSpawn.set(ms.x, 0, ms.z);

        // Eerie Monochrome Corridor Benches & Dim Lamps
        const stepS = Math.max(14, Math.floor(lShadyOpenCells.length / 18));
        for (let i = 10; i < lShadyOpenCells.length - 10; i += stepS) {
          const cell = lShadyOpenCells[i];
          if (Math.hypot(cell.x - sp.x, cell.z - sp.z) < 12) continue;
          if (i % 2 === 0) {
            spawnRepoProp(levelShadyGroup, 'bench.glb', cell.x, 0, cell.z, 0.9, (i % 4) * (Math.PI / 2), { centerXZ: true });
          } else {
            const pt = new THREE.PointLight(0xd4d4d8, 0.75, 13);
            pt.position.set(cell.x, 3.6, cell.z);
            levelShadyGroup.add(pt);
          }
        }

        const ex = pickRandomFarExitCell(lShadyOpenCells, lShadySpawn);
        lShadyExit.x = ex.x; lShadyExit.z = ex.z;
        const eg = new THREE.Group(); eg.position.set(ex.x, 0, ex.z);
        lShadyExit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 0.35), lShadyExit.signMat); s.position.y = 3.0;
        lShadyExit.light = new THREE.PointLight(0x22c55e, 1.8, 14); lShadyExit.light.position.set(0, 2.4, 1.2);
        eg.add(s, lShadyExit.light); levelShadyGroup.add(eg); snapExitToWall(eg, lShadyExit, lShadyBoxes);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0.1, rotY: 0, targetH: 2.75, flatZ: true });
      }

      // ============================================================
      // LEVELS 14, 15, 22, 46, MANILA ROOM & MIRROR LABYRINTH (800m x 800m)
      // ============================================================
      let l14Spawn = new THREE.Vector3(0, 1.65, 28), l14MonsterSpawn = new THREE.Vector3(-24, 0, -24);
      const l14Nodes = [], l14Exit = { x: 0, z: -48, unlocked: true, signMat: null, light: null };
      function buildLevel14() {
        l14Boxes.length = 0; l14Nodes.length = 0;

        // Randomize far Exit Gate among 3 deep crimson ruin sanctums
        const exChoices14 = [[0, -96], [-78, -82], [78, -82]];
        const chEx14 = exChoices14[Math.floor(Math.random() * exChoices14.length)];
        l14Exit.x = chEx14[0]; l14Exit.z = chEx14[1];

        // 1. Seamless Crimson Forest Floor & Weathered Crimson Stone Textures
        const l14GroundTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#26080b'; ctx.fillRect(0, 0, w, h);
        }, 54, 54, ZULMAT_BIOME_B64.forest_ground);
        const l14StoneTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#3b1218'; ctx.fillRect(0, 0, w, h);
        }, 2, 1.5, ZULMAT_BIOME_B64.forest_stone);
        const l14PathTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#2d0d12'; ctx.fillRect(0, 0, w, h);
        }, 2, 24, ZULMAT_BIOME_B64.forest_stone);

        // Ground (800x800m)
        const fl = new THREE.Mesh(
          new THREE.PlaneGeometry(800, 800),
          new THREE.MeshLambertMaterial({ map: l14GroundTex })
        );
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level14Group.add(fl);

        // Outer Boundary Stone Walls (±115m)
        const stoneMat = new THREE.MeshLambertMaterial({ map: l14StoneTex });
        [[0, -115, 232, 1.8], [0, 115, 232, 1.8], [-115, 0, 1.8, 232], [115, 0, 1.8, 232]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 4.4, d), stoneMat);
          m.position.set(x, 2.2, z); level14Group.add(m);
          l14Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Crimson Stone Courtyard Paths
        const pathMat14 = new THREE.MeshLambertMaterial({ map: l14PathTex, color: 0x9ca3af });
        [[0, -24, 7.2, 160], [0, -24, 160, 6.4]].forEach(([px, pz, pw, pd]) => {
          const pm = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), pathMat14);
          pm.rotation.x = -Math.PI / 2; pm.position.set(px, 0.03, pz); level14Group.add(pm);
        });

        // Ancient Crimson Stone Ruin Labyrinth Walls & Pillars
        const ruinSegs = [
          [-24, 24, 24, 1.8, 4.2], [24, 24, 24, 1.8, 4.2],
          [-48, -10, 1.8, 34, 4.4], [48, -10, 1.8, 34, 4.4],
          [-26, -48, 28, 1.8, 4.0], [26, -48, 28, 1.8, 4.0],
          [-68, 42, 26, 1.8, 3.8], [68, 42, 26, 1.8, 3.8],
          [-78, -36, 1.8, 32, 4.2], [78, -36, 1.8, 32, 4.2],
          [-36, -78, 30, 1.8, 4.4], [36, -78, 30, 1.8, 4.4]
        ];
        ruinSegs.forEach(([rx, rz, rw, rd, rh]) => {
          const rm = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), stoneMat);
          rm.position.set(rx, rh / 2, rz); level14Group.add(rm);
          l14Boxes.push({ x: rx, z: rz, halfX: rw / 2, halfZ: rd / 2 });
        });

        // Grand Crimson Stone Arches along the main path
        [-16, -38, -62, -82].forEach((az) => {
          const pL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 6.0, 2.4), stoneMat);
          pL.position.set(-7.2, 3.0, az); level14Group.add(pL);
          l14Boxes.push({ x: -7.2, z: az, half: 1.25 });
          const pR = new THREE.Mesh(new THREE.BoxGeometry(2.4, 6.0, 2.4), stoneMat);
          pR.position.set(7.2, 3.0, az); level14Group.add(pR);
          l14Boxes.push({ x: 7.2, z: az, half: 1.25 });
          const archTop = new THREE.Mesh(new THREE.BoxGeometry(16.8, 1.6, 2.5), stoneMat);
          archTop.position.set(0, 6.2, az); level14Group.add(archTop);
        });

        // Real 3D Crimson Maple Forest (autumn_maple.glb) + Trunk Colliders
        const maplePts = [
          [-16, 14, 9.5], [18, 12, 10.2], [-34, 8, 8.8], [34, -8, 10.8],
          [-18, -28, 9.2], [20, -32, 10.0], [-58, 16, 11.0], [58, 18, 9.6],
          [-62, -16, 10.4], [62, -18, 9.4], [-32, -62, 10.6], [32, -64, 9.8],
          [-88, 62, 11.2], [88, 60, 10.5], [-88, -62, 10.0], [88, -60, 11.0],
          [-14, 58, 9.4], [16, 56, 10.2], [-56, 74, 10.8], [56, 74, 9.6]
        ];
        maplePts.forEach(([tx, tz, th], ti) => {
          spawnRepoProp(level14Group, 'autumn_maple.glb', tx, 0, tz, th, ti * 1.15, { centerXZ: true });
          l14Boxes.push({ x: tx, z: tz, half: 0.9 });
        });

        // Eerie Hospital Beds scattered in the crimson ruins (hospital_bed.glb)
        [[-12, 10, 0.4], [14, -26, -0.5], [-36, -14, 1.1], [38, 22, -0.8]].forEach(([bx, bz, ry]) => {
          spawnRepoProp(level14Group, 'hospital_bed.glb', bx, 0, bz, 2.15, ry, { centerXZ: true, useMaxDim: true });
        });

        // Crimson Sanctuary Exit Gate (unlocked from start)
        const eg = new THREE.Group(); eg.position.set(l14Exit.x, 0, l14Exit.z);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 1.0), stoneMat);
        frame.position.y = 2.2; eg.add(frame);
        l14Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.1), l14Exit.signMat); s.position.y = 3.6;
        l14Exit.light = new THREE.PointLight(0x22c55e, 2.0, 20); l14Exit.light.position.set(0, 2.8, 1.5);
        eg.add(s, l14Exit.light); level14Group.add(eg);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0.55, rotY: 0, targetH: 2.8, flatZ: true });
        loadGlbIntoGroup('exit_sign.glb', eg, { x: 0, y: 3.1, z: 0.65, rotY: 0, targetH: 0.44 });
      }

      let l15Spawn = new THREE.Vector3(0, 1.65, 0), l15MonsterSpawn = new THREE.Vector3(24, 0, 24);
      const l15OpenCells = [], l15Cores = [], l15Exit = { x: 0, z: 0, unlocked: true, signMat: null, light: null };

      const ZULMAT_BIOME_B64 = {
        scifi_wall: '__ZHD__:hd_055:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAQAG/8QANBAAAgECBAMFBgcAAwAAAAAAAQIAAxESITFRBEFxE2GBocEUIjJSkdEFI0JDU7HwM7Lh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAGhEBAQEBAQEBAAAAAAAAAAAAAAERITECQf/aAAwDAQACEQMRAD8A9l7O+0VWolcNxzjvaG2ac7X958gN5pi1BxNLE6dwPpM4anhd7bD1lTKScdQhcslJzA74C+691IbkVEqZzBUKJYNYXzjvZ32grdT2lI6+catckZkjwkXQezvtFVqbJhvkbyhqxGhJ8Io3J7SrmeSwakq0yKpA7odFGDjvvDa2MlmGI690dTAIGAjENBvKZwNCm5xW5GM7GptCUlSWUHPUc5ntDbNIShGI/u0vP7zaYJdizK2AgLbQE85gWp8lLzmU74C2WJjcgaZQQdQDb6xIAvpGMwYXESSb2HiYU0DMlXVTfMHQ98IX/lpf7xikJ/QqkDUtGDH8lL6H7QlacQ/dpef3iwxxupZSbCxXkCdIRx/JT+h+0U+JXxMqgEADDuDCQVgDYR6WIsZMDc3EarYRcw0ZUJCowIDFsJJ05wSW/lpf7xgufyrtkVOLfObhqED3KQ+sJREKRkLRLKyMWXMakb98aDNHxeEF4Q2FsyAYKribCMgBckRfaAEi4yJ5xvDkFqljfJfWC+G7KoAt5Q1VRrnApn4usO8GOZVOmUDdHF7784d4FTl1gwhkwPY5g5gnXxmhlXO2njO4g2ZOjek2g11fqIJ4JQz2JBHdtHAKNRecfibrMvBA3mg5+EW1RBo1/AyWtXa5ANicj3f+wW6HEMRta1zH8MfffovrIwwvHUquBr2uDkRvBfFtM5N1hxB5VKRuD5w1qKdbr1EGjvAqHTrOaoo0u3QQRzqVDYDyg0viT76dG9JvDn3H6iJqVDUfFawGQE7Eaasw0tmN5SeLz8TdZkG+Je0Q3HMTg6EZtbwkJeJG4yqP0r5yLGS7Akb3HeZW3D1SfjUfWTVaD0nxNYqQACN5UjQYamIvNx2kaPXiGpPZStmBJB5m8YOLqfIvnJFVqlVAtgTcZ8ufpKxwla3xr5yxn6b7XU+RfOLes1Ui5FhyEZ7JW/kXzi34d6TDFYHkw06QkGohVAposLjMbwaP5gDEWHIStKY2H0kbKVmRjYhW530MJq9QD9sxjD9IAJG+ggNTcjJaY+v2lZramE5BbGLyIKuLg8jCc3aLfQf7lIuIuIpdi4tmp0JiL7C/QSv8Quezt3+k78OAx1CRmALecqbxvD0CpDN/yf8AWXphAzXFEUtD1jRIuDbCRktpgGJSji4MwQlIDC8FnE1AWW2xP9mWKToutrk7CR02wkg7n+5VSqDGT3AQfg8JJwIM+fdC7PCuYvOoVQuPLVox6wK6QuP/2Q==',
        scifi_floor: '__ZHD__:hd_056:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAgMEAQAFBv/EADMQAAEDAgIGCQMFAQAAAAAAAAEAAhEDIRIxQVFhgZHRBBMiIzJScbHhQnLBM2KSofHw/8QAFwEBAQEBAAAAAAAAAAAAAAAAAAECA//EABYRAQEBAAAAAAAAAAAAAAAAAAABEf/aAAwDAQACEQMRAD8A+dq2cYyQTdFV8RS9IXVyOnun/ePYoAbhcT3bhpLwY3FC3QgLSjaAlgXTmBA2nTBVTKI1IKQVtOIlajFpNOiC02+glOdRAost9M/2Eyjh6syQO7OZ9U+oAKLJzwC28IiV1ARko+lMYymYzXqVHNwC4y1ryumGQUpEDzTk9t/Ac0slkWc+doHNc4GUEGVh0ZpRNJm+S4zOxZeUDGnamsO3+0tuGLteT6/CYzB5H8fhVFFONJbxVbAyCZp2GtTUzT8h4/CqbUYBZrd/+Ks1RSFB/Ri52EuLTMuVvW0upZL2SGiDItZQEt6p1mzhNoFrJFSrTdRAGG4GQVRRVbSDf1GzpgnmvN6QafnO4fKc90ADsWGpR1jOrcpViRxvmsAMhEBJRtbdZbCRdFh7DT+4/hFhR4e7Z6n8KoRfWUTSZzRlhlDBBRVlG4VIfAhRteGNibrutVZxUxwFF50xE8Ut9Sw+0JIqdy/15peOYvoQw99QzmparidK5z0pzpUXGsEp7WpdMKlgQrGsmfRH1fdM/wC1ImRhNx4SmugUmg+UW3hVNK6mdC57QxhtdVSIFwpekHNVHnuJBXB9wufMpd5yWWz8XdP+4flAHXCwuApuGkuHsUDTceqgIuuUMrLybFaAZFigczaRvT2xE9niktwD6XcRyTmlgFm8f8VQ5gpmkScMkHSqWuYabZLfDrCmtgNhkhL6bqYAw5DQqyeW0w3xjcflT1TT854fKwusLN3BJedgRQuLPM/gOaW4siznn1A5rCChwnao0G5Oxa0mb5LSDNslkFQbiOsrQTOZRBrYu187D8LQKc+Gp/IckHMJCc1yRGErQ66opa6KTztj3Q4hb0QT3T/uHsUAciGuffNLc5ASZXXKKwzrXBpkJjWSmtpEnJAgtzR4OwDGnkqG0CWkxolO6gim2232TE155aUBBGkr0XdHMZKWrRc0TCYa/9k=',
        scifi_ceil: '__ZHD__:hd_057:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQMEAgUA/8QALxAAAgECBgAEBQQDAQAAAAAAAQIDABEEEiExQVFSYYGREyJxkqEFFDLBFUKxM//EABYBAQEBAAAAAAAAAAAAAAAAAAABAv/EABYRAQEBAAAAAAAAAAAAAAAAAAARAf/aAAwDAQACEQMRAD8A7pwbdfmmw4TKeSTxVeR/CR6UHkVBucvluTVQJYlYEHa4/ApUMYyi3BIoiQtckHbQW2pccmW+n1B5qoxNhM5vqD1S1wTW1X81ejh13up2PINayt0faornnBtwPzT8PhAhubk9VUEfwn2rzSKg3IXbTdjQCWNGBB2uPwKRFGMotwSK18UkEkEaaC21JjkKk6fUHmrhrMuFzG4uD1Sxg26/NXq6uNDcHnqjlbo+1ERjHxtYZJvVbV4uZHG19gBsKyMFCtjnn9TS5UaJrNqOCNjRVAdVFrBvOlM/zaADyFKQhmsWC+Zpl44/mLrIeAP7ogpLkNxY9juj+/QGwSb7aEQaZydOySNBRODhJJDze+lBsY+I2GWb7ayZGlcbX2AHFYGCiBBzzeppcqNE1jtwRzSFV50UW0fzvSWcFrgAeQpCEM1iwXzNNBij+Yush4Uf3QFZTG1wQex3R/yMYNsk321hFadyedySNBR/YxE3zzehoLBI4/2J+pouiyJYqSh63U1zRiH8RqiDEZja5Dd3oJp4ngexNwdmHIqpIEc6CwG5J2pmOF4XHTKR5aa1qM/Io05JoNKFVbBbIOPEaBkc3+Y+9SzYnLoDc90j9y/ioOgHbs16RBIlrEoet1Nc8Yh/FVEOILG1yCOQaolmjaFrHY7Ec1UkCNx9STWseLxNpyp/FMiNkUfU0RtQqLYLZBx2aBdyf5EVJNicpsLk93pIxL9mhik4NvCPeqIMIEN7XaqQr+E+ooPIEG5C7X7NZaGRVOa4B1H/ACkwouQAW3IofFJBJBGmg6pUcpUnT6jugEuEDG4Fj1SxhG8I96tWRXW9/lOgPINayt0faiIP2bdD3p8GECG9rtVWRvCfUVl5Ai7nLtcbk0UZFU5ttx/ylQouRbW3IofEJBJB20HVKSUqdvqO6ATYUMbgWPVKGEbwj3q9XV13up0v0aORwf4n2oiFf1CNiBkm17W1eMjSuNr7ADYVgYKJdfiT+ppcyNE1jsdiOasKqzootYP53NJZwTcAL5ClIQzWLBRbc1u8UfzF1kPCi/5oNJMUa4sQdCDzR/yEYNgk321iNXncn1LEaCicDETf4k3vQNH6hGTbJN9tAyNLINr7AA7VgYGIG+eb1NLmjMTWOoOx4NIVV8RALWD+dzSWcFrgADoUqMhmsWC6bmmXijGYush4Uf3QFJjG1xYg6EHmtH9RjBt8Of7awivO5PO5YjQV44GIm/xJ/ehVYkcbsT9TWnjWSO2UlD1uprnfHk7NUQTs3YI5vQSTxtC9m2OxHIqlIEc6C3ZJ2puOUtEwA5Uj21rUX8FHGpqo0qoiWAtGOOWNAu5/2NSzTlTYAknmkjES9moroiRwdWJ8iaLxrIlrEoet1Nc748nZqmCdmPII5oI54nhfKTodQRyKqSBHOgsOTfam45C0TgDlSPbWtRf+ajzJqo2qqiWAtGOOWNZMjk/yI9ammxBU2sSe6T+4k7NB/9k=',
        desert_sand: '__ZHD__:hd_058:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQABAQEBAQEAAAAAAAAAAAAAAwIBBAAG/8QAKxAAAgIBAwIGAgIDAQAAAAAAAQIAAxESITFBUQQTMmFxgSKRFEIjUqGx/8QAGAEBAQEBAQAAAAAAAAAAAAAAAAECBAX/xAAaEQEBAQEBAQEAAAAAAAAAAAAAESEBMVFh/9oADAMBAAIRAxEAPwD6J1VGwTgzK2OohVJI9orsj77A+4zI0vnIsBE8l3qV1YlblA7S/Irb0tBet9iRn4kBn6AwRb0Mp/Ej9ykKjZ7ACOg3ng1jgB68judprpWoDMmfgwKDKOHJl4rfZgN+sNErcf4yVPYzxrtQ7DaRGvW1RyFyvcREdGG6fow0tsU4IOOxEs16t1cZ7ZhO/pDTS42OPmG3htIP5AiTixPUPub5oxvKaK2vTkjcQgWatvL2IlU35YqeO0lwabdS+kw09V4pgME/Rim4nggfUlkot/LOlpmitD6s/wDYG+YX2bOZqvYoK4OJJvRR+KzV8QewkGkO24E0XWJzn7nvOY8N9SluDetf+QKF4YfkP1tM/wAWcqN++ZQSlvae/jj+pzDOcWt22GAI955lrsG2xgGqxOBmSzlRkgiWk+DbRY/oCk8ET1iEppYnbqJZCqc5yZ7zUPIx8SNDWhsAiwY9xiVpVD1c+0jSNWVYnPQzScjggiFKllTdx9S/JU7gA/E4bG/t1HO8Su3PsYSGapexB6EGR5dgOfVGWwvs2M94Q8Q9VhVgCsGvZIlLZ74MYNVYOAD7w3oGdtoKRbz13nrLhpOUBgGm1eMESlUn17CEnHPrJkkHPBjOtVe+CT7SD4joq4ENPLWx6hfcy2sek4dNQ/2EFnyQc5iC5lA4I7GAiPTccNXgnuIVvhijaq+O08LTnpOkMHXbntCONLDnG4YR7V8xQ4G8y6ksNS8iElrV7EfUK0F8bA5iiy3Rgg/qE/iWGMKPoRa7y2CSfiBi+LYHDAGVZbqXOMS2rru34Mn+Pp9ROITBJbj8W3EsJTaccNOZ6XTJ5+JK2GWK6z4VR1MJqSo5zLS5hjfaMGVxvsTIOEkg4xERypEvxK+WNY4HMLzFYbR6OpbdQ/IAzzFOdPz7TlSwEnGNoosyDtBCE1Y9EIkDcen4ntQJxjf2lpU+PUMGQGGwefuJ5hxgmQfDMDkHPeeaizHP7lHR6tmE5raGU5XearNxn4jI7cNuOsDiUlTvnEUFiDEuoJbUm8PDIeCID0/lWQR+4b+HTfC4+Ji2MrZzHW3IBIB7yeDjfwpJ1KxVhKrR1fDGdZZT0/UG4Wf1G3/stClFK7EZHacznyX1AnPeUgcCMaS4wVyO0ghPFk86Yvmk9BOZqGXcJMGoDjiUx//Z',
        desert_stone: '__ZHD__:hd_059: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',
        shady_wall: '__ZHD__:hd_060:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAQAF/8QALBAAAgICAQMEAgEDBQAAAAAAAQIAEQMhEjFBUQQiYXETgSMykcEzQlJyof/EABYBAQEBAAAAAAAAAAAAAAAAAAABAv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APCzJyPiZjU0plOVQGaCg9qKOsyE83XGvuO27R3+8AWOW4BT+JCP+VGVDFWUDrQ7yhGQABie0Xg62DKvU4rRqGpJh/p+akFHKxccihh9xSYyWA8iPRSp4+IA+rxKuIcetxQxC1o9rlfqN4dyZvaFN6oQGNj45MoDEe0HUTkWlvZsA7+o++T5D3KgTXX+Jf1Any/1m4tW4lT2h5LLbi+BP6MA0PJQfD3/AOy5QPyEnwJ52MFCt9OUvQlsp+QJR2bYofMi9NivR+ZdnIVJN6M8tDZswK0xAMv/AFjWxgsG/vCVaZb8RrASCT1Kfw0OkkyqQK+JfnZeFXJMyg0VBgYqtTn4EN1Y4gG6GHhNh73O9UeOFANGAhsfMBv3FgDZ8GUIKUfMUQADUBR2AAO8pQEN9CS8nu+nWVIfds7qAWY3iOqaI9AwxqB25H/EZnP8ZIMnwjTfZlHpjIpYEA9Jr5D1kuNq1DN+ZBmQlq7bmZQSt3qprtrrAyMeIo6gNw7cg9NbmZ/eq147wMOQDIwhObRT8QEplX2qetTF2tyMk/lFSjGSEMBjKGSzCAFk14gE2gBjVG/0IGZd44nEp3R8ylwePSKwqT9bgMxgaN9YwrZ1+4aKBR1NYDsYEnqbC2N7uJyHSmU5q4EncRkHtBgK5EMSOsauQ8BfaJPWYGpTAXVZTcoQX8CDkxkPcNdLZ7CBi0DuUowv9RPEFDe/qED5BuBUzAqfqIxOL/vOJAUkxKNvXkyir8gFanfmAU6kxbpOJtZB2fNWJtXFNl5Y6HiJ9R/pNvVzsQI0e4EBi7vyJxU/jMNFAMbwtCBAx3GrmIQw6dv8yXNkIcQ0f29TsQLuC10i303WAmYcKLWQYLuDX3A7K5KmonEbJInZrI1BwtVj5gUMRQPepo6iLIN6hAG7qAn1ApD9zVrjU3MPYbHWYpoAFSPEClAKhB6Bo9BFI1Fr8TmbWhA//9k=',
        shady_floor: '__ZHD__:hd_061:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQABAQEBAQEAAAAAAAAAAAAAAgEDAAQG/8QAIxAAAgMBAAIBBAMAAAAAAAAAAAECESExQVFhEjJxgUKRof/EABYBAQEBAAAAAAAAAAAAAAAAAAABAv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APiqotFoSXgrLlE2jGiRiqF5AMo5ZKaNX9tBknSQQVronTo2mJJhWdBaN6C4eQMWsI44aTWBeoCpOxqPlkSa4PX+AInQ0rC1tV+yr/AHVhaYi9KjJ9oSOl1FqukFq7C1/YlvGdRRjJAapHokt1GUo+uBT86NAQkRHUSv2PwF9A4XoDkOPQF9Kf3Bmtx4N6GS+QM6drdFeadxk0Cy9gvKE+AKOQurAJiTzCBp0qOWuvBP3h3yBzSTOT3CS9nR7YGsbp2Vu18hT8+SMoj9kbw4vwQBWS9NHRnJ06AFjjwx6NMK1/jhFwiZQirXTKl0K6NAdE6XCtJfkEpYBL0SaZldiUmvQVXJgelbTXwZtgBPRp5pimK/gDVSwaMYv2axAawt6BujvqCNbTZnL5KpUGTsAPGdaZG7ZOBSbwzb0snYHYH/2Q==',
        mall_floor: '__ZHD__:hd_062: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',
        mall_wall: '__ZHD__:hd_063:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAgMEAQAF/8QAJxAAAgIBBAICAQUBAAAAAAAAAAECETEDEiFBUWETgQQUIjJCcaH/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDxIxbDjB2HCLrobGDb6MNgWm6Gw/HbSGxg/RRpxnwkohEj/Haf0Y9Bu/8AC/bOUmqjg74ZU3+0CH9O1Ff4KlotP6PWenLav449k2pCSf8AXAHny03yLcGWTi6eBUov0FSOMrBakUyi76FtO8ICnTSrJRpxV/QOnBUuCiEFeAjYxVFEEuOVgyMVWENjFUuAOSjuu1gJ1tlyjUluwsBNJRfCClutq5WCfUinLKwV0tq4WBMordhYAjnFU+UIlFeUXTgqfCETgqwgIppX0Ka5KpwV46EuKvAFWldLBTBO+hGnSS5KINXlYAbFOuhkb9C4yVZQxSVLlEBrdfWDnup4MUleVg3evKA7mlgW7vrAe5eUBKS3Z6KFStp4EyTrodNqsi5NVlEE0076EyTvoplV5WBUqvJUOhhDVViIN10MTd9BTkMi+BKb9Bpv0A1Pn6Ovhit0r6wbbroBl8At8g2/KBbe7rBB0u+AHVYRsr9ANuuihckt2OgGlYTu+sAO/QBRa8oNSV5WBUWEnyA7cvISkqyhV8BKqCGbleUa5KsoVfJrfAUe5VkFyV56MvgG+foAnJeQXJeTGC8Ac5K8oBteUc63fQLoDI36CTd9CVqR8hLUjeegH266NTfoV8kayapqgGW76wc5OugPkV56Mc4/8CGJuujLd9AqapGfJHcFG5Sa6Bt+gXqR8g/JHyATbvoFt+gXqRvPRj1I+QP/2Q==',
        kitty_floor: '__ZHD__:hd_064:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAECAwQG/8QAIxAAAgICAQUAAwEAAAAAAAAAAAERIQIxQQMSUWFxIoGRwf/EABcBAQEBAQAAAAAAAAAAAAAAAAEAAgP/xAAYEQEBAQEBAAAAAAAAAAAAAAAAARExQf/aAAwDAQACEQMRAD8A9nf6FBUNDObozyx8CejRqjNWBgVWNW2xO6GRIGmHAa2SApjJMrtnQPFtWIXwJ7keKcWOJIL67hr/AAjptPJFddS06M8I7kVU4vqP8mYmnVh5mX1AYadfR6E1GpBQ9MiE5KUEqU/JWDltRog16NTfBpTXBHTSlx4LUUajJ9SOx6J6KSxeh9V/g4QujeL0MHjnlsnJ3QJwq2w5gw6HY1DXBMhhVfwgprwT2+io5Gnw0SSpB5IrLGfRHqCTTDJw7kSyb5ozkcisW83l8DueKhMlbDK2SAmh7FMbAifIZcMID00IUnINXJGLhwaTQIX9FA0UIRljOhPRpwZrYE1oNid0PgUUphQlKZXTc5NREeQRR4Y0017KePKESRklI0lw7BtSK36FKmPfsrHKaMZ7vheiWLIDb+B6BAKQnQb0xJqQeS/RWSn0REUAXi3dpkq96JmBsUNulA2oUBiDtkU4Kgy3CGqUchpgj4gahrYpFjCcfwgprhEdscGjXKCXMMlr/9k=',
        kitty_wall: '__ZHD__:hd_065:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAQIDAAT/xAAkEAACAgEDBQEBAQEAAAAAAAAAAQIRIRIxgQMiQWFxUTJSQv/EABcBAQEBAQAAAAAAAAAAAAAAAAEAAwT/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDuUMMsoZXwKjv8KqMta/zRk6QhC4oqoUnQ0I9sSqjh3+ECRhkLhcV8KpPUsYozWESIoVHgzh3FtPb7oWnq9CENFpCyhhnTpwhZRw7/AAi5ZQzwc84dh3Si9W2KITj2okWsN+iyXcvgunDRaK7l8BDFJJXsUVNNoEY3FJjJJJpfggUs8GawhklfAGlp4JG3WPw1ZNsuA+SBaSSbFkk02h6tI2nDoUk1kh1FUUdMlngj1VcUBSWzKxtSWME15forHcCpHZDfvwWLpIZNO6EDnV6o3jgPngGKT8EjeODf9bYBdq/Qy3IMvBnsweEF5ToUnK9Xqic/5RZ78EZ/yBQwrKxXn0RvcrFvUv8AJFRLCGSpMWOyG8MgbzwbdKwZ1bYoy2RIapMZb8Aexlev1QgVsg7JgWyM9mSCSzwQmu1FpN6tsUR6n8gXK5blunK2cqeX8K9N1IC6oukm/wAGTTTa/CKdqJRYToQotzWqVip54M/5RJR1TD54EeE0vwN54IDdJMDdptbAeUkwPEWkKZ78EOo+1ZHcs+6I9RpwQFxKW/wrGTU/RyKe5ZS7l8AuuEsRKqWH8OSE8Iqp4fwk6FJ6/VBb7eCSlngzl2cEnS3hi6nq2xRPXafwzlkQfVsLKWGJrwhJStMiMpPX6JdSXajSlngjOfYiT//Z',
        arcade_floor: '__ZHD__:hd_066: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',
        arcade_wall: '__ZHD__:hd_067:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAgMEAQUABv/EADcQAAEDAQMICAUEAwAAAAAAAAEAAhEDEiExBBMiQVFxkrEjMjNhcpHB0RRSU6HhBUKBomKCwv/EABgBAQEBAQEAAAAAAAAAAAAAAAEAAgME/8QAGxEBAQEBAAMBAAAAAAAAAAAAAAERAhIhQVH/2gAMAwEAAhEDEQA/APlPhjsQmkbV/dzXTtn6Y8wkVH6YloAIHNejHGddECg6wIF0KGq2KkQu239Ss02tzTDAjqBczKnitWthsSZIiEVcdXfZNMdM3xDmgIEnemgWa4nU4LTQqFxuGO0IdpSIR02y8bjyTRk1TYOIImUnMqNtDEHXKlqQkkla0XhONGr8n2WspVLQln2UNObRnKAIukeiwZPImFbTe0VxcMfUJrSWtAzYuG0JxyvXWua4wShtaQVAYxxwHGl1GNxAgADXOtTv4o3PMm8rA7SCJwN8wlCZWRikGcpB/wAkoYrXE5wkYyitMcZLROuDCUewNzJwlNa1toYdX1UwcwDD+y0uEiJF22Uud5OrBtm6FK0wUTjd1ksIPMV0CTVbGxPFM5oOJEQpaLi1wcMQFZaa5mq/Y5MdJzHmNcROdu3H2Qvpkgk1AbtYPspRlBFMtnFaMpIp2SrW/X6W+m0HtG+R9kuw0mBUb5H2WPdKBp0xvCGLGgadkki+CmtDJue/h/KW7tXeI815roIUDSaQMGq4f6/lARpw0k3wCdaUSC6Uxp6VviHNAEWtmM627f7Lwa36rfI+yB3XdvKwJShjRIiq37+ysaDZHS/Y+y5ocWporvjEpjcIJKySrq2TENMMdwlSGlU+R3CUIteb127wiNOoBJY6NyFo027wgCf2rvEeaWZCY7tneI80DRpidqh8YJTGdq3xDmsqCH3Jgb0zfEOahoHdY7ysBO1E4aR3la2nUN4Y6NxUnrytIICqyakZ0mOjwlPOTtM6B4SnGPPLgMoa+wST/b8Lnk36/NWV8ptNsjBRiLYkSFV3obRBkEg70Ou5GXsnswP5Ky2z6Y8yhlkmZ1rWhxMArHRaMYImGCCoUQpVC4i2m5twAmJiZnvRUXy9x1Qm1LriL7PqnHO1HUaWuIMXFZaJdJJk96PKD0rt6WENqqJcHAY/yq7L5I/6/Cgp1IeDsjmrPiRJK1HKy6hNSif2O4kDwG1SBMAoA0zgnvbNVx7/AFWXfU0SblpFkwqqdIMpmo7HUpHSXyVMy7RsAdVAOBKYDT+Q8SGn27d6AFRPzjKZlrSDtmUJrSdeCQ6SVrQVDDaxmo7elhFVPSOPehCiNpAdeJGxMzlH5H8SXZNqIQFpnBQf/9k=',
        mirror_floor: '__ZHD__:hd_068:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAgMBAQAAAAAAAAAAAAAAAAIBAwQFB//EACAQAAICAgMBAQEBAAAAAAAAAAABAhEDIQQxQRMSUWH/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQL/xAAWEQEBAQAAAAAAAAAAAAAAAAAAARH/2gAMAwEAAhEDEQA/APP5SsQAKD0PQrYVsCV2asGX5u0lf+mXolMsuDXyOQ8tN1dUZJdg5MUW6D0PQ9CmQA0ZUQ0QAbANguwHjG2WPG6sjFV7OlklxXwoqKX19f8ATcmq5Ek0yNlmSr0V+mKg2CAF2A8Y2WvFUbFxtXs6eSfFfCjFRX19ZuTVciSoUsnV6K9mKhqZBt5HH+SVtO1emY5dlsxRGVMf92qKvQ9GoaUrFAaEbAUB5RoQgZSpjvI6qyr0PRoduyPyEezXx8H2dJpavbLJqlz53lpujK3sG2QLdQeh6HoUyAGjKhWgAeUrEAAD0PQ9CmAyZqwZ3i2qsybRP6ZZcC7BWGwXZA8Y2WvFUbIxtJ7OhkycZ8KMVFfVds3JquVJUxSzJt6K92YqAF2GwXYDxjbLXiqNi42r2dKeTjPhRjGK+vrNyarkyVC7LZtWyoxUAIeUaEAZSod5HVFXoejQ7dkUQuzVgw/V0mlq9lk0ZaYG3kcf5VbW1Zjl2LMVCdMd5G1RX6HpNQ0pWKA0Y2B//9k=',
        mirror_glass: '__ZHD__:hd_069:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGgAAAwEBAQEAAAAAAAAAAAAAAwQFAgEABv/EACcQAAEEAgICAQQDAQAAAAAAAAEAAgMRBCESMUFhURMicYEFMpGh/8QAFwEBAQEBAAAAAAAAAAAAAAAAAQACA//EABgRAQEBAQEAAAAAAAAAAAAAAAABESEC/9oADAMBAAIRAxEAPwD6rMnaWltfhQJnDmm8iUkKW9xs7XRNctojZuOwleXnwsmQWjUpsyj2CuS5JcO1MEvwtF5KkK59m1irP7XGklFDeQq6UW4o/SOIAmMWO60qIx/XhMgT8eINcFZglaxnSmsJ+oRx4hpI/K295akp+YeBpTXG7JT/APIkfUO1MLrdX/Fmht1cUq+ydFNEWKCE6J13SCDHyBI8o7bIWWxkG/aM0bSBIoyW2jMbRpHxmsLDy1pec0A2KpKO4RqrVN7S+MENs9bGq8qRjWCFZx3AgWdWE7wl48SOINY1vFjaAHwg5MYDyGmwn55C0l1cT8JA04OcbHsKgQs1/wBR/faWbFvSy57nHRTGKCSA6lztMN42G6QAlelx+Kt4bOGO2oyRff6U/MIDinzVUp7KQ+iiynZS7nWe0g5DLx8o75OYBDbI8Ke00iNkryoqTHMadH/E1DmcCCCNKFE8xs40ALPRtEbI49eVJXys8SeaS4yajdtSJJC1xJK99clvapxUmHH5TeM43s6SbQUaNxaVnE+giyS1gAkcPVpWWUuJspATEDtabIXFUTMpN+lgC0SULgGrWk61trzmlGioEWuzMJBdVDws6cJuJBRceYBwLuggvHa9GLOkhzL+8murQASANlMzs4j3SV2oCtbaIYzSJFHZTRhaAHeapJIObWi1GjYe6RS37uukXGgaAGtFC7UmDEXBcdFoCvf4VmDE5HrwtT4PFpdWqViQAeDkZ01xhhK5NFwdpKPrlZ7HXpZsOvSFegI5BcJHErMbgFAzkUR4SZABRXEuG7v4+V7h0a0lKgxywbCxJpWszGLG/aK/IUabTlpBAeU5jf2Ff4kwUxjP4nfSEu45tjSHlm9kefX4R8sgxuNixqgkIcoNI30sT5FNcOZcCdA+EpNzDs0NqQ+y5UZn8i7VfvtJvFoQJFkrzGcSRsjwEZjD8IgYfhGIGNnIgXafjxiWjXS5jQkvuv0r+NiWzbSmJ//Z',
        forest_ground: '__ZHD__:hd_070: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',
        forest_stone: '__ZHD__:hd_071:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDBAAG/8QAKxABAAIBBAEDAwQCAwAAAAAAAQIRAAMSITFBIlFhEzKBBHGRoSPhcsHR/8QAFwEBAQEBAAAAAAAAAAAAAAAAAAECA//EABkRAQEBAQEBAAAAAAAAAAAAAAABMREhQf/aAAwDAQACEQMRAD8A8acOdEGM2wLTJy3xkXILfGPtnbyN+Mw6uiSau3gxqGmQP74hvYlIcUNeMO7UjQRi3+MolMjTcThr+8MolxQ4vDqactvLd82HGdpkpVSf+YQ8gXhbr2zpDt9V9YCU2O70g+MXfOcJJEImFRqkzRDTGI/GZwZS76zVAmRASv2wkZNT732zRop9MrITsdz0r4y2kSpOOME02pOMpR/fnBKcWdW/8sU0n3Q3Vl5QiRlRyH4yL7U4TibjcBfGdqTgSBR9Kd3jkUAfzkNVDXDbRftlL2Q+6MtIvULrq8T9MnQl35x2EGuDcuT0oJOQ9YRogQ+nTIvFajpSOOfnOicU+P7wASJcfHWRWaKEzms1E62cjTy/jIkL2uaQOn3ykZdVEiDdd5o0pR5bOcz64HXHOP8Ap4SlB9sJNNKUol+hpvkwxluiRZhu/rF1px2nXLiae3cKnHv1kO+tEpg/cP4zIznLUJcfzmuUo2hXJffWZbjuKuqywrQxkxJFbhvJQZjJ4x4zLRmB4zlONqNjhRZeeD4MEGfUWPq9zBGHIU43UG44CxjKi0Pisb1k4hyr5MfY2JKIxOvfFmwE9Rfz4wcQ1rttH9jKaLIikdp8o5PV5bsrK6U4RiWn84SaTXioZ2nBJvnjHle25RK7wRlZw94PowsCnxkNUqZz3mvjgSvxmXUFnbxxgqh9kb56yjZAa6f9ZKT/AIRO+usaK6nC0p7YF9v2tI+TEkNSrtMWDNU32Huc4A1FBQ3f1ka6JCJwRtH/AKwyiRto58YNs42Mx8YruZbWZ13WVEZUnPY+cpplPGLIjbuk3jaVt08V5wzNPI3aYsjk6MWFHA1edMtsax9MqTcn+MKNsS1EC+6yUmM5RRKr3ytFjR9pkNRCRwYWqeg0tth6vfF0mMZ3J48Y0K2HHnO1IO64vjvAYnFLvm2hwR1i6aK884ujpS32vXOPtuR5485D00ZRZLZy8X7ZOcj6hSdZWndizd0vsUIpfs5VrJPlX5y2gmx5CvfM7zeV/T02S/fDE1R3dKH4x4CyBl71Rhot4MWI7bvke8NKSEaXxmeYpFQ59srUmSL/ALznawjUjj5wBpxWAcHPkzpfVt9UaP7xJarGyKcYPqqJI7MJ07ORXI/jBLVkI1nRShs498M2N38eMA6epOV9dXnEpSHiIL+cXTeWk6wiDP1Xb24VnQjZjaVjw4J/c4+lEswzNf/Z'
      };
      const _endlessTexSetCache = {};
      window.__zulmatGetBiomeTexSet = function(key) {
        if (!key) return null;
        if (_endlessTexSetCache[key]) return _endlessTexSetCache[key];
        const mk = (b64, rx, ry, col) => makeL9Tex((ctx, w, h) => { ctx.fillStyle = col; ctx.fillRect(0, 0, w, h); }, rx, ry, b64);
        let res = null;
        if (key === 'l0' && typeof backWallTex !== 'undefined') res = { wall: backWallTex, floor: l0FloorTex, ceil: l0CeilTex };
        else if (key === 'pool' && typeof pWallTex !== 'undefined') res = { wall: pWallTex, floor: pFloorTex, ceil: pCeilTex };
        else if (key === 'warehouse' && typeof l1WallTex !== 'undefined') res = { wall: l1WallTex, floor: l1FloorTex, ceil: l1CeilTex };
        else if (key === 'scifi') res = { wall: mk(ZULMAT_BIOME_B64.scifi_wall, 2, 1, '#e0f2fe'), floor: mk(ZULMAT_BIOME_B64.scifi_floor, 4, 4, '#0c4a6e'), ceil: mk(ZULMAT_BIOME_B64.scifi_ceil, 4, 4, '#cbd5e1') };
        else if (key === 'desert') res = { wall: mk(ZULMAT_BIOME_B64.desert_stone, 2, 1, '#b45309'), floor: mk(ZULMAT_BIOME_B64.desert_sand, 4, 4, '#d97706'), ceil: mk(ZULMAT_BIOME_B64.desert_sand, 4, 4, '#7c2d12') };
        else if (key === 'shady') res = { wall: mk(ZULMAT_BIOME_B64.shady_wall, 2, 1, '#52525b'), floor: mk(ZULMAT_BIOME_B64.shady_floor, 4, 4, '#18181b'), ceil: mk(ZULMAT_BIOME_B64.shady_floor, 4, 4, '#09090b') };
        else if (key === 'mall') res = { wall: mk(ZULMAT_BIOME_B64.mall_wall, 2, 1, '#475569'), floor: mk(ZULMAT_BIOME_B64.mall_floor, 4, 4, '#334155'), ceil: mk(ZULMAT_BIOME_B64.mall_wall, 4, 4, '#1e293b') };
        else if (key === 'kitty') res = { wall: mk(ZULMAT_BIOME_B64.kitty_wall, 2, 1, '#f9a8d4'), floor: mk(ZULMAT_BIOME_B64.kitty_floor, 4, 4, '#fce7f3'), ceil: mk(ZULMAT_BIOME_B64.kitty_floor, 4, 4, '#fdf2f8') };
        else if (key === 'arcade') res = { wall: mk(ZULMAT_BIOME_B64.arcade_wall, 2, 1, '#1e1b4b'), floor: mk(ZULMAT_BIOME_B64.arcade_floor, 4, 4, '#090d1f'), ceil: mk(ZULMAT_BIOME_B64.arcade_wall, 4, 4, '#020617') };
        else if (key === 'mirror') res = { wall: mk(ZULMAT_BIOME_B64.mirror_glass, 2, 1, '#c4b5fd'), floor: mk(ZULMAT_BIOME_B64.mirror_floor, 4, 4, '#090414'), ceil: mk(ZULMAT_BIOME_B64.mirror_floor, 4, 4, '#05020d') };
        else if (key === 'forest') res = { wall: mk(ZULMAT_BIOME_B64.forest_stone, 2, 1, '#3b1218'), floor: mk(ZULMAT_BIOME_B64.forest_ground, 4, 4, '#26080b'), ceil: mk(ZULMAT_BIOME_B64.forest_stone, 4, 4, '#1a0609') };
        if (res) _endlessTexSetCache[key] = res;
        return res;
      };

      function buildLevel15() {
        l15Boxes.length = 0; l15Cores.length = 0; l15OpenCells.length = 0;
        const CELL = 8.0, H = 4.6;
        const maze = generateWindingMaze(101, 101, 0.22, 4);
        const rows = maze.length, cols = maze[0].length;

        const l15WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4;
          ctx.strokeRect(16, 16, w - 32, h - 32);
          ctx.fillStyle = '#06b6d4'; ctx.fillRect(0, Math.floor(h * 0.5), w, 10);
        }, 2, 1, ZULMAT_BIOME_B64.scifi_wall);
        const l15FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#0c4a6e'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(103,232,249,0.28)'; ctx.lineWidth = 3;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        }, cols, rows, ZULMAT_BIOME_B64.scifi_floor);
        const l15CeilTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, w, h);
        }, cols, rows, ZULMAT_BIOME_B64.scifi_ceil);

        const sciMat = new THREE.MeshLambertMaterial({ map: l15WallTex });
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL, rows * CELL), new THREE.MeshLambertMaterial({ map: l15FloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level15Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(cols * CELL, rows * CELL), new THREE.MeshLambertMaterial({ map: l15CeilTex }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H; level15Group.add(cl);

        const wGeo = new THREE.BoxGeometry(CELL, H, CELL), wPos = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = (c - cols / 2 + 0.5) * CELL, z = (r - rows / 2 + 0.5) * CELL;
          if (maze[r][c] === '#') { wPos.push({ x, z }); l15Boxes.push({ x, z, half: CELL / 2 }); }
          else l15OpenCells.push({ x, z });
        }
        const inst = new THREE.InstancedMesh(wGeo, sciMat, wPos.length), dm = new THREE.Object3D();
        inst.frustumCulled = false;
        inst.frustumCulled = false;
        wPos.forEach((p, idx) => { dm.position.set(p.x, H / 2, p.z); dm.updateMatrix(); inst.setMatrixAt(idx, dm.matrix); });
        inst.instanceMatrix.needsUpdate = true; level15Group.add(inst);

        const sp = l15OpenCells[1] || { x: 0, z: 0 }; l15Spawn.set(sp.x, 1.65, sp.z);
        const ms = l15OpenCells[Math.floor(l15OpenCells.length * 0.72)] || { x: 24, z: 24 }; l15MonsterSpawn.set(ms.x, 0, ms.z);

        // Place Server Racks & Sci-Fi Computer Consoles along the Futuristic Halls!
        const step15 = Math.max(12, Math.floor(l15OpenCells.length / 24));
        let propCount15 = 0;
        for (let i = 8; i < l15OpenCells.length - 8 && propCount15 < 22; i += step15) {
          const cell = l15OpenCells[i];
          if (Math.hypot(cell.x - sp.x, cell.z - sp.z) < 12) continue;
          const px = cell.x + (propCount15 % 2 === 0 ? 1.8 : -1.8);
          const pz = cell.z + (propCount15 % 3 === 0 ? 1.5 : -1.5);
          if (propCount15 % 2 === 0) {
            spawnRepoProp(level15Group, 'server_rack.glb', px, 0, pz, 2.35, (propCount15 % 4) * (Math.PI / 2), { centerXZ: true });
          } else {
            spawnRepoProp(level15Group, 'sci_fi_console.glb', px, 0, pz, 1.35, (propCount15 % 4) * (Math.PI / 2), { centerXZ: true });
          }
          if (propCount15 % 3 === 0) {
            const pt = new THREE.PointLight(0x22d3ee, 1.15, 14);
            pt.position.set(cell.x, 3.6, cell.z);
            level15Group.add(pt);
          }
          propCount15++;
        }

        const ex = pickRandomFarExitCell(l15OpenCells, l15Spawn); l15Exit.x = ex.x; l15Exit.z = ex.z;
        const eg = new THREE.Group(); eg.position.set(ex.x, 0, ex.z);
        l15Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.48, 0.38), l15Exit.signMat); s.position.y = 3.2;
        l15Exit.light = new THREE.PointLight(0x22c55e, 1.9, 16); l15Exit.light.position.set(0, 2.5, 1.2);
        eg.add(s, l15Exit.light); level15Group.add(eg); snapExitToWall(eg, l15Exit, l15Boxes);
        loadGlbIntoGroup('metal_door.glb', eg, { x: 0, y: 0, z: 0.1, rotY: 0, targetH: 2.8, flatZ: true });
        loadGlbIntoGroup('exit_sign.glb', eg, { x: 0, y: 2.9, z: 0.28, rotY: 0, targetH: 0.44 });
      }

      let l22Spawn = new THREE.Vector3(0, 1.65, 28), l22MonsterSpawn = new THREE.Vector3(-24, 0, -24);
      const l22Switches = [], l22Exit = { x: 0, z: -60, unlocked: true, signMat: null, light: null };
      function buildLevel22() {
        l22Boxes.length = 0; l22Switches.length = 0;
        const W22 = 168, H22 = 4.6, C22 = 8.0;

        const l22WallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, h - 56, w, 56);
          ctx.fillStyle = '#eab308';
          for (let x = 0; x < w; x += 64) ctx.fillRect(x, h - 68, 32, 12);
        }, 2, 1, '__ZHD__:hd_072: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');
        const l22FloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 4;
          for (let i = 0; i <= w; i += 128) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        }, 22, 22, '__ZHD__:hd_073:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAQIDAAQG/8QAJhAAAgICAgEEAwADAAAAAAAAAAECESExA0ESE1FhcQQiMoGRof/EABYBAQEBAAAAAAAAAAAAAAAAAAABAv/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/APERjeC0ONPo0PovDGUv8GQ0OL4KrjXsNx5V/wDQvy8kkwJyilLpI3pxatD/AJUJSVRwsZSygJenBLNgT9PJKSSOppto55rIHLytU7wJalorzwtYwR440rKFkgJD9hiQWhotH+fohxlosC/48m1+yq9F0rmiXG0otY0NxzqdS/2BeSTX0RaXnVayVcs0tk5Om87ADas4577yzqbzo55u5ZWgJ8lNkmUlL9mTfYCdmiFbQOwKw0VT6ILCspC9gdEXg3G25u9MnFt22uhoyrNgXjyZattrbElJyWPcnKVZQVJUsgUUtHJ+QpunHrZbyymK5YAhyuk3WUTTk4X2VlmQjrxdAJF5G7BWQ1kA3fY3k0nTJxafwDkdRAtGbe30PZGLyPYDW9AUm6FbDBYyvsoa37glJroXTNJ4+CCPrRk8Y+GOnaIyVzbdUFJLtxKKoNv3JW0/6TC5e6AVN+4OSWkGqFbuSv3AtB7+xrJw0NeQGsKdihAMtivIWCiBJLIEvgd5ZqwUTYNfA8qYrVgboWtWN0aMW2A8I4Q0lTQ0IutDvjcmsALVs1UV8HYrg29ATrGQFfF3QPHOiCTEdlJ4QkihG8gC9gA//9k=');
        const l22CeilTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, w, h);
        }, 22, 22, '__ZHD__:hd_074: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');

        const fl = new THREE.Mesh(new THREE.PlaneGeometry(W22, W22), new THREE.MeshLambertMaterial({ map: l22FloorTex }));
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level22Group.add(fl);
        const cl = new THREE.Mesh(new THREE.PlaneGeometry(W22, W22), new THREE.MeshLambertMaterial({ map: l22CeilTex, color: 0x64748b }));
        cl.rotation.x = Math.PI / 2; cl.position.y = H22; level22Group.add(cl);

        const pilMat = new THREE.MeshLambertMaterial({ map: l22WallTex });
        const trimM = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
        const lampM = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const maze = generateWindingMaze(21, 21, 0.28, 3);
        for (let r = 8; r <= 12; r++) for (let c = 8; c <= 12; c++) maze[r][c] = 0;
        for (let k = 1; k < 20; k++) { maze[k][10] = 0; }
        buildMazeFromGrid(level22Group, l22Boxes, maze, C22, H22, pilMat, trimM, lampM);

        l22Spawn.set(0, 1.65, 16); l22Exit.x = 0; l22Exit.z = -75.8; maze[1][10] = 0; maze[2][10] = 0;
        [[-12, 10], [12, -10], [-14, -14], [14, 12], [-56, 48], [56, 48], [-56, -48], [56, -48]].forEach(([cx, cz], idx) => {
          loadGlbIntoGroup('car.glb', level22Group, { x: cx, y: 0, z: cz, rotY: idx * 1.4, targetH: 2.45 });
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 14), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          stripe.position.set(cx > 0 ? 6.5 : -6.5, 0.02, cz);
          level22Group.add(stripe);
          l22Boxes.push({ x: cx, z: cz, half: 1.5 });
        });

        const eg = new THREE.Group(); eg.position.set(l22Exit.x, 0, l22Exit.z);
        l22Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.35), l22Exit.signMat); s.position.y = 3.2;
        l22Exit.light = new THREE.PointLight(0x22c55e, 1.8, 14); l22Exit.light.position.set(0, 2.4, 1.2);
        eg.add(s, l22Exit.light); level22Group.add(eg);
        loadGlbIntoGroup('metal_door.glb', eg, { x: 0, y: 0, z: 0.1, rotY: 0, targetH: 2.8, flatZ: true });
      }

      let l46Spawn = new THREE.Vector3(0, 1.65, 24), l46MonsterSpawn = new THREE.Vector3(30, 0, -30);
      const l46Obelisks = [], l46Exit = { x: 0, z: -72, unlocked: true, signMat: null, light: null };
      function buildLevel46() {
        l46Boxes.length = 0; l46Obelisks.length = 0;

        const exChoices46 = [[0, -210], [-175, -185], [175, -185], [-185, 110], [185, 110]];
        const chEx46 = exChoices46[Math.floor(Math.random() * exChoices46.length)];
        l46Exit.x = chEx46[0]; l46Exit.z = chEx46[1];

        // 1. Desert Sky Dome & Blazing Sun
        const skyCv46 = document.createElement('canvas'); skyCv46.width = 64; skyCv46.height = 512;
        const sk46 = skyCv46.getContext('2d');
        const g46 = sk46.createLinearGradient(0, 0, 0, 512);
        g46.addColorStop(0.0, '#0284c7');
        g46.addColorStop(0.45, '#38bdf8');
        g46.addColorStop(0.75, '#fde68a');
        g46.addColorStop(1.0, '#f59e0b');
        sk46.fillStyle = g46; sk46.fillRect(0, 0, 64, 512);
        const skyDome46 = new THREE.Mesh(
          new THREE.SphereGeometry(720, 20, 14),
          new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(skyCv46), side: THREE.BackSide, fog: false })
        );
        level46Group.add(skyDome46);
        const sun46 = new THREE.Mesh(new THREE.SphereGeometry(22, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3, fog: false }));
        sun46.position.set(180, 145, -240); level46Group.add(sun46);
        const sunLight46 = new THREE.DirectionalLight(0xfde68a, 1.25);
        sunLight46.position.set(120, 110, -140); level46Group.add(sunLight46);

        // 2. Seamless Desert Sand & Ancient Sandstone Masonry Textures
        const l46SandTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#d97706'; ctx.fillRect(0, 0, w, h);
        }, 84, 84, ZULMAT_BIOME_B64.desert_sand);
        const l46DuneTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#d97706'; ctx.fillRect(0, 0, w, h);
        }, 4, 4, ZULMAT_BIOME_B64.desert_sand);
        const l46StoneTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#b45309'; ctx.fillRect(0, 0, w, h);
        }, 2, 1.5, ZULMAT_BIOME_B64.desert_stone);

        const fl = new THREE.Mesh(
          new THREE.PlaneGeometry(1300, 1300),
          new THREE.MeshLambertMaterial({ map: l46SandTex })
        );
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; level46Group.add(fl);

        // 3D Sculpted Sand Dunes (Barxanlar) across the desert
        const duneMat = new THREE.MeshLambertMaterial({ map: l46DuneTex });
        const dunePts = [
          [-55, 65, 24, 5.6], [58, 62, 26, 6.0], [-95, 18, 28, 6.8], [96, 14, 26, 6.2],
          [-68, -52, 24, 5.8], [68, -56, 26, 6.4], [-135, -85, 32, 8.2], [135, -85, 32, 8.0],
          [-145, 55, 30, 7.5], [145, 58, 30, 7.2], [0, 115, 28, 5.8], [-48, -142, 30, 7.0], [48, -142, 30, 7.0],
          [-195, 145, 34, 8.5], [195, 145, 34, 8.5], [-195, -155, 36, 9.0], [195, -155, 36, 9.0],
          [-95, 175, 30, 7.4], [95, 175, 30, 7.4], [0, -175, 32, 7.8], [-205, -20, 32, 8.0], [205, 20, 32, 8.0]
        ];
        dunePts.forEach(([dx, dz, rad, ht]) => {
          const dm = new THREE.Mesh(new THREE.SphereGeometry(rad, 16, 10), duneMat);
          dm.scale.set(1.4, ht / rad, 0.9);
          dm.position.set(dx, -ht * 0.25, dz);
          level46Group.add(dm);
        });

        // Outer Sandstone Desert Boundary (±145m)
        const stoneM = new THREE.MeshLambertMaterial({ map: l46StoneTex });
        [[0, -240, 482, 1.8], [0, 240, 482, 1.8], [-240, 0, 1.8, 482], [240, 0, 1.8, 482]].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 3.8, d), stoneM);
          m.position.set(x, 1.9, z); level46Group.add(m);
          l46Boxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Central Turquoise Oasis + Palm Tree Groves
        const oasis = new THREE.Mesh(
          new THREE.CircleGeometry(10.5, 28),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.78, roughness: 0.14, metalness: 0.25 })
        );
        oasis.rotation.x = -Math.PI / 2; oasis.position.set(0, 0.05, -28);
        level46Group.add(oasis);
        const oasis2 = new THREE.Mesh(
          new THREE.CircleGeometry(12.0, 28),
          new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.78, roughness: 0.14, metalness: 0.25 })
        );
        oasis2.rotation.x = -Math.PI / 2; oasis2.position.set(-115, 0.05, -110);
        level46Group.add(oasis2);

        [
          [-13, -22], [13, -22], [-14, -36], [14, -36], [-18, 18], [18, 18],
          [-32, -14], [32, -14], [-22, -68], [22, -68], [-58, 36], [58, 36]
        ].forEach(([px, pz], idx) => {
          loadGlbIntoGroup(idx % 2 === 0 ? 'palm_tree.glb' : 'coconut_palm.glb', level46Group, { x: px, y: 0, z: pz, rotY: idx * 0.9, targetH: 7.2 });
          l46Boxes.push({ x: px, z: pz, half: 0.75 });
        });

        // Ancient Sandstone Ruins, Step Pyramid Landmark & Colonnade Walls
        [[88, -22, 22, 3.6], [-88, -22, 22, 3.6], [115, -135, 24, 3.8]].forEach(([px, pz, baseW, stepH]) => {
          for (let s = 0; s < 3; s++) {
            const sw = baseW - s * 5.0;
            const tier = new THREE.Mesh(new THREE.BoxGeometry(sw, stepH, sw), stoneM);
            tier.position.set(px, stepH * (s + 0.5), pz);
            level46Group.add(tier);
          }
          l46Boxes.push({ x: px, z: pz, half: baseW / 2 });
        });

        [
          [-26, 28, 22, 1.8, 4.2], [26, 28, 22, 1.8, 4.2],
          [-36, -64, 24, 1.8, 4.4], [36, -64, 24, 1.8, 4.4],
          [-64, -84, 1.8, 26, 4.0], [64, -84, 1.8, 26, 4.0]
        ].forEach(([rx, rz, rw, rd, rh]) => {
          const rm = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), stoneM);
          rm.position.set(rx, rh / 2, rz); level46Group.add(rm);
          l46Boxes.push({ x: rx, z: rz, halfX: rw / 2, halfZ: rd / 2 });
        });

        // Sandstone Temple Exit Gate (unlocked from start)
        const eg = new THREE.Group(); eg.position.set(l46Exit.x, 0, l46Exit.z);
        const gateArch = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.4, 1.1), stoneM);
        gateArch.position.y = 2.2; eg.add(gateArch);
        l46Exit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.2), l46Exit.signMat); s.position.y = 3.6;
        l46Exit.light = new THREE.PointLight(0x22c55e, 2.0, 20); l46Exit.light.position.set(0, 2.8, 1.5);
        eg.add(s, l46Exit.light); level46Group.add(eg);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0.6, rotY: 0, targetH: 2.8, flatZ: true });
        loadGlbIntoGroup('exit_sign.glb', eg, { x: 0, y: 3.1, z: 0.7, rotY: 0, targetH: 0.44 });
      }

      let lManilaSpawn = new THREE.Vector3(0, 1.65, 14);
      const lManilaFiles = [], lManilaExit = { x: 0, z: -27.32, unlocked: true, signMat: null, light: null };
      function buildLevelManila() {
        lManilaBoxes.length = 0; lManilaFiles.length = 0;

        const lManilaWallTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#b5ab72'; ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = 'rgba(120,105,50,0.18)';
          for (let x = 0; x < w; x += 32) ctx.fillRect(x, 0, 12, h);
          ctx.fillStyle = '#5c4d2e'; ctx.fillRect(0, h - 32, w, 32);
        }, 4, 1, '__ZHD__:hd_075:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGAABAQEBAQAAAAAAAAAAAAAAAgEDAAT/xAAZEAEBAQEBAQAAAAAAAAAAAAAAARECMSH/xAAWAQEBAQAAAAAAAAAAAAAAAAAAAQT/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwD1yFOXcw5GBpTFwpFwBx2HjsAMdjTEwGdiY0sTAZWDY0sCwC5aSBy0gOLHQlRMdn1YuALsLHYAWDY0sGgzsDqNazqK7lpA5aQFhRIUVFx2OigjsVKA31KVGgNZ9GHSK7lpPGfJwDijCVCijF0FRzgSjfVtSgFZ9NLWfSK7mnKyjSUDhaEpSqhaoau/ALU1NTQVE1LQS+B0VZ9VFSUpWUpyitJSlZyrojTV0NdoFrrR1LQLU0dTQXqs7VtoWg//2Q==');
        const lManilaFloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#4a2511'; ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = '#291206'; ctx.lineWidth = 3;
          for (let i = 0; i <= w; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
          }
        }, 6, 6, '__ZHD__:hd_076:/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA8LDA0MCg8NDA0REA8SFyYZFxUVFy8iJBwmODE7OjcxNjU9RVhLPUFUQjU2TWlOVFteY2RjPEpsdGxgc1hhY1//2wBDARARERcUFy0ZGS1fPzY/X19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX1//wAARCABgAGADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAECAwQG/8QAKBAAAgEEAwABAwQDAAAAAAAAAAERAhIhMUFRYaEDcYETIjLwQpHh/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAED/8QAFREBAQAAAAAAAAAAAAAAAAAAABH/2gAMAwEAAhEDEQA/APIW+FKntFJ8DuMmqf2phNL5yaYnSYmk/wDFEEtdIILQ/kDOPAjwtbHieAItfSj7hYaYFM8FGNVJKpRs6bkTbauAgdPQWvs1jLFa/AqVSxwW1gSbSIEqfR2jpqtyuTRO7egMrOnA7fS11Ghz4KMnT6N0rCTN0pjARjQGLoW2/kiqn+ybumpuFHuCKqYp0pKCKukEPqRzPME1VW430QEJ7TKtXBKT3ILDClVbS/8AhVClYpFVXP2LVXpA48QQ/AuKpn89sCqU2llDh5whJxhRC9B1PlQgFNUxgzqucwuTRtS4j/YqtSmVHM2/ATqjfwN4yK5zwUUqmJt/1BD7QQ/CBDmIHEdDUrhBQm2PI1TjLBb2QJNvgtP8BEOJQT6iob1/FGdUxpFPK3BL0UR2pCIJVS6+AkgL0pjb9Kpualky0lhF01Q9AXAnPgrl18EVTOiK0uceAjP8Bnoo1lin0yY/1MZA0kVTlGb+pnCEq+yozvzoa+pnJjkpII3umNDv7gxCWiK3VXQpkznASBo36TeTOBbAu+VAOptOYnshrwX4KG6vsKeSW8k7CP/Z');

        // Outer Level 0 Corridor Floor & Ceiling (±32m)
        const outFl = new THREE.Mesh(
          new THREE.PlaneGeometry(800, 800),
          new THREE.MeshLambertMaterial({ map: l0FloorTex })
        );
        outFl.rotation.x = -Math.PI / 2; outFl.receiveShadow = true; levelManilaGroup.add(outFl);
        const cl = new THREE.Mesh(
          new THREE.PlaneGeometry(800, 800),
          new THREE.MeshLambertMaterial({ map: l0CeilTex, color: 0x9ca3af })
        );
        cl.rotation.x = Math.PI / 2; cl.position.y = 4.2; levelManilaGroup.add(cl);

        // Inner Manila Room Wooden Plank Floor (±12m = 24x24m)
        const inFl = new THREE.Mesh(
          new THREE.PlaneGeometry(24, 24),
          new THREE.MeshLambertMaterial({ map: lManilaFloorTex })
        );
        inFl.rotation.x = -Math.PI / 2; inFl.position.y = 0.02; inFl.receiveShadow = true; levelManilaGroup.add(inFl);

        // Outer Level 0 Maze surrounding the Manila Room (168m x 168m, CELL = 8m)
        const outWallM = new THREE.MeshLambertMaterial({ map: backWallTex, color: 0xbbb27a });
        const CELLM = 8.0;
        const mazeM = generateWindingMaze(21, 21, 0.25, 4);
        const rowsM = mazeM.length, colsM = mazeM[0].length;
        const wPosM = [], openOuterM = [];
        for (let r = 0; r < rowsM; r++) {
          for (let c = 0; c < colsM; c++) {
            const wx = (c - colsM / 2 + 0.5) * CELLM;
            const wz = (r - rowsM / 2 + 0.5) * CELLM;
            // Clear center 28x28m around the Manila Room + doorways
            if (Math.abs(wx) < 16.5 && Math.abs(wz) < 16.5 && r > 0 && r < rowsM - 1 && c > 0 && c < colsM - 1) continue;
            if (mazeM[r][c] === '#') {
              wPosM.push({ x: wx, z: wz });
              lManilaBoxes.push({ x: wx, z: wz, halfX: CELLM / 2, halfZ: CELLM / 2 });
            } else {
              if (Math.hypot(wx, wz) > 36) openOuterM.push({ x: wx, z: wz });
            }
          }
        }
        if (wPosM.length > 0) {
          const instM = new THREE.InstancedMesh(new THREE.BoxGeometry(CELLM, 4.2, CELLM), outWallM, wPosM.length);
          instM.frustumCulled = false;
          instM.frustumCulled = false;
          const dmM = new THREE.Object3D();
          wPosM.forEach((p, idx) => { dmM.position.set(p.x, 2.1, p.z); dmM.updateMatrix(); instM.setMatrixAt(idx, dmM.matrix); });
          instM.instanceMatrix.needsUpdate = true;
          levelManilaGroup.add(instM);
        }
        if (openOuterM.length > 0) {
          const farExM = pickRandomFarExitCell(openOuterM, lManilaSpawn);
          lManilaExit.x = farExM.x; lManilaExit.z = farExM.z;
        }

        // Inner Manila Room Walls (±12m) with 4 Doorways into Surrounding Level 0 Corridors
        const wM = new THREE.MeshLambertMaterial({ map: lManilaWallTex });
        [
          [-7.5, -12, 9.0, 0.8], [7.5, -12, 9.0, 0.8],
          [-7.5, 12, 9.0, 0.8], [7.5, 12, 9.0, 0.8],
          [-12, -7.5, 0.8, 9.0], [-12, 7.5, 0.8, 9.0],
          [12, -7.5, 0.8, 9.0], [12, 7.5, 0.8, 9.0]
        ].forEach(([x, z, w, d]) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, d), wM);
          m.position.set(x, 2.1, z); levelManilaGroup.add(m);
          lManilaBoxes.push({ x, z, halfX: w / 2, halfZ: d / 2 });
        });

        // Iconic Center Wooden Briefing Table + Chair + Warm Overhead Ceiling Light
        const woodMat = new THREE.MeshLambertMaterial({ map: lManilaFloorTex });
        const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.12, 20), woodMat);
        tblTop.position.set(0, 0.82, 0); levelManilaGroup.add(tblTop);
        const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 0.8, 12), woodMat);
        tblLeg.position.set(0, 0.4, 0); levelManilaGroup.add(tblLeg);
        lManilaBoxes.push({ x: 0, z: 0, halfX: 1.4, halfZ: 1.4 });

        const warmL = new THREE.PointLight(0xfef3c7, 1.25, 22);
        warmL.position.set(0, 3.8, 0); levelManilaGroup.add(warmL);
        const lampPanel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.12, 1.8), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
        lampPanel.position.set(0, 4.14, 0); levelManilaGroup.add(lampPanel);

        spawnGltfProp(levelManilaGroup, 'SheenChair/glTF-Binary/SheenChair.glb', 1.8, 0, 0.2, 1.0, -Math.PI / 2);
        spawnGltfProp(levelManilaGroup, 'Lantern/glTF-Binary/Lantern.glb', 0, 0.88, 0, 0.48, 0);
        loadGlbIntoGroup('bookshelf.glb', levelManilaGroup, { x: -9.5, y: 0, z: -9.5, rotY: 0.5, targetH: 2.5 });
        loadGlbIntoGroup('cabinet.glb', levelManilaGroup, { x: 9.5, y: 0, z: -9.5, rotY: -0.5, targetH: 1.05 });

        // Exit Door in North Outer Corridor (z = -30, unlocked from start)
        const eg = new THREE.Group(); eg.position.set(lManilaExit.x, 0, lManilaExit.z);
        lManilaExit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.45, 0.35), lManilaExit.signMat); s.position.y = 3.1;
        lManilaExit.light = new THREE.PointLight(0x22c55e, 1.8, 12); lManilaExit.light.position.set(0, 2.4, 1.2);
        eg.add(s, lManilaExit.light); levelManilaGroup.add(eg);
        loadGlbIntoGroup('door.glb', eg, { x: 0, y: 0, z: 0.1, rotY: 0, targetH: 2.8, flatZ: true });
        loadGlbIntoGroup('exit_sign.glb', eg, { x: 0, y: 2.92, z: 0.28, rotY: 0, targetH: 0.44 });
      }

      let lMirrorSpawn = new THREE.Vector3(0, 1.65, 24), lMirrorMonsterSpawn = new THREE.Vector3(0, 0, -24);
      const lMirrorShards = [], lMirrorExit = { x: 0, z: -56, unlocked: true, signMat: null, light: null };
      function buildLevelMirror() {
        lMirrorBoxes.length = 0; lMirrorShards.length = 0;
        const CELLM = 8.0, HM = 5.2;
        const mazeM = generateWindingMaze(23, 23, 0.24, 4);
        const rowsM = mazeM.length, colsM = mazeM[0].length;

        const lMirFloorTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#090414'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = 'rgba(192,132,252,0.28)'; ctx.lineWidth = 3; for (let i = 0; i <= w; i += 64) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke(); }
        }, colsM, rowsM, ZULMAT_BIOME_B64.mirror_floor);
        const lMirGlassTex = makeL9Tex((ctx, w, h) => {
          ctx.fillStyle = '#a78bfa'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#ede9fe'; ctx.lineWidth = 8; ctx.strokeRect(12, 12, w - 24, h - 24); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(40, 40, 80, h - 80);
        }, 2, 1, ZULMAT_BIOME_B64.mirror_glass);

        const fl = new THREE.Mesh(
          new THREE.PlaneGeometry(colsM * CELLM, rowsM * CELLM),
          new THREE.MeshStandardMaterial({ map: lMirFloorTex, roughness: 0.14, metalness: 0.78 })
        );
        fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; levelMirrorGroup.add(fl);
        const cl = new THREE.Mesh(
          new THREE.PlaneGeometry(colsM * CELLM, rowsM * CELLM),
          new THREE.MeshBasicMaterial({ color: 0x05020d })
        );
        cl.rotation.x = Math.PI / 2; cl.position.y = HM; levelMirrorGroup.add(cl);

        const mirMat = new THREE.MeshStandardMaterial({
          map: lMirGlassTex, color: 0xddd6fe, roughness: 0.08, metalness: 0.88, transparent: true, opacity: 0.78
        });
        const wPosM = [], openMir = [];
        for (let r = 0; r < rowsM; r++) {
          for (let c = 0; c < colsM; c++) {
            const wx = (c - colsM / 2 + 0.5) * CELLM;
            const wz = (r - rowsM / 2 + 0.5) * CELLM;
            if (mazeM[r][c] === '#') {
              wPosM.push({ x: wx, z: wz });
              lMirrorBoxes.push({ x: wx, z: wz, halfX: CELLM / 2, halfZ: CELLM / 2 });
            } else {
              openMir.push({ x: wx, z: wz });
            }
          }
        }
        if (wPosM.length > 0) {
          const instMir = new THREE.InstancedMesh(new THREE.BoxGeometry(CELLM, HM, CELLM), mirMat, wPosM.length);
          instMir.frustumCulled = false;
          instMir.frustumCulled = false;
          const dmMir = new THREE.Object3D();
          wPosM.forEach((p, idx) => { dmMir.position.set(p.x, HM / 2, p.z); dmMir.updateMatrix(); instMir.setMatrixAt(idx, dmMir.matrix); });
          instMir.instanceMatrix.needsUpdate = true; levelMirrorGroup.add(instMir);
        }

        const sp = openMir[1] || { x: 0, z: 24 }; lMirrorSpawn.set(sp.x, 1.65, sp.z);
        const ms = openMir[Math.floor(openMir.length * 0.72)] || { x: 0, z: -24 }; lMirrorMonsterSpawn.set(ms.x, 0, ms.z);

        // Ornate Mirror Frames & Eerie Violet Corridor Lights along the Mirror Labyrinth
        const mirFrameCoords = [];
        const stepMir = Math.max(8, Math.floor(openMir.length / 14));
        for (let i = 6; i < openMir.length - 6; i += stepMir) {
          const cell = openMir[i];
          if (Math.hypot(cell.x - sp.x, cell.z - sp.z) < 10) continue;
          if (i % 2 === 0) {
            loadGlbIntoGroup('mirror_frame.glb', levelMirrorGroup, { x: cell.x, y: 0, z: cell.z, rotY: (i % 4) * (Math.PI / 2), targetH: 3.6 }); mirFrameCoords.push([cell.x, cell.z]);
          }
          const pt = new THREE.PointLight(i % 2 === 0 ? 0xc084fc : 0xe879f9, 1.15, 16);
          pt.position.set(cell.x, 3.8, cell.z);
          levelMirrorGroup.add(pt);
        }

        const ex = pickRandomFarExitCell(openMir, lMirrorSpawn);
        lMirrorExit.x = ex.x; lMirrorExit.z = ex.z;
        const eg = new THREE.Group(); eg.position.set(ex.x, 0, ex.z);
        lMirrorExit.signMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
        const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.35), lMirrorExit.signMat); s.position.y = 3.2;
        lMirrorExit.light = new THREE.PointLight(0x22c55e, 1.9, 14); lMirrorExit.light.position.set(0, 2.4, 1.2);
        eg.add(s, lMirrorExit.light); levelMirrorGroup.add(eg); snapExitToWall(eg, lMirrorExit, lMirrorBoxes);
        loadGlbIntoGroup('double_door.glb', eg, { x: 0, y: 0, z: 0.2, rotY: 0, targetH: 2.9, flatZ: true });
        // Real-Time 3D Player Reflection inside Mirrors (uses selected player skin GLB!)
        window.__zulmatMirrorRef = { group: new THREE.Group(), mixer: null, coords: mirFrameCoords };
        const refLight = new THREE.PointLight(0xe9d5ff, 1.4, 7);
        refLight.position.set(0, 2.1, 0.8);
        window.__zulmatMirrorRef.group.add(refLight);
        window.__zulmatMirrorRef.group.visible = false;
        levelMirrorGroup.add(window.__zulmatMirrorRef.group);
        if (typeof gltfLoader !== 'undefined') {
          const sk = LSget('zulmat_player_skin') || 'businessman';
          const skFile = ({ businessman: 'player_businessman.glb', tvman: 'player_tvman.glb', casual: 'player_casual.glb', man: 'player_man.glb', girl: 'player_girl.glb', hazmat: 'player_hazmat.glb', survivor: 'player_survivor.glb', anime_boy: 'player_anime_boy.glb', anime_girl: 'player_anime_girl.glb', fashion_girl: 'player_fashion_girl.glb' })[sk] || 'player_businessman.glb';
          gltfLoader.load(REPO_GLB_BASE + skFile, (gltf) => {
            if (!window.__zulmatMirrorRef) return;
            const m = gltf.scene;
            if (window.__zulmatNormalizeRigged) window.__zulmatNormalizeRigged(m, 1.72);
            window.__zulmatMirrorRef.group.add(m);
            if (gltf.animations && gltf.animations.length) {
              window.__zulmatMirrorRef.mixer = new THREE.AnimationMixer(m);
              window.__zulmatMirrorRef.mixer.clipAction(gltf.animations[0]).play();
            }
          }, undefined, () => {});
        }
      }

      // ============================================================
      // UNIVERSAL BONUS COLLECTIBLES: Almond Water (100% Restore) + Secret VHS Tapes
      // ============================================================
      const bonusPickups = [];
      function spawnBonusItem(group, zoneName, x, y, z, type) {
        if (typeof spawnGroundPedestal === 'function' && zoneName !== 'level7' && zoneName !== 'level37' && zoneName !== 'level922') {
          const _px = spawnGroundPedestal(group, x, z, (bonusPickups.length % 4) * (Math.PI / 2)); x = _px.x; z = _px.z;
        }
        const g = new THREE.Group();
        const restY = (zoneName === 'level7' || zoneName === 'level37' || zoneName === 'level922') ? 0.02 : 0.92;
        g.position.set(x, restY, z);
        if (type === 'radar') {
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.30, 0.08),
            new THREE.MeshBasicMaterial({ color: 0x22c55e })
          );
          g.add(box);
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup('radar.glb', g, { x: 0, y: 0, z: 0, rotY: 0, targetH: 0.34 });
            box.visible = false;
          }
          group.add(g);
          bonusPickups.push({ zone: zoneName, x, z, type: 'radar', mesh: g, taken: false });
          return;
        } else if (type === 'emp') {
          const core = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.13, 0.34, 10),
            new THREE.MeshBasicMaterial({ color: 0x2dd4bf })
          );
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.15, 0.022, 6, 14),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
          );
          ring.rotation.x = Math.PI / 2;
          g.add(core, ring);
          group.add(g);
          bonusPickups.push({ zone: zoneName, x, z, type: 'emp', mesh: g, taken: false });
          return;
        } else if (type === 'almond') {
          const bottle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.16, 0.45, 10),
            new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
          );
          g.add(bottle);
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup('almond_water.glb', g, { x: 0, y: 0, z: 0, rotY: 0, targetH: 0.46 });
            bottle.visible = false;
          }
        } else {
          const tape = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.24, 0.10),
            new THREE.MeshBasicMaterial({ color: 0x18181b })
          );
          const label = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.12, 0.11),
            new THREE.MeshBasicMaterial({ color: 0xfacc15 })
          );
          g.add(tape, label);
          const casIdx = (bonusPickups.filter((b) => b.type !== 'almond').length % 6) + 1;
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup('cassette_1.glb', g, { x: 0, y: 0, z: 0, rotY: 0, targetH: 0.055 });
            tape.visible = false;
            label.visible = false;
          }
          group.add(g);
          bonusPickups.push({ zone: zoneName, x, z, type, casIdx, mesh: g, taken: false });
          return;
        }
        group.add(g);
        bonusPickups.push({ zone: zoneName, x, z, type, mesh: g, taken: false });
      }
      // Spawn Almond Water & 1 Unique Lore Cassette in EVERY ONE of the 31 Levels!
      // Spawn Radar pickups across levels so players can find them in-world
      try {
        [
          [level0Group, 'level0', 16, 0, -14],
          [level1Group, 'level1', -18, 0, 12],
          [level2Group, 'level2', 12, 0, -24],
          [level3Group, 'level3', -14, 0, -16],
          [level4Group, 'level4', 18, 0, 18],
          [level5Group, 'level5', -16, 0, 14],
          [level7Group, 'level7', 10, 0, -18],
          [level14Group, 'level14', -14, 0, -14],
          [level15Group, 'level15', 14, 0, -14],
          [level33Group, 'level33', -16, 0, 16],
          [level36Group, 'level36', 16, 0, -12],
          [level37Group, 'level37', 8, 0, -28],
          [levelFunGroup, 'levelfun', -14, 0, -18],
          [levelRunGroup, 'levelrun', 0, 0, -22]
        ].forEach(([grp, zn, rx, ry, rz]) => {
          if (grp) spawnBonusItem(grp, zn, rx, ry, rz, 'radar');
        });
      } catch (e) {}

      const ZONE_CASSETTE_KEY = {
        level0: 'cas_0', levelmanila: 'cas_manila', level1: 'cas_1', level2: 'cas_2',
        level3: 'cas_3', level4: 'cas_4', level5: 'cas_5', level6: 'cas_6',
        level7: 'cas_7', level8: 'cas_8', level61: 'cas_61', level9: 'cas_9',
        level10: 'cas_10', level11: 'cas_11', level14: 'cas_14', level15: 'cas_15',
        level22: 'cas_22', level33: 'cas_33', level36: 'cas_36', level37: 'cas_37',
        level46: 'cas_46', level188: 'cas_188', level974: 'cas_974', levelmirror: 'cas_mirror',
        levelrun: 'cas_run', levelfun: 'cas_fun', level94: 'cas_94', levelend: 'cas_end',
        levelshady: 'cas_shady', level922: 'cas_922', level3999: 'cas_3999'
      };
      if (openCells && openCells.length > 20) {
        const v1 = openCells[Math.floor(openCells.length * 0.14)];
        const v2 = openCells[Math.floor(openCells.length * 0.48)];
        if (v1) spawnVentDuct(level0Group, wallBoxes, v1.x, v1.z, 5.6, 0);
        if (v2) spawnVentDuct(level0Group, wallBoxes, v2.x, v2.z, 5.6, Math.PI / 2);
        const j1 = openCells[Math.floor(openCells.length * 0.28)];
        const j2 = openCells[Math.floor(openCells.length * 0.62)];
        if (j1) {
          spawnJumpLedge(level0Group, 'level0', j1.x - 1.7, j1.z, 2.2, 2.2, 0.85);
          spawnJumpLedge(level0Group, 'level0', j1.x + 1.7, j1.z, 2.2, 2.2, 1.35);
        }
        if (j2) spawnJumpLedge(level0Group, 'level0', j2.x, j2.z, 2.6, 2.6, 1.05);
        const cCas0 = openCells[Math.floor(openCells.length * 0.22)];
        if (cCas0) spawnBonusItem(level0Group, 'level0', cCas0.x, 1.05, cCas0.z, 'vhs');
        [0.33, 0.55, 0.72].forEach((f) => {
          const c = openCells[Math.floor(openCells.length * f)];
          if (c) spawnBonusItem(level0Group, 'level0', c.x, 1.05, c.z, 'almond');
        });
      }
      const EXTRA_ZONE_BONUS_SPECS = {
        levelmanila: { grp: levelManilaGroup, cas: [6, -6], alm: [[-6, 6]] },
        level1: { grp: level1Group, cas: [24, 18], alm: [[-24, -18], [0, -45]] },
        level2: { grp: level2Group, cas: [8, -16], alm: [[-8, 16]] },
        level3: { grp: level3Group, cas: [16, -16], alm: [[-16, 16]] },
        level4: { grp: level4Group, cas: [14, -14], alm: [[-14, 14]] },
        level5: { grp: level5Group, cas: [12, -18], alm: [[-12, 18]] },
        level6: { grp: level6Group, cas: [-22, -22], alm: [[18, 18], [28, -14]] },
        level7: { grp: level7Group, cas: [14, -14], alm: [[-14, 14]] },
        level8: { grp: level8Group, cas: [22, -20], alm: [[-18, 16], [0, 32]] },
        level61: { grp: level61Group, cas: [8, -8], alm: [[-8, 8]] },
        level9: { grp: level9Group, cas: [18, -18], alm: [[-18, 18]] },
        level10: { grp: level10Group, cas: [20, -20], alm: [[-20, 20]] },
        level11: { grp: level11Group, cas: [22, -22], alm: [[-22, 22]] },
        level14: { grp: level14Group, cas: [16, -16], alm: [[-16, 16]] },
        level15: { grp: level15Group, cas: [16, -16], alm: [[-16, 16]] },
        level22: { grp: level22Group, cas: [18, -18], alm: [[-18, 18]] },
        level33: { grp: level33Group, cas: [26, -12], alm: [[-26, 12], [0, 18]] },
        level36: { grp: level36Group, cas: [24, -12], alm: [[-24, 8], [0, 14]] },
        level37: { grp: level37Group, cas: [10, -110], alm: [[-10, -40], [0, -180]] },
        level46: { grp: level46Group, cas: [18, -18], alm: [[-18, 18]] },
        level188: { grp: level188Group, cas: [12, 0], alm: [[-12, 0]] },
        level974: { grp: level974Group, cas: [14, 2], alm: [[-14, 2]] },
        levelmirror: { grp: levelMirrorGroup, cas: [12, -12], alm: [[-12, 12]] },
        levelrun: { grp: levelRunGroup, cas: [0, -35], alm: [[0, -85]] },
        levelfun: { grp: levelFunGroup, cas: [14, -14], alm: [[-14, 14]] },
        level94: { grp: level94Group, cas: [18, -18], alm: [[-18, 18]] },
        levelend: { grp: levelEndGroup, cas: [10, -10], alm: [[-10, 10]] },
        levelshady: { grp: levelShadyGroup, cas: [16, -16], alm: [[-16, 16]] },
        level922: { grp: level922Group, cas: [4, -4], alm: [[-4, 4]] },
        level3999: { grp: level3999Group, cas: [20, -8], alm: [[-20, 8], [0, -16]] }
      };
      function spawnZoneBonusItems(zoneName) {
        const spec = EXTRA_ZONE_BONUS_SPECS[zoneName];
        if (!spec || !spec.grp) return;
        for (let i = bonusPickups.length - 1; i >= 0; i--) {
          if (bonusPickups[i].zone === zoneName) bonusPickups.splice(i, 1);
        }
        spawnBonusItem(spec.grp, zoneName, spec.cas[0], 1.05, spec.cas[1], 'vhs');
        spec.alm.forEach(([px, pz]) => spawnBonusItem(spec.grp, zoneName, px, 1.05, pz, 'almond'));
      }

      const CRYPTIC_WHISPERS = [
        "MEN BU YO'LAKDAN OLDIN O'TGANMIDIM?",
        "ORQANGDA KIMDIR TO'XTADI...",
        "CHIQISH ESHIKLARI DOIM HAM HAQIQIY EMAS.",
        "SIGNAL YO'QOLMOQDA... [1996-07-14]",
        "QADAMLAR OVOZI SENIKI EMAS.",
        "QORA GLITCH DEVORLARGA TEGMA — NO-CLIP!",
        "DEVORLAR SEKIN SURILAYOTGANGA O'XSHAYDI...",
        "BU YERDA VAQT O'TMAYAPTI."
      ];

      function updatePsychologicalHorror(dt, animT) {
        if (state.zone === 'metro_lobby' || state.zone === 'level61') {
          phantomWatcher.visible = false;
          state.sanity = Math.min(100, state.sanity + dt * 8);
          return;
        }
        if (state.noclipCooldown > 0) state.noclipCooldown -= dt;

        // 1. Check No-Clip Glitch Anomaly collision -> unexpected level slip!
        for (let i = 0; i < noclipAnomalies.length; i++) {
          const na = noclipAnomalies[i];
          if (na.zone !== state.zone) continue;
          na.mesh.rotation.y = Math.sin(animT * 1.4 + i) * 0.15;
          if (state.noclipCooldown <= 0 && Math.hypot(state.pos.x - na.x, state.pos.z - na.z) < 1.55) {
            state.noclipCooldown = 5.0;
            Sound.blackout();
            showToast(na.hint, true);
            setTimeout(() => { resetGame(na.destLvl); }, 650);
            return;
          }
        }

        // 1b. Animate floating upside-down chairs & static TVs + detect nearby Strange Interconnected Doors
        for (let i = 0; i < floatingWeirdObjs.length; i++) {
          const fw = floatingWeirdObjs[i];
          fw.mesh.position.y = fw.baseY + Math.sin(animT * 1.1 + fw.phase) * 0.24;
          fw.mesh.rotation.y += dt * 0.28;
        }
        state.nearStrangeDoor = null;
        for (let i = 0; i < liminalDoors.length; i++) {
          const ld = liminalDoors[i];
          if (ld.zone !== state.zone) continue;
          if (Math.hypot(state.pos.x - ld.x, state.pos.z - ld.z) < 2.6) {
            state.nearStrangeDoor = ld;
            elInteractBtn.classList.add('visible');
            elInteractLbl.textContent = ld.label;
            break;
          }
        }

        // 2. Subtle Sanity Drain in darkness / isolation
        const drain = (!state.flashOn ? 1.8 : 0.45);
        state.sanity = Math.max(0, state.sanity - drain * dt);

        // 3. Cryptic Psychological Whispers & Phantom Footsteps
        state.whisperTimer -= dt;
        if (state.whisperTimer <= 0) {
          state.whisperTimer = 20 + Math.random() * 18;
          const msg = CRYPTIC_WHISPERS[Math.floor(Math.random() * CRYPTIC_WHISPERS.length)];
          showToast(msg);
          if (Math.random() < 0.55) Sound.footstep(false); // Phantom footstep behind you!
        }

        // 4. Peripheral Shadow Watcher (appears 13m away; VANISHES the instant you look directly at it!)
        if (state.phantomActive) {
          state.phantomTimer -= dt;
          const toP = new THREE.Vector3(
            phantomWatcher.position.x - state.pos.x,
            0,
            phantomWatcher.position.z - state.pos.z
          );
          const distP = toP.length();
          toP.normalize();
          const lookDir = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw)).normalize();
          const dot = toP.dot(lookDir);
          phantomWatcher.lookAt(state.pos.x, phantomWatcher.position.y, state.pos.z);
          if (state.phantomTimer <= 0 || distP < 4.5 || (dot > 0.94 && state.phantomTimer < 4.2)) {
            phantomWatcher.visible = false;
            state.phantomActive = false;
            if (dot > 0.94) Sound.footstep(true);
          }
        } else {
          state.anomalyTimer -= dt;
          if (state.anomalyTimer <= 0) {
            state.anomalyTimer = 24 + Math.random() * 20;
            // Spawn Shadow Watcher slightly off-center (peripheral vision!) 13m ahead
            const sideOff = (Math.random() > 0.5 ? 1 : -1) * 0.58;
            const ang = state.yaw + sideOff;
            const px = state.pos.x - Math.sin(ang) * 13.5;
            const pz = state.pos.z - Math.cos(ang) * 13.5;
            const py = (state.zone === 'level94') ? getDreamHillY(px, pz) : 0;
            phantomWatcher.position.set(px, py, pz);
            phantomWatcher.visible = true;
            state.phantomActive = true;
            state.phantomTimer = 5.0;
          }
        }
      }

      // --- Load REAL Internet 3D GLB Props across Level 1      // --- Load REAL Internet 3D GLB Props across Level 1, Level 2, Level 37 (DON'T SPLASH), and Level ! ---
            function loadExtraPropsForLevel(targetLvl) {
        const EXTRA_GLBS = [
          // Level 1 (Habitable Zone): abandoned supply chests, hanging barn lamps, damaged helmets & coolers
          { lvl: 1, group: level1Group, boxes: l1Boxes, url: REPO_GLB_BASE + 'cabinet.glb', h: 0.9, solid: true, spots: [{ x: -18, z: 22, rot: 0.4 }, { x: 46, z: 14, rot: 1.5 }, { x: -18, z: -42, rot: 2.6 }] },
          { lvl: 1, group: level1Group, boxes: l1Boxes, url: REPO_GLB_BASE + 'vending_machine.glb', h: 2.15, solid: true, spots: [{ x: 26, z: 24, rot: Math.PI }, { x: 62, z: 4, rot: -Math.PI / 2 }] },
          { lvl: 1, group: level1Group, boxes: l1Boxes, url: REPO_GLB_BASE + 'streetlamp.glb', h: 0.85, ceilingY: 4.5, spots: [{ x: 0, z: 10 }, { x: 0, z: -12 }, { x: 0, z: -48 }, { x: 48, z: 0 }] },
          { lvl: 1, group: level1Group, boxes: l1Boxes, url: REPO_GLB_BASE + 'cabinet.glb', h: 0.85, yOff: 0, spots: [{ x: -16, z: 14, rot: 0.7 }, { x: 24, z: -42, rot: 2.1 }] },

          // Level 2 (Pipe Dreams): industrial lanterns, supply chests & vintage boomboxes in tunnel corners
          { lvl: 2, group: level2Group, boxes: l2Boxes, url: REPO_GLB_BASE + 'streetlamp.glb', h: 2.6, solid: true, spots: [{ x: -75, z: 75, rot: 0.4 }, { x: 0, z: 26, rot: 0 }, { x: 52, z: -52, rot: 2.2 }] },
          { lvl: 2, group: level2Group, boxes: l2Boxes, url: REPO_GLB_BASE + 'cabinet.glb', h: 0.85, solid: true, spots: [{ x: -52, z: 26, rot: 0.5 }, { x: 26, z: -26, rot: 1.8 }] },
          { lvl: 2, group: level2Group, boxes: l2Boxes, url: REPO_GLB_BASE + 'streetlamp.glb', h: 0.75, ceilingY: 3.85, spots: [{ x: -52, z: 52 }, { x: 0, z: 0 }, { x: 52, z: -26 }] },

          // Level 37 (DON'T SPLASH): Poolrooms explorer gear on Dry Safe Islands (lanterns, water bottles, tripod camera, damaged helmet!)
          { lvl: 37, group: level37Group, boxes: l37Boxes, url: REPO_GLB_BASE + 'streetlamp.glb', h: 2.8, yOff: 0.9, spots: [{ x: -3.5, z: 16.5, rot: 0.3 }, { x: 3.5, z: 16.5, rot: -0.3 }, { x: -3.6, z: -164.5, rot: 0.2 }, { x: 3.6, z: -164.5, rot: -0.2 }] },
          { lvl: 37, group: level37Group, boxes: l37Boxes, url: REPO_GLB_BASE + 'crt_pc.glb', h: 1.4, yOff: 0.9, spots: [{ x: 2.8, z: -18.5, rot: 2.6 }] },
          { lvl: 37, group: level37Group, boxes: l37Boxes, url: REPO_GLB_BASE + 'almond_water.glb', h: 0.34, yOff: 0.9, spots: [{ x: -2.4, z: -41.5, rot: 0 }, { x: 2.4, z: -68.5, rot: 1.1 }] },
          { lvl: 37, group: level37Group, boxes: l37Boxes, url: REPO_GLB_BASE + 'cabinet.glb', h: 0.38, yOff: 0.9, spots: [{ x: -2.5, z: -94.0, rot: 0.8 }] },

          // Level ! (Run For Your Life!): overturned hospital chairs along walls
          { lvl: 'run', group: levelRunGroup, boxes: lRunBoxes, url: REPO_GLB_BASE + 'bench.glb', h: 1.0, spots: [{ x: -3.1, z: -36, rot: 1.2 }, { x: 3.1, z: -92, rot: -1.4 }, { x: -3.1, z: -180, rot: 0.9 }, { x: 3.1, z: -290, rot: -1.1 }] }
        ];

        EXTRA_GLBS.filter((item) => item.lvl === targetLvl).forEach((item) => {
          try {
            gltfLoader.load(
              item.url,
              (gltf) => {
                const srcObj = gltf.scene;
                stripGltfLights(srcObj);
                srcObj.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(srcObj);
                const sz = new THREE.Vector3(), ctr = new THREE.Vector3();
                box.getSize(sz); box.getCenter(ctr);
                const sc = item.h / (sz.y || 1);
                item.spots.forEach((sp) => {
                  const cl = srcObj.clone();
                  cl.scale.setScalar(sc);
                  const yPos = item.ceilingY !== undefined
                    ? (item.ceilingY - sz.y * sc)
                    : ((-box.min.y * sc) + (item.yOff || 0));
                  cl.position.set(sp.x - ctr.x * sc, yPos, sp.z - ctr.z * sc);
                  cl.rotation.y = sp.rot || 0;
                  item.group.add(cl);
                  if (item.solid && item.boxes) {
                    cl.updateMatrixWorld(true);
                    const pb = new THREE.Box3().setFromObject(cl);
                    const psz = new THREE.Vector3(), pctr = new THREE.Vector3();
                    pb.getSize(psz); pb.getCenter(pctr);
                    item.boxes.push({
                      x: pctr.x, z: pctr.z,
                      halfX: Math.min(1.0, Math.max(0.32, psz.x * 0.42)),
                      halfZ: Math.min(1.0, Math.max(0.32, psz.z * 0.42)),
                      isProp: true
                    });
                  }
                });
              },
              undefined,
              () => {}
            );
          } catch (e) {}
        });
      }


      // --- Lazy-Build & GPU Dispose Registry (30 Extra Levels) ---
      const LEVEL_BUILDERS = {
        1: { group: level1Group, build: buildLevel1HabitableZone, arrays: [l1Boxes, l1FuelCans, l1Generators, l1Lockers], built: false },
        37: { group: level37Group, build: buildLevel37DontSplash, arrays: [l37Boxes, l37Pebbles, l37Platforms, l37Switches], built: false },
        2: { group: level2Group, build: buildLevel2PipeDreams, arrays: [l2Boxes, l2Breakers, l2Lockers, l2OpenCells, l2SteamVents], built: false },
        'run': { group: levelRunGroup, build: buildLevelRunForYourLife, arrays: [lRunAlarmLights, lRunBoxes], built: false },
        'fun': { group: levelFunGroup, build: buildLevelFun, arrays: [lFunBalloons, lFunBoxes, lFunGifts, lFunLockers, lFunOpenCells], built: false },
        94: { group: level94Group, build: buildLevel94, arrays: [l94Boxes, l94Houses, l94Orbs, l94SirenPoles, l94TrapDoors], built: false },
        922: { group: level922Group, build: buildLevel922, arrays: [l922Plaques], built: false },
        9: { group: level9Group, build: buildLevel9, arrays: [l9Boxes, l9FuseBoxes, l9Lamps], built: false },
        10: { group: level10Group, build: buildLevel10, arrays: [l10Boxes, l10Radios], built: false },
        11: { group: level11Group, build: buildLevel11, arrays: [l11Boxes, l11Cards], built: false },
        'end': { group: levelEndGroup, build: buildLevelEnd, arrays: [lEndBoxes, lEndDisks], built: false },
        61: { group: level61Group, build: buildLevel61, arrays: [l61Boxes, l61Counters], built: false },
        3: { group: level3Group, build: buildLevel3, arrays: [l3Arcs, l3Boxes, l3Breakers, l3Lockers, l3OpenCells], built: false },
        4: { group: level4Group, build: buildLevel4, arrays: [l4Badges, l4Boxes, l4Coolers, l4OpenCells, l4WindowTraps], built: false },
        5: { group: level5Group, build: buildLevel5, arrays: [l5Boxes, l5Keys, l5Lockers, l5OpenCells, l5RoomDoors], built: false },
        6: { group: level6Group, build: buildLevel6, arrays: [l6Boxes, l6OpenCells, l6Switches], built: false },
        7: { group: level7Group, build: buildLevel7, arrays: [l7Buoys, l7Docks], built: false },
        8: { group: level8Group, build: buildLevel8, arrays: [l8Boxes, l8Crystals, l8OpenCells], built: false },
        188: { group: level188Group, build: buildLevel188, arrays: [l188Boxes, l188Tvs], built: false },
        974: { group: level974Group, build: buildLevel974, arrays: [l974Boxes, l974Items], built: false },
        3999: { group: level3999Group, build: buildLevel3999, arrays: [l3999Boxes, l3999Tasks], built: false },
        33: { group: level33Group, build: buildLevel33, arrays: [l33Boxes, l33Nodes], built: false },
        36: { group: level36Group, build: buildLevel36, arrays: [l36Boxes, l36Tickets], built: false },
        'shady': { group: levelShadyGroup, build: buildLevelShady, arrays: [lShadyAnomalies, lShadyBoxes, lShadyOpenCells], built: false },
        14: { group: level14Group, build: buildLevel14, arrays: [l14Boxes, l14Nodes], built: false },
        15: { group: level15Group, build: buildLevel15, arrays: [l15Boxes, l15Cores, l15OpenCells], built: false },
        22: { group: level22Group, build: buildLevel22, arrays: [l22Boxes, l22Switches], built: false },
        46: { group: level46Group, build: buildLevel46, arrays: [l46Boxes, l46Obelisks], built: false },
        'manila': { group: levelManilaGroup, build: buildLevelManila, arrays: [lManilaBoxes, lManilaFiles], built: false },
        'mirror': { group: levelMirrorGroup, build: buildLevelMirror, arrays: [lMirrorBoxes, lMirrorShards], built: false }
      };
      function disposeLevelGroup(lvl) {
        const entry = LEVEL_BUILDERS[lvl];
        if (!entry || !entry.built) return;
        if (typeof monsterGroup !== 'undefined' && monsterGroup && monsterGroup.parent === entry.group) {
          monsterGroup.visible = false;
          scene.add(monsterGroup);
        }
        entry.group.traverse((obj) => {
          if (obj.userData && obj.userData._sharedGlb) return;
          if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
          mats.forEach((m) => {
            if (!m || (m.userData && m.userData._sharedGlb)) return;
            ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap', 'alphaMap', 'lightMap'].forEach((tk) => {
              const tx = m[tk];
              if (tx && !(tx.userData && tx.userData._sharedGlb) && tx.dispose) tx.dispose();
            });
            if (m.dispose) m.dispose();
          });
        });
        entry.group.clear();
        entry.arrays.forEach((arr) => { if (arr) arr.length = 0; });
        const zTag = typeof lvl === 'string' ? 'level' + lvl : 'level' + String(lvl);
        for (let wi = walkPlatforms.length - 1; wi >= 0; wi--) {
          if (walkPlatforms[wi].zone === zTag) walkPlatforms.splice(wi, 1);
        }
        entry.built = false;
      }
      function ensureLevelBuilt(lvl) {
        Object.keys(LEVEL_BUILDERS).forEach((k) => {
          const key = isNaN(k) ? k : Number(k);
          if (key !== lvl && LEVEL_BUILDERS[k].built) disposeLevelGroup(key);
        });
        const entry = LEVEL_BUILDERS[lvl];
        if (entry && !entry.built) {
          entry.build();
          entry.built = true;
          const zKey = typeof lvl === 'string' ? 'level' + lvl : 'level' + String(lvl);
          if (typeof loadExtraPropsForLevel === 'function') loadExtraPropsForLevel(lvl);
          if (typeof window.__zulmatDecorateExtraLevel === 'function') window.__zulmatDecorateExtraLevel(lvl);
          if (typeof window.__zulmatBuildCrawlVentsForLevel === 'function') window.__zulmatBuildCrawlVentsForLevel(lvl);
          if (typeof spawnZoneBonusItems === 'function') spawnZoneBonusItems(zKey);
          // Inject crouch-under vent tunnels & jump-over ledges into every indoor level!
          if (lvl !== 922 && lvl !== 'run' && lvl !== 7 && lvl !== 'end' && lvl !== 'manila') {
            const boxMap = {
              1: l1Boxes, 2: l2Boxes, 37: l37Boxes, fun: lFunBoxes, 3: l3Boxes, 4: l4Boxes,
              5: l5Boxes, 6: l6Boxes, 8: l8Boxes, 9: l9Boxes, 10: l10Boxes, 11: l11Boxes,
              14: l14Boxes, 15: l15Boxes, 22: l22Boxes, 33: l33Boxes, 36: l36Boxes,
              46: l46Boxes, 61: l61Boxes, 188: l188Boxes, 974: l974Boxes, 3999: l3999Boxes,
              shady: lShadyBoxes, mirror: lMirrorBoxes
            };
            const openMap = {
              2: l2OpenCells, fun: lFunOpenCells, 3: l3OpenCells, 4: l4OpenCells,
              5: l5OpenCells, 6: l6OpenCells, 8: l8OpenCells, 15: l15OpenCells, shady: lShadyOpenCells
            };
            const targetBoxes = boxMap[lvl] || [];
            const cells = openMap[lvl];
            if (cells && cells.length > 16) {
              [0.18, 0.44, 0.72].forEach((frac, idx) => {
                const c = cells[Math.floor(cells.length * frac)];
                if (c) {
                  spawnVentDuct(entry.group, targetBoxes, c.x, c.z, 5.2, idx % 2 === 0 ? 0 : Math.PI / 2);
                }
              });
              [0.29, 0.57, 0.83].forEach((frac, idx) => {
                const c = cells[Math.floor(cells.length * frac)];
                if (c) {
                  spawnJumpLedge(entry.group, zKey, c.x, c.z, 2.5, 2.5, 0.9 + (idx % 2) * 0.35);
                }
              });
            } else {
              const baseSpots = [[-14, 14], [16, -12], [-18, -16]];
              baseSpots.forEach(([ox, oz], idx) => {
                if (lvl !== 37) spawnVentDuct(entry.group, targetBoxes, ox, oz, 4.8, idx % 2 === 0 ? 0 : Math.PI / 2);
                const baseY = (lvl === 37) ? 0.9 : 0;
                if (baseY === 0) spawnJumpLedge(entry.group, zKey, -ox * 0.8, oz * 0.8, 2.4, 2.4, 0.95);
              });
            }
          }
        }
      }

      // --- Game State ---
      const DIFFS = {
        easy: { mSpeed: 2.3, chaseSpeed: 3.55, sight: 10.5, batDrain: 0.85 },
        normal: { mSpeed: 2.75, chaseSpeed: 4.15, sight: 13.0, batDrain: 1.15 },
        hard: { mSpeed: 3.15, chaseSpeed: 4.65, sight: 16.0, batDrain: 1.55 }
      };



      window.extraLoreNotes = [];
      (function setupExtraZoneLoreNotes() {
        const SPECS = {
          level1: {
            x: 6, z: -6,
            uz: ["QOG'OZ #06: YASHASH ZONASI", "Level 1 qorong'u omboriga xush kelibsiz. Chiroqlar o'chganda (Blackout) qizil benzin kanistrasini topib generatorlarni yoqing."],
            en: ["NOTE #06: HABITABLE ZONE", "Welcome to Level 1's dark warehouse. During blackouts, grab a red fuel jerrycan and power up the generators."],
            ru: ["ЗАПИСКА #06: ОБИТАЕМАЯ ЗОНА", "Добро пожаловать на склад Уровня 1. Во время блэкаута найдите канистру и запустите генераторы."]
          },
          level2: {
            x: 8, z: 8,
            uz: ["QOG'OZ #07: QUVUR LABIRINTI", "Qaynoq bug' quvurlaridan ehtiyot bo'ling! Bosim uzgichlarini o'chiring va Skin-Stealer ga yaqinlashmang."],
            en: ["NOTE #07: PIPE DREAMS", "Watch out for scalding steam vents! Shut down the pressure valves and stay clear of the Skin-Stealer."],
            ru: ["ЗАПИСКА #07: ТРУБЫ", "Остерегайтесь горячего пара! Отключите клапаны давления и избегайте Кожекрада."]
          },
          level3: {
            x: -8, z: 10,
            uz: ["QOG'OZ #08: ELEKTR STANSIYASI", "Bu yerda Hound (It) ov qiladi. Qisqa tutashuvli tok tuzoqlaridan chetda yuring va elektr uzgichlarini yoqing."],
            en: ["NOTE #08: ELECTRICAL STATION", "Hounds prowl these brick halls. Avoid sparking electrical hazards and flip the breakers."],
            ru: ["ЗАПИСКА #08: ЭЛЕКТРОСТАНЦИЯ", "Здесь охотятся Гончие. Избегайте искрящих проводов и включите рубильники."]
          },
          level4: {
            x: 6, z: -10,
            uz: ["QOG'OZ #09: BO'SH OFIS", "Ochiq oq derazalarga aslo yaqinlashmang — ular tuzoq! Ofis ruxsatnomalarini yig'ib liftga chiqing."],
            en: ["NOTE #09: ABANDONED OFFICE", "Never approach open white windows — they are Window traps! Collect office badges to unlock the elevator."],
            ru: ["ЗАПИСКА #09: ПУСТОЙ ОФИС", "Никогда не подходите к открытым белым окнам — это ловушки! Соберите пропуска к лифту."]
          },
          level5: {
            x: -6, z: -8,
            uz: ["QOG'OZ #10: QO'RQINCHLI MEHMONXONA", "1930-yil mehmonxonasida Butler jim yuradi. Oltin kalitlarni topib, ovoz chiqarmay liftga yeting."],
            en: ["NOTE #10: TERROR HOTEL", "The Butler stalks this 1930s hotel. Gather the golden keys quietly and reach the elevator."],
            ru: ["ЗАПИСКА #10: ОТЕЛЬ УЖАСА", "В этом отеле 1930-х бродит Дворецкий. Соберите золотые ключи и доберитесь до лифта."]
          },
          level6: {
            x: 8, z: -8,
            uz: ["QOG'OZ #11: MUTLAQ ZULMAT", "Level 6 da yorug'lik deyarli yo'q. Fonar chaqnashi (G) Smiler ni 3 soniyaga to'xtatishi mumkin — batareyani tejang!"],
            en: ["NOTE #11: LIGHTS OUT", "Near-total darkness. Remember: your Flash Surge (G) blinds the Smiler for 3 seconds — manage your battery!"],
            ru: ["ЗАПИСКА #11: БЕЗ СВЕТА", "Почти полная темнота. Вспышка фонаря (G) ослепляет Улыбающегося на 3 секунды — берегите заряд!"]
          },
          level37: {
            x: 0, z: -6,
            uz: ["QOG'OZ #12: POOLROOMS", "Suv ichida yursangiz ko'r maxluq shovqinni eshitadi! Quruq kafel platformalardan sakrab o'ting."],
            en: ["NOTE #12: THE POOLROOMS", "Splashing in water alerts the blind stalker! Hop across dry tiled platforms to stay silent."],
            ru: ["ЗАПИСКА #12: БАССЕЙНЫ", "Плеск воды привлекает слепую сущность! Прыгайте по сухим плиткам, чтобы не шуметь."]
          },
          level94: {
            x: 4, z: 168,
            uz: ["QOG'OZ #13: TUSH TEPALIKLARI", "Kunduzi 60 soniya xavfsiz. Tun tushganda uylarga kirib yashirining — ba'zi uylar ichida labirint eshiklari bor."],
            en: ["NOTE #13: MOTION HILLS", "Daylight lasts 60s safely. When night falls, hide inside the cottages — some interior doors warp to labyrinths."],
            ru: ["ЗАПИСКА #13: ХОЛМЫ СНОВ", "Днём безопасно 60 секунд. Ночью прячьтесь в домах — некоторые двери внутри ведут в лабиринты."]
          },
          levelrun: {
            x: 0, z: -8,
            uz: ["QOG'OZ #14: ORQAGA QARAMA!", "Qizil chiroq yondi! To'siqlardan sakrab va egilib o'ting — to'xtasangiz yirtqich yetib oladi!"],
            en: ["NOTE #14: RUN FOR YOUR LIFE!", "Red alert! Vault obstacles and duck under beams — never slow down!"],
            ru: ["ЗАПИСКА #14: БЕГИ ЗА СВОЮ ЖИЗНЬ!", "Красная тревога! Перепрыгивайте преграды и пригибайтесь — не останавливайтесь!"]
          },
          levelmanila: {
            x: 2.5, z: 2.5,
            uz: ["ARXIV #15: MANILA XONASI", "Bu xonada maxluqlar yo'q. M.E.G. qo'llanmalarini o'qib, keyingi qavatlarga tayyorlaning."],
            en: ["ARCHIVE #15: THE MANILA ROOM", "No entities can enter here. Read the M.E.G. files carefully before boarding the train."],
            ru: ["АРХИВ #15: КОМНАТА МАНИЛА", "Сюда не проникают сущности. Изучите файлы M.E.G. перед отправкой на следующий уровень."]
          },
          level7: {
            x: 0, z: 4,
            uz: ["QOG'OZ #16: TALASSOFOBIYA", "Cheksiz qora okean... Suvga tushsangiz suzuvchi yirtqich sizni darhol sezadi. Yog'och ko'priklarda yuring!"],
            en: ["NOTE #16: THALASSOPHOBIA", "An endless dark ocean. Stepping into the water alerts the sea entity — stay on the wooden docks!"],
            ru: ["ЗАПИСКА #16: ТАЛАССОФОБИЯ", "Бескрайний тёмный океан. Вода выдаёт вас морской сущности — держитесь на деревянных мостках!"]
          },
          level8: {
            x: 4, z: -4,
            uz: ["QOG'OZ #17: G'OR TIZIMI", "Binafsha kristallar qorong'u g'orda yo'l ko'rsatadi. O'rgimchaksimon soyadan uzoqroq yuring."],
            en: ["NOTE #17: CAVE SYSTEM", "Glowing violet crystals mark the path through these tunnels. Keep your distance from the cave stalker."],
            ru: ["ЗАПИСКА #17: СИСТЕМА ПЕЩЕР", "Фиолетовые кристаллы ведут к выходу. Держитесь подальше от пещерного хищника."]
          },
          level61: {
            x: 0, z: 4,
            uz: ["QOG'OZ #18: SNACKROOMS", "Nihoyat xavfsiz bekat! Bu yerda Bodom suvi bepul — kuch va aql-hushingizni tiklab oling."],
            en: ["NOTE #18: THE SNACKROOMS", "A rare safe haven! Drink free Almond Water at the neon bars to restore stamina and sanity."],
            ru: ["ЗАПИСКА #18: ЗАКУСОЧНАЯ", "Редкое безопасное место! Пейте миндальную воду у баров, чтобы восстановить силы и рассудок."]
          },
          level9: {
            x: 4, z: 6,
            uz: ["QOG'OZ #19: QORONG'U MAHALLA", "Ko'chada projektorli kuzatuvchi kezib yuribdi. Elektr qutilarini tuzatib metroga qayting."],
            en: ["NOTE #19: DARKENED SUBURBS", "The Neighborhood Watch prowls the asphalt. Repair the fuse boxes and stay off the main road."],
            ru: ["ЗАПИСКА #19: ТЁМНЫЙ ПРИГОРОД", "По улицам бродит Дозорный с прожектором. Почините щитки и избегайте открытых дорог."]
          },
          level10: {
            x: 3, z: 5,
            uz: ["QOG'OZ #20: BUG'DOY DALA", "Tuman ichida 5 ta radio minora signal uzatmoqda. Hammasini sozlasangiz yerto'la lyuki ochiladi."],
            en: ["NOTE #20: FIELD OF WHEAT", "Five radio towers hum through the fog. Tune all of them to unlock the cellar hatch."],
            ru: ["ЗАПИСКА #20: ПШЕНИЧНОЕ ПОЛЕ", "Пять радиовышек гудят в тумане. Настройте их все, чтобы открыть люк в подвал."]
          },
          level11: {
            x: 4, z: 6,
            uz: ["QOG'OZ #21: CHEKSIZ SHAHAR", "Osmono'par binolar orasida 6 ta metro karta sochilgan. Grand Central darvozasini oching."],
            en: ["NOTE #21: THE ENDLESS CITY", "Six metro keycards are scattered across the avenues. Collect them to unlock Grand Central."],
            ru: ["ЗАПИСКА #21: БЕСКОНЕЧНЫЙ ГОРОД", "Шесть карт метро разбросаны по проспектам. Соберите их, чтобы открыть Гранд-Сентрал."]
          },
          level14: {
            x: 3, z: 5,
            uz: ["QOG'OZ #22: QIZIL JANNAT", "Bu qizil tuman aldamchi — bir joyda to'xtab qolsangiz aql-hushingiz pasayadi. Harakatda bo'ling!"],
            en: ["NOTE #22: PARADISE", "The crimson mist drains your sanity whenever you stand still. Keep moving and light the 5 beacons!"],
            ru: ["ЗАПИСКА #22: РАЙ", "Алый туман лишает рассудка, если стоять на месте. Двигайтесь и зажгите 5 маяков!"]
          },
          level15: {
            x: 3, z: -4,
            uz: ["QOG'OZ #23: KELAJAK YO'LAKLARI", "Har bir necha soniyada elektr impulsi o'tadi — egilib oling (Crouch), aks holda batareya kamayadi."],
            en: ["NOTE #23: FUTURISTIC HALLS", "Periodic power surges sweep these corridors — crouch to shield your flashlight battery!"],
            ru: ["ЗАПИСКА #23: ФУТУРИСТИЧНЫЕ ЗАЛЫ", "Периодические разряды бьют по коридорам — приседайте, чтобы не разрядить фонарик!"]
          },
          level22: {
            x: 3, z: 4,
            uz: ["QOG'OZ #24: TASHLANDIQ GARAJ", "Havo og'ir, yugurish kuchingizni tezroq oladi. 6 ta elektr qutisini yoqib chiqishni oching."],
            en: ["NOTE #24: ABANDONED GARAGE", "Heavy fumes drain stamina faster when sprinting. Flip all 6 power boxes to escape."],
            ru: ["ЗАПИСКА #24: ЗАБРОШЕННЫЙ ГАРАЖ", "Тяжёлый воздух быстрее тратит выносливость. Включите 6 щитков, чтобы выбраться."]
          },
          level33: {
            x: 3, z: 4,
            uz: ["QOG'OZ #25: CHEKSIZ SAVDO MARKAZI", "Bo'sh vitrinalar ortida nimadir kuzatyapti. 6 ta xavfsizlik terminalini yoqing."],
            en: ["NOTE #25: THE INFINITE MALL", "Something watches from behind the shuttered storefronts. Activate all 6 security terminals."],
            ru: ["ЗАПИСКА #25: БЕСКОНЕЧНЫЙ МОЛЛ", "За витринами кто-то наблюдает. Активируйте 6 терминалов безопасности."]
          },
          level36: {
            x: 3, z: 4,
            uz: ["QOG'OZ #26: AEROPORT", "Parvozlar hech qachon uchmaydi... 5 ta chiqish chiptasini topib darvozadan o'ting."],
            en: ["NOTE #26: THE AIRPORT", "No plane ever departs here. Find 5 boarding passes to unlock the terminal gate."],
            ru: ["ЗАПИСКА #26: АЭРОПОРТ", "Самолёты здесь не взлетают. Найдите 5 посадочных талонов, чтобы открыть выход."]
          },
          level46: {
            x: 3, z: 4,
            uz: ["QOG'OZ #27: QUM BO'RONI", "Kuchli shamol sizni chetga suradi — shamol kuchayganda egiling va 5 ta obeliskni yoqing."],
            en: ["NOTE #27: ARABIAN DESERT", "Sandstorm gusts push you off course — crouch to brace yourself and activate all 5 obelisks."],
            ru: ["ЗАПИСКА #27: ПУСТЫНЯ", "Порывы песчаной бури сносят в сторону — приседайте и активируйте 5 обелисков."]
          },
          level188: {
            x: 4, z: 4,
            uz: ["QOG'OZ #28: HOVLI DERAZALARI", "Yuzlab derazalar sizga qarab turibdi. 4 ta CRT televizorni yig'ib liftga yeting."],
            en: ["NOTE #28: THE COURTYARD", "Hundreds of dark windows stare down at you. Gather 4 CRT televisions to power the elevator."],
            ru: ["ЗАПИСКА #28: ДВОР ОКОН", "Сотни тёмных окон следят за вами. Соберите 4 ЭЛТ-телевизора, чтобы включить лифт."]
          },
          level974: {
            x: 3, z: 4,
            uz: ["QOG'OZ #29: KITTY UYI", "Pushti xonalarda sokinlik hukmron, ammo Kitty sizni tinmay ta'qib qiladi. 6 ta yulduzchani yig'ing."],
            en: ["NOTE #29: KITTY'S HOUSE", "Pastel rooms hide a relentless shadow. Collect 6 glowing stars to unlock the pink exit."],
            ru: ["ЗАПИСКА #29: ДОМ КИТТИ", "За пастельными стенами скрывается тень. Соберите 6 звёзд, чтобы открыть розовую дверь."]
          },
          levelmirror: {
            x: 3, z: 4,
            uz: ["QOG'OZ #30: OYNALAR LABIRINTI", "Oynadagi aksingiz harakatingizni takrorlaydi — unga chalg'imasdan 5 ta oyna parchasini yig'ing."],
            en: ["NOTE #30: MIRROR LABYRINTH", "Your reflection mimics every step in the glass. Collect 5 crystal shards before the stalker catches you."],
            ru: ["ЗАПИСКА #30: ЗЕРКАЛЬНЫЙ ЛАБИРИНТ", "Отражение повторяет каждый шаг. Соберите 5 осколков зеркала раньше, чем вас найдёт сущность."]
          },
          levelfun: {
            x: 3, z: 4,
            uz: ["QOG'OZ #31: BAZM XONASI =)", "Sovg'a qutilari ichida haqiqiy chiqish kalitlari bor. Partygoer tabassumiga aslo ishonmang!"],
            en: ["NOTE #31: LEVEL FUN =)", "The gift boxes hide the exit triggers. Never trust the smiling Partygoer!"],
            ru: ["ЗАПИСКА #31: УРОВЕНЬ ВЕСЕЛЬЯ =)", "В подарочных коробках спрятаны ключи. Никогда не верьте улыбке Тусовщика!"]
          },
          levelend: {
            x: 3, z: 4,
            uz: ["QOG'OZ #32: OXIRGI KUTUBXONA", "DIQQAT: Kompyuterda reallife.exe ni ASLO BOSMANG — u tuzoq! Faqat metro_link.exe ni ishga tushiring."],
            en: ["NOTE #32: THE END", "WARNING: Never run reallife.exe on the terminal — it is a trap! Use metro_link.exe to escape."],
            ru: ["ЗАПИСКА #32: КОНЕЦ", "ВНИМАНИЕ: Не запускайте reallife.exe на терминале — это ловушка! Используйте metro_link.exe."]
          },
          levelshady: {
            x: 4, z: -4,
            uz: ["QOG'OZ #33: TH3 SH4DY GR3Y", "Ranglar o'chgan va makon parchalanmoqda. 5 ta kulrang anomaliyani yig'ib tezroq chiqing."],
            en: ["NOTE #33: TH3 SH4DY GR3Y", "Color has drained from reality. Stabilize all 5 grey anomalies before the void claims you."],
            ru: ["ЗАПИСКА #33: СЕРАЯ ТЕНЬ", "Реальность теряет краски. Соберите 5 серых аномалий и уходите немедленно."]
          },
          level922: {
            x: 4.1, z: 1.8,
            uz: ["QOG'OZ #34: CHEKSIZ ZINAPOYA", "Spiral zinadan 94-qavatgacha ko'tariling va aynan 94-qavatdan markazdagi tubsizlikka sakrang!"],
            en: ["NOTE #34: THE TRUE FINAL", "Climb the infinite spiral to Floor 94, then leap into the central abyss from Floor 94!"],
            ru: ["ЗАПИСКА #34: БЕСКОНЕЧНАЯ ЛЕСТНИЦА", "Поднимитесь по спирали на 94-й этаж и прыгните в центральную бездну именно с него!"]
          },
          level3999: {
            x: 3, z: 4,
            uz: ["QOG'OZ #35: HAQIQIY DUNYOGA QAYTISH", "Siz barcha qavatlardan omon o'tdingiz! Oxirgi 6 ta arkada topshirig'ini bajaring va uyga qayting."],
            en: ["NOTE #35: THE TRUE ENDING", "You survived every floor! Complete the final 6 arcade tasks and step through the gate home."],
            ru: ["ЗАПИСКА #35: ИСТИННЫЙ ФИНАЛ", "Вы пережили все уровни! Выполните 6 финальных заданий у автоматов и вернитесь домой."]
          }
        };
        const noteMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
        const haloMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
        const grpMap = {
          level1: level1Group, level2: level2Group, level3: level3Group, level4: level4Group,
          level5: level5Group, level6: level6Group, level7: level7Group, level8: level8Group,
          level9: level9Group, level10: level10Group, level11: level11Group, level14: level14Group,
          level15: level15Group, level22: level22Group, level33: level33Group, level36: level36Group,
          level37: level37Group, level46: level46Group, level61: level61Group, level94: level94Group,
          level188: level188Group, level922: level922Group, level974: level974Group, level3999: level3999Group,
          levelrun: levelRunGroup, levelfun: levelFunGroup, levelend: levelEndGroup,
          levelshady: levelShadyGroup, levelmanila: levelManilaGroup, levelmirror: levelMirrorGroup
        };
        Object.keys(SPECS).forEach((zKey) => {
          const sp = SPECS[zKey], grp = grpMap[zKey];
          if (!grp) return;
          const yBase = (zKey === 'level94' && typeof getDreamHillY === 'function') ? getDreamHillY(sp.x, sp.z) : (zKey === 'level37' ? 0.9 : 0);
          const ng = new THREE.Group();
          ng.position.set(sp.x, yBase + 0.04, sp.z);
          const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.64), noteMat);
          sheet.rotation.x = -Math.PI / 2;
          sheet.rotation.z = 0.35;
          const halo = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.52, 16), haloMat);
          halo.rotation.x = -Math.PI / 2;
          halo.position.y = -0.01;
          ng.add(sheet, halo);
          grp.add(ng);
          window.extraLoreNotes.push({ zone: zKey, x: sp.x, y: yBase, z: sp.z, mesh: ng, data: sp, read: false });
        });
      })();

      // --- LEVEL FUN NEW 3D PROPS (Carousels, FNAF Party Tables, Birthday Cakes) + SPARSE LEVELS DECORATOR ---
      window.__zulmatSpinCarousels = [];
      window.__zulmatDecorateExtraLevel = function(targetLvl) {
        if (typeof loadGlbIntoGroup !== 'function') return;
        function isFreeOfBoxes(boxes, x, z, pad) {
          if (!Array.isArray(boxes)) return true;
          const r = pad || 1.25;
          for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            if (!b) continue;
            if (Math.abs(x - b.x) < (b.halfX + r) && Math.abs(z - b.z) < (b.halfZ + r)) return false;
          }
          return true;
        }
        function scatterOpenCells(grp, cells, spawnVec, exitObj, specs, count, minSpawnDist) {
          if (!grp || !Array.isArray(cells) || cells.length < 4) return;
          const step = Math.max(1, Math.floor(cells.length / Math.max(1, count + 2)));
          let placed = 0;
          for (let i = 1; i < cells.length && placed < count; i += step) {
            const p = cells[i];
            if (!p) continue;
            if (spawnVec && Math.hypot(p.x - spawnVec.x, p.z - spawnVec.z) < (minSpawnDist || 7.5)) continue;
            if (exitObj && Math.hypot(p.x - exitObj.x, p.z - exitObj.z) < 6.5) continue;
            const sp = specs[placed % specs.length];
            const rotY = ((placed * 1.570796) % (Math.PI * 2));
            loadGlbIntoGroup(sp.file, grp, { x: p.x, y: sp.y || 0, z: p.z, rotY, targetH: sp.h, centerXZ: true, checkOverlap: true, overlapRad: 1.05 });
            placed++;
          }
        }

        // 1) LEVEL FUN: Spinning Carousels (safe 2.85m/2.75m height so corridor stays passable) + FNAF Tables + Birthday Cakes
        if (targetLvl === 'fun' && typeof levelFunGroup !== 'undefined' && Array.isArray(lFunOpenCells) && lFunOpenCells.length > 10) {
          const funUsed = [];
          function pickFunCell(startIdx, minDist) {
            for (let k = 0; k < lFunOpenCells.length; k++) {
              const p = lFunOpenCells[(startIdx + k * 7) % lFunOpenCells.length];
              if (!p) continue;
              if (Math.hypot(p.x - lFunSpawn.x, p.z - lFunSpawn.z) < 8.5) continue;
              if (Math.hypot(p.x - lFunExit.x, p.z - lFunExit.z) < 7.5) continue;
              let tooClose = false;
              for (let u = 0; u < funUsed.length; u++) {
                if (Math.hypot(p.x - funUsed[u].x, p.z - funUsed[u].z) < minDist) { tooClose = true; break; }
              }
              if (!tooClose) { funUsed.push(p); return p; }
            }
            return null;
          }
          for (let ci = 0; ci < 6; ci++) {
            const p = pickFunCell(Math.floor(lFunOpenCells.length * (0.04 + ci * 0.15)), 12);
            if (!p) continue;
            const cg = new THREE.Group();
            cg.position.set(p.x, 0, p.z);
            levelFunGroup.add(cg);
            const fname = (ci % 2 === 0) ? 'carousel_spinning.glb' : 'carousels.glb';
            loadGlbIntoGroup(fname, cg, { x: 0, y: 0, z: 0, rotY: ci * 1.1, targetH: ci % 2 === 0 ? 2.85 : 2.75, centerXZ: true, noCollide: true });
            lFunBoxes.push({ x: p.x, z: p.z, halfX: 1.35, halfZ: 1.35, isProp: true });
            window.__zulmatSpinCarousels.push({ group: cg, speed: ci % 2 === 0 ? 0.55 : 0.35 });
          }
          for (let ti = 0; ti < 22; ti++) {
            const p = pickFunCell(Math.floor(lFunOpenCells.length * (0.02 + ti * 0.042)), 5.8);
            if (!p) continue;
            const rotY = (ti % 4) * (Math.PI / 2);
            const isParty = ti < 12;
            loadGlbIntoGroup(isParty ? 'fnaf_party_tables.glb' : 'fnaf_table.glb', levelFunGroup, {
              x: p.x, y: 0, z: p.z, rotY, targetH: isParty ? 1.12 : 1.42, centerXZ: true
            });
            loadGlbIntoGroup('birthday_cake.glb', levelFunGroup, {
              x: p.x, y: isParty ? 0.94 : 0.84, z: p.z, rotY: rotY + 0.4, targetH: 0.46, centerXZ: true
            });
          }
        }

        // 2) LEVEL 1 (116x112 Warehouse): collision-checked shelves, lockers, cabinets, vending machines
        if (targetLvl === 1 && typeof level1Group !== 'undefined') {
          const l1Pts = [
            [-14, -10], [14, -10], [-14, -28], [14, -28], [-14, -42], [14, -42],
            [-26, -18], [26, -18], [-26, -38], [26, -38], [0, -20], [0, -40],
            [-8, 12], [8, 12], [-22, 6], [22, 6], [-8, -18], [8, -18],
            [-18, -52], [18, -52], [-6, -56], [6, -56],
            [38, 10], [50, 18], [46, -10], [56, -24], [38, -22], [60, 8]
          ];
          const l1Specs = [
            { file: 'shelf.glb', h: 2.2 }, { file: 'locker.glb', h: 2.0 },
            { file: 'cabinet.glb', h: 1.35 }, { file: 'vending_machine.glb', h: 2.1 },
            { file: 'shopping_cart.glb', h: 1.05 }, { file: 'bench.glb', h: 0.95 },
            { file: 'crt_pc.glb', h: 0.75 }
          ];
          l1Pts.forEach((pt, idx) => {
            if (typeof l1Boxes !== 'undefined' && !isFreeOfBoxes(l1Boxes, pt[0], pt[1], 1.2)) return;
            const sp = l1Specs[idx % l1Specs.length];
            loadGlbIntoGroup(sp.file, level1Group, { x: pt[0], y: 0, z: pt[1], rotY: (idx % 4) * 1.5708, targetH: sp.h, centerXZ: true });
          });
        }

        // 3) LEVEL 2 (Pipe Dreams)
        if (targetLvl === 2 && typeof level2Group !== 'undefined' && typeof l2OpenCells !== 'undefined') {
          scatterOpenCells(level2Group, l2OpenCells, l2Spawn, l2Exit, [
            { file: 'server_rack.glb', h: 2.1 }, { file: 'locker.glb', h: 1.95 }, { file: 'shelf.glb', h: 2.0 }
          ], 26, 7);
        }

        // 4) LEVEL 3 (Electrical Station)
        if (targetLvl === 3 && typeof level3Group !== 'undefined' && typeof l3OpenCells !== 'undefined') {
          scatterOpenCells(level3Group, l3OpenCells, l3Spawn, l3Exit, [
            { file: 'generator.glb', h: 1.45 }, { file: 'server_rack.glb', h: 2.2 },
            { file: 'locker.glb', h: 2.0 }, { file: 'cabinet.glb', h: 1.3 }
          ], 28, 7);
        }

        // 5) LEVEL 4 (Abandoned Office)
        if (targetLvl === 4 && typeof level4Group !== 'undefined' && typeof l4OpenCells !== 'undefined') {
          scatterOpenCells(level4Group, l4OpenCells, l4Spawn, l4Exit, [
            { file: 'crt_pc.glb', h: 1.05 }, { file: 'vending_machine.glb', h: 2.05 },
            { file: 'cabinet.glb', h: 1.3 }, { file: 'bookshelf.glb', h: 2.15 }
          ], 28, 7);
        }

        // 6) LEVEL 6 (Lights Out)
        if (targetLvl === 6 && typeof level6Group !== 'undefined' && typeof l6OpenCells !== 'undefined') {
          scatterOpenCells(level6Group, l6OpenCells, l6Spawn, l6Exit, [
            { file: 'locker.glb', h: 2.0 }, { file: 'shelf.glb', h: 2.0 }, { file: 'cabinet.glb', h: 1.35 }
          ], 24, 7);
        }

        // 7) LEVEL 15 (Futuristic Halls)
        if (targetLvl === 15 && typeof level15Group !== 'undefined' && typeof l15OpenCells !== 'undefined') {
          scatterOpenCells(level15Group, l15OpenCells, l15Spawn, l15Exit, [
            { file: 'sci_fi_console.glb', h: 1.5 }, { file: 'server_rack.glb', h: 2.2 }, { file: 'vending_machine.glb', h: 2.1 }
          ], 26, 7);
        }

        // 8) LEVEL 22 (Ruins / Parking — collision-checked)
        if (targetLvl === 22 && typeof level22Group !== 'undefined') {
          const l22Cars = [[-16, 12], [16, 12], [-16, -6], [16, -6], [-16, -24], [16, -24], [-16, -42], [16, -42]];
          l22Cars.forEach((pt, idx) => {
            if (typeof l22Boxes !== 'undefined' && !isFreeOfBoxes(l22Boxes, pt[0], pt[1], 1.5)) return;
            loadGlbIntoGroup('car.glb', level22Group, { x: pt[0], y: 0, z: pt[1], rotY: idx % 2 === 0 ? 1.57 : -1.57, targetH: 1.6, centerXZ: true });
          });
          [[-8, 4], [8, -14], [-8, -32], [8, -48]].forEach((pt, idx) => {
            if (typeof l22Boxes !== 'undefined' && !isFreeOfBoxes(l22Boxes, pt[0], pt[1], 1.1)) return;
            const f = idx % 2 === 0 ? 'shopping_cart.glb' : 'bench.glb';
            loadGlbIntoGroup(f, level22Group, { x: pt[0], y: 0, z: pt[1], rotY: idx * 1.1, targetH: idx % 2 === 0 ? 1.05 : 0.9, centerXZ: true });
          });
        }

        // 9) LEVEL 6.1 (36x36 Snackrooms -> strictly inside [-15, 15])
        if (targetLvl === 61 && typeof level61Group !== 'undefined') {
          [[-9, 8], [9, 8], [-9, -4], [9, -4], [-9, -13], [9, -13]].forEach((pt, idx) => {
            if (typeof l61Boxes !== 'undefined' && !isFreeOfBoxes(l61Boxes, pt[0], pt[1], 1.1)) return;
            loadGlbIntoGroup('fnaf_table.glb', level61Group, { x: pt[0], y: 0, z: pt[1], rotY: 0, targetH: 1.38, centerXZ: true });
            if (idx % 2 === 0) loadGlbIntoGroup('birthday_cake.glb', level61Group, { x: pt[0], y: 0.82, z: pt[1], rotY: idx, targetH: 0.42, centerXZ: true });
          });
          [[-14.8, 3], [14.8, 3], [-14.8, -9], [14.8, -9]].forEach((pt, idx) => {
            if (typeof l61Boxes !== 'undefined' && !isFreeOfBoxes(l61Boxes, pt[0], pt[1], 1.0)) return;
            loadGlbIntoGroup(idx % 2 === 0 ? 'vending_machine.glb' : 'shelf.glb', level61Group, { x: pt[0], y: 0, z: pt[1], rotY: pt[0] < 0 ? 1.57 : -1.57, targetH: 2.1, centerXZ: true });
          });
        }

        // 10) THE END (44x44 Library -> strictly inside [-18, 18])
        if (targetLvl === 'end' && typeof levelEndGroup !== 'undefined') {
          [[-14, 10], [14, 10], [-14, 0], [14, 0], [-14, -10], [14, -10], [-14, -17], [14, -17]].forEach((pt, idx) => {
            if (typeof lEndBoxes !== 'undefined' && !isFreeOfBoxes(lEndBoxes, pt[0], pt[1], 1.1)) return;
            loadGlbIntoGroup('bookshelf.glb', levelEndGroup, { x: pt[0], y: 0, z: pt[1], rotY: pt[0] < 0 ? 1.57 : -1.57, targetH: 2.6, centerXZ: true });
          });
          [[-6, 4], [6, 4], [-6, -10], [6, -10]].forEach((pt, idx) => {
            if (typeof lEndBoxes !== 'undefined' && !isFreeOfBoxes(lEndBoxes, pt[0], pt[1], 1.0)) return;
            loadGlbIntoGroup(idx % 2 === 0 ? 'crt_pc.glb' : 'bench.glb', levelEndGroup, { x: pt[0], y: 0, z: pt[1], rotY: idx * 0.8, targetH: idx % 2 === 0 ? 1.0 : 0.88, centerXZ: true, checkOverlap: true, overlapRad: 1.0 });
          });
        }

        // 11) SHADY GREY
        if (targetLvl === 'shady' && typeof levelShadyGroup !== 'undefined' && typeof lShadyOpenCells !== 'undefined') {
          scatterOpenCells(levelShadyGroup, lShadyOpenCells, lShadySpawn, lShadyExit, [
            { file: 'bench.glb', h: 0.92 }, { file: 'streetlamp.glb', h: 3.6 },
            { file: 'cabinet.glb', h: 1.35 }, { file: 'shelf.glb', h: 2.0 }
          ], 24, 7);
        }

        // 12) LEVEL 5 (Terror Hotel)
        if (targetLvl === 5 && typeof level5Group !== 'undefined' && typeof l5OpenCells !== 'undefined') {
          scatterOpenCells(level5Group, l5OpenCells, typeof l5Spawn !== 'undefined' ? l5Spawn : null, typeof l5Exit !== 'undefined' ? l5Exit : null, [
            { file: 'bookshelf.glb', h: 2.25 }, { file: 'cabinet.glb', h: 1.2 },
            { file: 'bench.glb', h: 0.92 }, { file: 'mirror_frame.glb', h: 1.9 },
            { file: 'fnaf_table.glb', h: 1.2 }
          ], 24, 7);
        }

        // 13) LEVEL 8 (Cave System)
        if (targetLvl === 8 && typeof level8Group !== 'undefined' && typeof l8OpenCells !== 'undefined') {
          scatterOpenCells(level8Group, l8OpenCells, typeof l8Spawn !== 'undefined' ? l8Spawn : null, typeof l8Exit !== 'undefined' ? l8Exit : null, [
            { file: 'crystal.glb', h: 1.55 }, { file: 'cabinet.glb', h: 1.0 },
            { file: 'locker.glb', h: 1.95 }, { file: 'generator.glb', h: 1.35 }
          ], 20, 7);
        }

        // 14) LEVEL 33 (Infinite Mall)
        if (targetLvl === 33 && typeof level33Group !== 'undefined') {
          [[-12, 16], [12, 16], [-12, 0], [12, 0], [-12, -16], [12, -16], [-12, -32], [12, -32], [0, -8], [0, -24]].forEach((pt, idx) => {
            if (typeof l33Boxes !== 'undefined' && !isFreeOfBoxes(l33Boxes, pt[0], pt[1], 1.2)) return;
            const specs = [
              { file: 'shopping_cart.glb', h: 1.05 }, { file: 'vending_machine.glb', h: 2.1 },
              { file: 'bench.glb', h: 0.92 }, { file: 'arcade_machine.glb', h: 1.95 }, { file: 'shelf.glb', h: 2.1 }
            ];
            const sp = specs[idx % specs.length];
            loadGlbIntoGroup(sp.file, level33Group, { x: pt[0], y: 0, z: pt[1], rotY: (idx % 4) * 1.5708, targetH: sp.h, centerXZ: true });
          });
        }

        // 15) LEVEL 36 (Airport)
        if (targetLvl === 36 && typeof level36Group !== 'undefined') {
          [[-14, 14], [14, 14], [-14, -4], [14, -4], [-14, -22], [14, -22], [0, 8], [0, -14]].forEach((pt, idx) => {
            if (typeof l36Boxes !== 'undefined' && !isFreeOfBoxes(l36Boxes, pt[0], pt[1], 1.2)) return;
            const specs = [
              { file: 'bench.glb', h: 0.95 }, { file: 'vending_machine.glb', h: 2.1 },
              { file: 'crt_pc.glb', h: 0.85 }, { file: 'cabinet.glb', h: 1.25 }
            ];
            const sp = specs[idx % specs.length];
            loadGlbIntoGroup(sp.file, level36Group, { x: pt[0], y: 0, z: pt[1], rotY: (idx % 4) * 1.5708, targetH: sp.h, centerXZ: true, checkOverlap: true, overlapRad: 1.0 });
          });
        }

        // 16) LEVEL 3999 (True Ending Arcade)
        if (targetLvl === 3999 && typeof level3999Group !== 'undefined') {
          [[-10, 12], [10, 12], [-10, 0], [10, 0], [-10, -12], [10, -12], [-10, -24], [10, -24]].forEach((pt, idx) => {
            if (typeof l3999Boxes !== 'undefined' && !isFreeOfBoxes(l3999Boxes, pt[0], pt[1], 1.2)) return;
            const specs = [
              { file: 'arcade_machine.glb', h: 1.95 }, { file: 'vending_machine.glb', h: 2.1 },
              { file: 'fnaf_table.glb', h: 1.3 }, { file: 'bench.glb', h: 0.92 }
            ];
            const sp = specs[idx % specs.length];
            loadGlbIntoGroup(sp.file, level3999Group, { x: pt[0], y: 0, z: pt[1], rotY: pt[0] < 0 ? 1.57 : -1.57, targetH: sp.h, centerXZ: true, checkOverlap: true });
          });
        }
      };

      // --- CROUCH-ONLY CRAWL VENT TUNNELS + SECRET VENT ROOMS + NARROW CORRIDORS (8 LEVELS) ---
      window.__zulmatBuildCrawlVentsForLevel = function(targetLvl) {
        const ventMetalMat = new THREE.MeshStandardMaterial({ color: 0x525b66, roughness: 0.42, metalness: 0.72 });
        const ventDarkMat = new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.55, metalness: 0.65 });
        const ventGrilleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.78 });
        const ventLedRed = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const ventLedCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

        // Builds a 1.5m wide, 1.24m low crawl vent leading into a 4.6x4.6m enclosed secret room
        // dirZ: -1 means tunnel goes toward -Z from mouth (x, z), room sits beyond it
        function addCrawlVentRoom(grp, boxes, zoneName, x, z, dirZ, accentCyan, propFile) {
          if (!grp || !Array.isArray(boxes)) return;
          const tunLen = 4.4, tunW = 1.54, tunH = 1.24, wallT = 0.22;
          const rmW = 4.6, rmD = 4.6, rmH = 2.75;
          const g = new THREE.Group();
          const ledMat = accentCyan ? ventLedCyan : ventLedRed;

          // 1) Low Crawl Tunnel centered at zTun
          const zTun = z + dirZ * (tunLen / 2);
          // Tunnel ceiling (1.24m low — crouch only!)
          const tCeil = new THREE.Mesh(new THREE.BoxGeometry(tunW + wallT * 2, 0.16, tunLen), ventMetalMat);
          tCeil.position.set(x, tunH + 0.08, zTun);
          const tFloor = new THREE.Mesh(new THREE.BoxGeometry(tunW, 0.08, tunLen), ventDarkMat);
          tFloor.position.set(x, 0.04, zTun);
          // Tunnel side walls
          const tL = new THREE.Mesh(new THREE.BoxGeometry(wallT, tunH + 0.16, tunLen), ventMetalMat);
          tL.position.set(x - (tunW / 2 + wallT / 2), (tunH + 0.16) / 2, zTun);
          const tR = new THREE.Mesh(new THREE.BoxGeometry(wallT, tunH + 0.16, tunLen), ventMetalMat);
          tR.position.set(x + (tunW / 2 + wallT / 2), (tunH + 0.16) / 2, zTun);
          g.add(tCeil, tFloor, tL, tR);

          // Upper facade above vent entrance so player sees a real wall vent opening
          const facTop = new THREE.Mesh(new THREE.BoxGeometry(tunW + wallT * 2, 1.85, 0.24), ventDarkMat);
          facTop.position.set(x, tunH + 0.16 + 0.925, z);
          // Half-open crooked vent grate hanging at the mouth
          const grate = new THREE.Mesh(new THREE.BoxGeometry(tunW - 0.1, 0.45, 0.05), ventGrilleMat);
          grate.position.set(x - 0.35, tunH - 0.18, z - dirZ * 0.16);
          grate.rotation.y = dirZ * 0.55;
          grate.rotation.z = 0.18;
          // Glowing strip inside tunnel
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, tunLen - 0.5), ledMat);
          strip.position.set(x, tunH - 0.03, zTun);
          g.add(facTop, grate, strip);

          // Collisions for tunnel: left/right solid walls + crouch-only ventCeil volume!
          boxes.push({ x: x - (tunW / 2 + wallT / 2), z: zTun, halfX: wallT / 2, halfZ: tunLen / 2 });
          boxes.push({ x: x + (tunW / 2 + wallT / 2), z: zTun, halfX: wallT / 2, halfZ: tunLen / 2 });
          boxes.push({ x, z: zTun, halfX: tunW / 2 - 0.05, halfZ: tunLen / 2, ventCeil: 1.24 });

          // 2) Enclosed Secret Vent Room at the far end of tunnel
          const zRm = z + dirZ * (tunLen + rmD / 2);
          const rFloor = new THREE.Mesh(new THREE.BoxGeometry(rmW, 0.08, rmD), ventDarkMat);
          rFloor.position.set(x, 0.04, zRm);
          const rCeil = new THREE.Mesh(new THREE.BoxGeometry(rmW + wallT * 2, 0.16, rmD + wallT * 2), ventMetalMat);
          rCeil.position.set(x, rmH + 0.08, zRm);
          // Back wall
          const rBack = new THREE.Mesh(new THREE.BoxGeometry(rmW + wallT * 2, rmH, wallT), ventMetalMat);
          rBack.position.set(x, rmH / 2, zRm + dirZ * (rmD / 2 + wallT / 2));
          // Left & Right walls
          const rL = new THREE.Mesh(new THREE.BoxGeometry(wallT, rmH, rmD), ventMetalMat);
          rL.position.set(x - (rmW / 2 + wallT / 2), rmH / 2, zRm);
          const rR = new THREE.Mesh(new THREE.BoxGeometry(wallT, rmH, rmD), ventMetalMat);
          rR.position.set(x + (rmW / 2 + wallT / 2), rmH / 2, zRm);
          // Front wall split around tunnel mouth
          const sideW = (rmW - tunW) / 2;
          const rFL = new THREE.Mesh(new THREE.BoxGeometry(sideW, rmH, wallT), ventMetalMat);
          rFL.position.set(x - (tunW / 2 + sideW / 2), rmH / 2, zRm - dirZ * (rmD / 2));
          const rFR = new THREE.Mesh(new THREE.BoxGeometry(sideW, rmH, wallT), ventMetalMat);
          rFR.position.set(x + (tunW / 2 + sideW / 2), rmH / 2, zRm - dirZ * (rmD / 2));
          const rFT = new THREE.Mesh(new THREE.BoxGeometry(tunW, rmH - tunH, wallT), ventMetalMat);
          rFT.position.set(x, tunH + (rmH - tunH) / 2, zRm - dirZ * (rmD / 2));
          const rmLed = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.14), ledMat);
          rmLed.position.set(x, rmH - 0.05, zRm);
          g.add(rFloor, rCeil, rBack, rL, rR, rFL, rFR, rFT, rmLed);

          // Room wall collisions
          boxes.push({ x, z: zRm + dirZ * (rmD / 2 + wallT / 2), halfX: rmW / 2 + wallT, halfZ: wallT / 2 });
          boxes.push({ x: x - (rmW / 2 + wallT / 2), z: zRm, halfX: wallT / 2, halfZ: rmD / 2 });
          boxes.push({ x: x + (rmW / 2 + wallT / 2), z: zRm, halfX: wallT / 2, halfZ: rmD / 2 });
          boxes.push({ x: x - (tunW / 2 + sideW / 2), z: zRm - dirZ * (rmD / 2), halfX: sideW / 2, halfZ: wallT / 2 });
          boxes.push({ x: x + (tunW / 2 + sideW / 2), z: zRm - dirZ * (rmD / 2), halfX: sideW / 2, halfZ: wallT / 2 });

          grp.add(g);

          // Interior prop + bonus pickup inside secret vent room
          if (typeof loadGlbIntoGroup === 'function') {
            loadGlbIntoGroup(propFile || 'crt_pc.glb', grp, {
              x: x - 1.35, y: 0.08, z: zRm + dirZ * 1.15, rotY: dirZ < 0 ? 0.5 : -2.6, targetH: propFile === 'server_rack.glb' ? 2.1 : 1.05, centerXZ: true
            });
            loadGlbIntoGroup('almond_water.glb', grp, {
              x: x + 1.1, y: 0.08, z: zRm + dirZ * 0.9, rotY: 0, targetH: 0.44, centerXZ: true
            });
          }
          if (typeof bonusPickups !== 'undefined' && Array.isArray(bonusPickups)) {
            const pg = new THREE.Group();
            pg.position.set(x + 1.1, 0.3, zRm + dirZ * 0.9);
            grp.add(pg);
            bonusPickups.push({ zone: zoneName, x: x + 1.1, z: zRm + dirZ * 0.9, type: 'almond', mesh: pg, taken: false });
          }
        }

        // Builds a tight narrow squeeze corridor (1.55m wide, 2.8m tall) with side pipes/frames
        function addNarrowCorridor(grp, boxes, x, z, len, isX) {
          if (!grp || !Array.isArray(boxes)) return;
          const corW = 1.6, corH = 2.85, wallT = 0.28;
          const g = new THREE.Group();
          const w1 = new THREE.Mesh(new THREE.BoxGeometry(isX ? len : wallT, corH, isX ? wallT : len), ventDarkMat);
          const w2 = new THREE.Mesh(new THREE.BoxGeometry(isX ? len : wallT, corH, isX ? wallT : len), ventDarkMat);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(isX ? len : corW + wallT * 2, 0.16, isX ? corW + wallT * 2 : len), ventMetalMat);
          if (isX) {
            w1.position.set(x, corH / 2, z - (corW / 2 + wallT / 2));
            w2.position.set(x, corH / 2, z + (corW / 2 + wallT / 2));
            boxes.push({ x, z: z - (corW / 2 + wallT / 2), halfX: len / 2, halfZ: wallT / 2 });
            boxes.push({ x, z: z + (corW / 2 + wallT / 2), halfX: len / 2, halfZ: wallT / 2 });
          } else {
            w1.position.set(x - (corW / 2 + wallT / 2), corH / 2, z);
            w2.position.set(x + (corW / 2 + wallT / 2), corH / 2, z);
            boxes.push({ x: x - (corW / 2 + wallT / 2), z, halfX: wallT / 2, halfZ: len / 2 });
            boxes.push({ x: x + (corW / 2 + wallT / 2), z, halfX: wallT / 2, halfZ: len / 2 });
          }
          roof.position.set(x, corH + 0.08, z);
          g.add(w1, w2, roof);
          grp.add(g);
        }

        // Place Crawl Vent Secret Rooms + Narrow Corridors in 8 distinct levels:
        // 1) Level 1 (Habitable Zone): 2 crouch vent rooms + 2 narrow service corridors
        if (targetLvl === 1 && typeof level1Group !== 'undefined' && typeof l1Boxes !== 'undefined') {
          addCrawlVentRoom(level1Group, l1Boxes, 'level1', -20, -16, -1, false, 'server_rack.glb');
          addCrawlVentRoom(level1Group, l1Boxes, 'level1', 20, -34, -1, true, 'crt_pc.glb');
          addNarrowCorridor(level1Group, l1Boxes, -8, -22, 8.5, false);
          addNarrowCorridor(level1Group, l1Boxes, 8, -36, 8.5, false);
        }
        // 2) Level 2 (Pipe Dreams): crouch vent room near mid-labyrinth
        if (targetLvl === 2 && typeof level2Group !== 'undefined' && typeof l2Boxes !== 'undefined' && typeof l2OpenCells !== 'undefined' && l2OpenCells.length > 20) {
          const c2 = l2OpenCells[Math.floor(l2OpenCells.length * 0.12)];
          if (c2) addCrawlVentRoom(level2Group, l2Boxes, 'level2', c2.x, c2.z, -1, false, 'server_rack.glb');
        }
        // 3) Level 3 (Electrical Station): crouch vent safe room
        if (targetLvl === 3 && typeof level3Group !== 'undefined' && typeof l3Boxes !== 'undefined' && typeof l3OpenCells !== 'undefined' && l3OpenCells.length > 20) {
          const c3 = l3OpenCells[Math.floor(l3OpenCells.length * 0.14)];
          if (c3) addCrawlVentRoom(level3Group, l3Boxes, 'level3', c3.x, c3.z, -1, false, 'generator.glb');
        }
        // 4) Level 4 (Abandoned Office): archive crouch vent room
        if (targetLvl === 4 && typeof level4Group !== 'undefined' && typeof l4Boxes !== 'undefined' && typeof l4OpenCells !== 'undefined' && l4OpenCells.length > 20) {
          const c4 = l4OpenCells[Math.floor(l4OpenCells.length * 0.16)];
          if (c4) addCrawlVentRoom(level4Group, l4Boxes, 'level4', c4.x, c4.z, -1, true, 'crt_pc.glb');
        }
        // 5) Level 6 (Lights Out): dark crouch vent safe room with red emergency LED
        if (targetLvl === 6 && typeof level6Group !== 'undefined' && typeof l6Boxes !== 'undefined' && typeof l6OpenCells !== 'undefined' && l6OpenCells.length > 20) {
          const c6 = l6OpenCells[Math.floor(l6OpenCells.length * 0.15)];
          if (c6) addCrawlVentRoom(level6Group, l6Boxes, 'level6', c6.x, c6.z, -1, false, 'locker.glb');
        }
        // 6) Level 15 (Futuristic Halls): cyan sci-fi vent tunnel + server room
        if (targetLvl === 15 && typeof level15Group !== 'undefined' && typeof l15Boxes !== 'undefined' && typeof l15OpenCells !== 'undefined' && l15OpenCells.length > 20) {
          const c15 = l15OpenCells[Math.floor(l15OpenCells.length * 0.18)];
          if (c15) addCrawlVentRoom(level15Group, l15Boxes, 'level15', c15.x, c15.z, -1, true, 'sci_fi_console.glb');
        }
        // 7) Level 22 (Ruins/Parking): concrete narrow corridor + maintenance vent room
        if (targetLvl === 22 && typeof level22Group !== 'undefined' && typeof l22Boxes !== 'undefined') {
          addCrawlVentRoom(level22Group, l22Boxes, 'level22', -26, -12, -1, false, 'cabinet.glb');
          addNarrowCorridor(level22Group, l22Boxes, 12, -16, 9.0, false);
        }
        // 8) Level Fun: backstage party vent safe room!
        if (targetLvl === 'fun' && typeof levelFunGroup !== 'undefined' && typeof lFunBoxes !== 'undefined' && typeof lFunOpenCells !== 'undefined' && lFunOpenCells.length > 20) {
          const cF = lFunOpenCells[Math.floor(lFunOpenCells.length * 0.10)];
          if (cF) addCrawlVentRoom(levelFunGroup, lFunBoxes, 'levelfun', cF.x, cF.z, -1, true, 'arcade_machine.glb');
        }
        // 9-14) Additional Crawl Vent Secret Rooms in Level 0, 5, 8, 33, 36, Shady Grey
        if (targetLvl === 0 && typeof level0Group !== 'undefined' && typeof openCells !== 'undefined' && openCells.length > 30) {
          const c0 = openCells[Math.floor(openCells.length * 0.16)];
          if (c0) addCrawlVentRoom(level0Group, wallBoxes, 'level0', c0.x, c0.z, -1, false, 'crt_pc.glb');
        }
        if (targetLvl === 5 && typeof level5Group !== 'undefined' && typeof l5Boxes !== 'undefined' && typeof l5OpenCells !== 'undefined' && l5OpenCells.length > 20) {
          const c5 = l5OpenCells[Math.floor(l5OpenCells.length * 0.14)];
          if (c5) addCrawlVentRoom(level5Group, l5Boxes, 'level5', c5.x, c5.z, -1, false, 'bookshelf.glb');
        }
        if (targetLvl === 8 && typeof level8Group !== 'undefined' && typeof l8Boxes !== 'undefined' && typeof l8OpenCells !== 'undefined' && l8OpenCells.length > 20) {
          const c8 = l8OpenCells[Math.floor(l8OpenCells.length * 0.15)];
          if (c8) addCrawlVentRoom(level8Group, l8Boxes, 'level8', c8.x, c8.z, -1, true, 'generator.glb');
        }
        if (targetLvl === 'shady' && typeof levelShadyGroup !== 'undefined' && typeof lShadyBoxes !== 'undefined' && typeof lShadyOpenCells !== 'undefined' && lShadyOpenCells.length > 20) {
          const cS = lShadyOpenCells[Math.floor(lShadyOpenCells.length * 0.14)];
          if (cS) addCrawlVentRoom(levelShadyGroup, lShadyBoxes, 'levelshady', cS.x, cS.z, -1, false, 'cabinet.glb');
        }
        if (targetLvl === 33 && typeof level33Group !== 'undefined' && typeof l33Boxes !== 'undefined') {
          addCrawlVentRoom(level33Group, l33Boxes, 'level33', -18, -18, -1, true, 'arcade_machine.glb');
        }
        if (targetLvl === 36 && typeof level36Group !== 'undefined' && typeof l36Boxes !== 'undefined') {
          addCrawlVentRoom(level36Group, l36Boxes, 'level36', 18, -16, -1, true, 'crt_pc.glb');
        }

        // Textured M.E.G. Supply Crate Clusters (realistic wood texture + solid collision!) & Recessed Caution Pits with Plank Bridges
        const _crateMat = new THREE.MeshLambertMaterial({ map: (window.__zulmatMakeCrateTex ? window.__zulmatMakeCrateTex() : null), color: 0xffffff });
        const _pitDarkMat = new THREE.MeshLambertMaterial({ color: 0x090b10 });
        const _cautMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
        const _plankMat = new THREE.MeshLambertMaterial({ map: (window.__zulmatMakeCrateTex ? window.__zulmatMakeCrateTex() : null), color: 0xd4b996 });

        function addCrateCluster(grp, boxes, x, z, stacked) {
          if (!grp || !Array.isArray(boxes)) return;
          for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            if (b && Math.abs(x - b.x) < (b.halfX + 1.0) && Math.abs(z - b.z) < (b.halfZ + 1.0)) return;
          }
          const cg = new THREE.Group();
          const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.15), _crateMat);
          c1.position.set(0, 0.525, 0); cg.add(c1);
          if (stacked) {
            const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.78, 0.82), _crateMat);
            c2.position.set(0.06, 1.44, -0.04); c2.rotation.y = 0.24; cg.add(c2);
          }
          cg.position.set(x, 0, z);
          grp.add(cg);
          boxes.push({ x, z, halfX: 0.62, halfZ: 0.62, isProp: true });
        }

        function addFloorPitWithPlank(grp, x, z) {
          if (!grp) return;
          const pg = new THREE.Group();
          const hole = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), _pitDarkMat);
          hole.rotation.x = -Math.PI / 2; hole.position.y = 0.025; pg.add(hole);
          [[-1.65, 0, 0.12, 3.4], [1.65, 0, 0.12, 3.4], [0, -1.65, 3.4, 0.12], [0, 1.65, 3.4, 0.12]].forEach(([bx, bz, bw, bd]) => {
            const st = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.04, bd), _cautMat);
            st.position.set(bx, 0.03, bz); pg.add(st);
          });
          const plank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 3.5), _plankMat);
          plank.position.set(0, 0.055, 0); pg.add(plank);
          pg.position.set(x, 0, z);
          grp.add(pg);
        }

        if (targetLvl === 1 && typeof level1Group !== 'undefined' && typeof l1Boxes !== 'undefined') {
          [[-18, 8], [18, 8], [-18, -24], [18, -24], [44, 6], [54, -14]].forEach(([x, z], i) => addCrateCluster(level1Group, l1Boxes, x, z, i % 2 === 0));
          addFloorPitWithPlank(level1Group, 0, -28);
          addFloorPitWithPlank(level1Group, 48, 4);
        }
        [
          [2, typeof level2Group !== 'undefined' ? level2Group : null, typeof l2Boxes !== 'undefined' ? l2Boxes : null, typeof l2OpenCells !== 'undefined' ? l2OpenCells : null, typeof l2Spawn !== 'undefined' ? l2Spawn : null],
          [3, typeof level3Group !== 'undefined' ? level3Group : null, typeof l3Boxes !== 'undefined' ? l3Boxes : null, typeof l3OpenCells !== 'undefined' ? l3OpenCells : null, typeof l3Spawn !== 'undefined' ? l3Spawn : null],
          [4, typeof level4Group !== 'undefined' ? level4Group : null, typeof l4Boxes !== 'undefined' ? l4Boxes : null, typeof l4OpenCells !== 'undefined' ? l4OpenCells : null, typeof l4Spawn !== 'undefined' ? l4Spawn : null],
          [5, typeof level5Group !== 'undefined' ? level5Group : null, typeof l5Boxes !== 'undefined' ? l5Boxes : null, typeof l5OpenCells !== 'undefined' ? l5OpenCells : null, typeof l5Spawn !== 'undefined' ? l5Spawn : null],
          [6, typeof level6Group !== 'undefined' ? level6Group : null, typeof l6Boxes !== 'undefined' ? l6Boxes : null, typeof l6OpenCells !== 'undefined' ? l6OpenCells : null, typeof l6Spawn !== 'undefined' ? l6Spawn : null],
          [15, typeof level15Group !== 'undefined' ? level15Group : null, typeof l15Boxes !== 'undefined' ? l15Boxes : null, typeof l15OpenCells !== 'undefined' ? l15OpenCells : null, typeof l15Spawn !== 'undefined' ? l15Spawn : null],
        ].forEach(([lid, grp, boxes, cells, spw]) => {
          if (targetLvl !== lid) return;
          if (!grp || !boxes || !Array.isArray(cells) || cells.length < 16) return;
          for (let ci = 0; ci < 8; ci++) {
            const c = cells[Math.floor((cells.length * (0.08 + ci * 0.11))) % cells.length];
            if (!c) continue;
            if (spw && Math.hypot(c.x - spw.x, c.z - spw.z) < 7.5) continue;
            addCrateCluster(grp, boxes, c.x, c.z, ci % 2 === 0);
          }
          const pc = cells[Math.floor(cells.length * 0.42)];
          if (pc && (!spw || Math.hypot(pc.x - spw.x, pc.z - spw.z) > 9.0)) addFloorPitWithPlank(grp, pc.x, pc.z);
        });
        if (targetLvl === 188 && typeof level188Group !== 'undefined') {
          [[-10, 10], [10, 10], [-10, -10], [10, -10]].forEach(([x, z], i) => {
            loadGlbIntoGroup(i % 2 === 0 ? 'bench.glb' : 'vending_machine.glb', level188Group, { x, y: 0, z, rotY: i * 1.57, targetH: i % 2 === 0 ? 0.95 : 2.1, centerXZ: true });
          });
        }
        if (targetLvl === 974 && typeof level974Group !== 'undefined') {
          [[-6, 6], [6, 6], [-6, -6], [6, -6]].forEach(([x, z], i) => {
            loadGlbIntoGroup(i % 2 === 0 ? 'fnaf_table.glb' : 'bookshelf.glb', level974Group, { x, y: 0, z, rotY: i * 1.57, targetH: i % 2 === 0 ? 1.25 : 2.2, centerXZ: true });
          });
        }
        if (targetLvl === 'manila' && typeof levelManilaGroup !== 'undefined') {
          [[-7, 5], [7, 5], [-7, -5], [7, -5]].forEach(([x, z], i) => {
            loadGlbIntoGroup(i % 2 === 0 ? 'bookshelf.glb' : 'crt_pc.glb', levelManilaGroup, { x, y: 0, z, rotY: i * 1.57, targetH: i % 2 === 0 ? 2.3 : 0.9, centerXZ: true });
          });
        }
        if (targetLvl === 14 && typeof level14Group !== 'undefined') {
          [[-12, 8], [12, 8], [-12, -12], [12, -12]].forEach(([x, z], i) => {
            loadGlbIntoGroup(i % 2 === 0 ? 'bench.glb' : 'crystal.glb', level14Group, { x, y: 0, z, rotY: i * 1.1, targetH: i % 2 === 0 ? 0.95 : 1.8, centerXZ: true });
          });
        }
        // Findable EMP & Radar devices in Story levels (never free — must be explored & collected!)
        if (typeof spawnBonusItem === 'function') {
          if (targetLvl === 0 && typeof level0Group !== 'undefined' && typeof openCells !== 'undefined' && openCells.length > 40) {
            const r0 = openCells[Math.floor(openCells.length * 0.28)];
            const e0 = openCells[Math.floor(openCells.length * 0.62)];
            if (r0) spawnBonusItem(level0Group, 'level0', r0.x, 0, r0.z, 'radar');
            if (e0) spawnBonusItem(level0Group, 'level0', e0.x, 0, e0.z, 'emp');
          }
          if (targetLvl === 1 && typeof level1Group !== 'undefined') spawnBonusItem(level1Group, 'level1', 46, 0, -14, 'emp');
          if (targetLvl === 2 && typeof level2Group !== 'undefined' && typeof l2OpenCells !== 'undefined' && l2OpenCells.length > 20) {
            const e2 = l2OpenCells[Math.floor(l2OpenCells.length * 0.35)];
            if (e2) spawnBonusItem(level2Group, 'level2', e2.x, 0, e2.z, 'emp');
          }
          if (targetLvl === 3 && typeof level3Group !== 'undefined' && typeof l3OpenCells !== 'undefined' && l3OpenCells.length > 20) {
            const e3 = l3OpenCells[Math.floor(l3OpenCells.length * 0.42)];
            if (e3) spawnBonusItem(level3Group, 'level3', e3.x, 0, e3.z, 'emp');
          }
          if (targetLvl === 5 && typeof level5Group !== 'undefined' && typeof l5OpenCells !== 'undefined' && l5OpenCells.length > 20) {
            const e5 = l5OpenCells[Math.floor(l5OpenCells.length * 0.38)];
            if (e5) spawnBonusItem(level5Group, 'level5', e5.x, 0, e5.z, 'emp');
          }
        }
        if (targetLvl === 46 && typeof level46Group !== 'undefined') {
          [[-10, 10], [10, 10], [-10, -14], [10, -14]].forEach(([x, z], i) => {
            loadGlbIntoGroup(i % 2 === 0 ? 'cabinet.glb' : 'generator.glb', level46Group, { x, y: 0, z, rotY: i * 1.4, targetH: i % 2 === 0 ? 1.2 : 1.4, centerXZ: true, checkOverlap: true });
          });
        }
      };
      if (typeof window.__zulmatBuildCrawlVentsForLevel === 'function') window.__zulmatBuildCrawlVentsForLevel(0);