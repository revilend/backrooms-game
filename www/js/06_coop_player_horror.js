      const CoopSystem = (function() {
        const peers = {}; // peerId -> { conn, call, audioEl, name, skin, zone, targetPos, targetYaw, flashOn, walking, avatar }
        let peer = null;
        let roomCode = '';
        let roomName = '';
        let roomPass = '';
        let joinPass = '';
        let hostInfo = { name: 'Host', skin: 'businessman' };
        let currentModeVal = '0';
        let currentModeLabel = 'Syujet: Level 0 (Labirint)';
        let isHost = false;
        let inLobby = false;
        let netMode = 'online';
        let lanIp = '';
        let lanSockets = {};
        let localStream = null;
        let micEnabled = false;
        let sendTimer = 0;
        let peerJsLoaded = false;

        const SKIN_LABELS_MAP = { businessman: 'Sardor', tvman: 'TV Man', casual: 'Timur', man: 'Jasur', girl: 'Madina', hazmat: 'Hazmat K-7', survivor: 'Sevara', anime_boy: 'Ren', anime_girl: 'Kira', fashion_girl: 'Lola' };

        function broadcastCoop(payload) {
          Object.values(peers).forEach((p) => {
            if (p && p.conn && p.conn.open) {
              try { p.conn.send(payload); } catch (e) {}
            }
          });
        }

        function setStatus(msg, color = '#94a3b8') {
          const el = document.getElementById('coop-status');
          if (el) { el.textContent = msg; el.style.color = color; }
        }

        function setLobbyView(active) {
          inLobby = !!active;
          const sv = document.getElementById('coop-setup-view');
          const lv = document.getElementById('coop-lobby-view');
          if (sv) sv.classList.toggle('hidden', inLobby);
          if (lv) lv.classList.toggle('hidden', !inLobby);
          const mb = document.getElementById('coop-modal-box');
          if (mb) mb.style.maxWidth = inLobby ? 'min(780px, 92vw)' : '440px';
          const hm = document.getElementById('coop-host-mode-row');
          const gm = document.getElementById('coop-guest-mode-box');
          if (hm) hm.classList.toggle('hidden', !isHost);
          if (gm) gm.classList.toggle('hidden', isHost);
        }

        function renderLobby() {
          const titleEl = document.getElementById('coop-lobby-room-title');
          const subEl = document.getElementById('coop-lobby-room-sub');
          const _lg = window.__zulmatLang || 'uz';
          const _lockTag = roomPass ? (_lg === 'en' ? ' [Locked]' : (_lg === 'ru' ? ' [Пароль]' : ' [Parolli]')) : '';
          if (titleEl) titleEl.textContent = (roomName || ((_lg === 'en' ? 'Room #' : (_lg === 'ru' ? 'Комната #' : 'Xona #')) + roomCode)) + _lockTag;
          const _codeLbl = _lg === 'en' ? 'Code: ' : (_lg === 'ru' ? 'Код: ' : 'Kod: ');
          const _hostLbl = _lg === 'en' ? ' • You are Host' : (_lg === 'ru' ? ' • Вы Хост' : ' • Siz Host');
          if (subEl) subEl.textContent = (netMode === 'lan' ? ('Wi-Fi IP: ' + (lanIp || roomCode)) : (_codeLbl + roomCode)) + (isHost ? _hostLbl : '');
          const gmTxt = document.getElementById('coop-guest-mode-text');
          if (gmTxt) gmTxt.textContent = currentModeLabel;

          const listEl = document.getElementById('coop-players-list');
          const cntEl = document.getElementById('coop-player-count');
          const entries = [];
          entries.push({ name: getMyName(), skin: mySkin, role: isHost ? 'HOST' : 'SIZ' });
          Object.values(peers).forEach((p) => {
            if (p && p.authed !== false) {
              const isPeerHost = !isHost && p.isHost;
              entries.push({ name: p.name || "Do'st", skin: p.skin || 'businessman', role: isPeerHost ? 'HOST' : "DO'ST" });
            }
          });
          if (cntEl) cntEl.textContent = String(entries.length);
          if (listEl) {
            listEl.textContent = '';
            entries.forEach((e) => {
              const row = document.createElement('div');
              row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:4px 7px;border-radius:6px;background:rgba(2,6,14,0.65);font-size:11.5px;';
              const left = document.createElement('span');
              left.style.color = '#f8fafc';
              left.textContent = e.name + ' (' + (SKIN_LABELS_MAP[e.skin] || e.skin) + ')';
              const badge = document.createElement('span');
              badge.style.cssText = 'font-size:10px;font-weight:700;padding:1px 6px;border-radius:4px;' + (e.role === 'HOST' ? 'background:rgba(250,204,21,0.2);color:#fde047;' : 'background:rgba(56,189,248,0.18);color:#7dd3fc;');
              badge.textContent = e.role;
              row.appendChild(left);
              row.appendChild(badge);
              listEl.appendChild(row);
            });
          }
        }

        function leaveRoom(msg, color) {
          Object.keys(peers).forEach((pid) => {
            if (peers[pid].avatar) scene.remove(peers[pid].avatar.root);
            if (peers[pid].audioEl) { peers[pid].audioEl.pause(); peers[pid].audioEl.srcObject = null; }
            delete peers[pid];
          });
          if (peer) { try { peer.destroy(); } catch (e) {} peer = null; }
          if (window.ZulmatLan && window.ZulmatLan.stopHost) { try { window.ZulmatLan.stopHost(); } catch (e) {} }
          Object.values(lanSockets).forEach((ws) => { try { ws.close(); } catch (e) {} });
          lanSockets = {};
          lanIp = '';
          roomCode = '';
          isHost = false;
          setLobbyView(false);
          const igW = document.getElementById('ingame-chat-wrap');
          if (igW) igW.classList.add('hidden');
          const igM = document.getElementById('ingame-chat-msgs');
          if (igM) { igM.innerHTML = ''; igM.classList.add('hidden'); }
          const igH = document.getElementById('ingame-chat-history');
          if (igH) igH.innerHTML = '';
          const igB = document.getElementById('ingame-chat-box');
          if (igB) igB.classList.add('hidden');
          const igT = document.getElementById('btn-ingame-chat-toggle');
          if (igT) igT.classList.remove('hidden');
          if (msg) setStatus(msg, color || '#94a3b8');
          else setStatus("Oflayn. Xona yarating yoki kod bilan kiring.", "#94a3b8");
        }

        function getMyName() {
          const inp = document.getElementById('coop-name');
          let custom = (inp && inp.value.trim()) ? inp.value.trim().slice(0, 16) : '';
          if (!custom) {
            try {
              const saved = (LSget('zulmat_player_name') || '').trim().slice(0, 16);
              if (saved && saved !== 'Murodjon' && saved !== 'Sayohatchi') custom = saved;
            } catch (e) {}
          }
          if (custom) {
            try { LSset('zulmat_player_name', custom); } catch (e) {}
            return custom;
          }
          const idx = isHost ? 1 : (Object.keys(peers || {}).length + 2);
          return 'Player #' + idx;
        }

        function makeNameSprite(text) {
          const cv = document.createElement('canvas');
          cv.width = 256; cv.height = 64;
          const cx = cv.getContext('2d');
          cx.fillStyle = 'rgba(9,11,15,0.72)';
          cx.fillRect(16, 10, 224, 44);
          cx.strokeStyle = 'rgba(250,204,21,0.75)';
          cx.lineWidth = 3;
          cx.strokeRect(16, 10, 224, 44);
          cx.fillStyle = '#fef08a';
          cx.font = 'bold 26px system-ui, sans-serif';
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText(text, 128, 33);
          const tex = new THREE.CanvasTexture(cv);
          const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
          const sp = new THREE.Sprite(mat);
          sp.scale.set(1.35, 0.34, 1);
          sp.position.set(0, 2.08, 0);
          return sp;
        }

        let mySkin = 'businessman';
        try { mySkin = LSget('zulmat_player_skin') || 'businessman'; } catch (e) {}
        function createHazmatAvatar(playerName, skinKey = 'man') {
          const root = new THREE.Group();
          const suitMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.65, metalness: 0.08 });
          const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.35 });
          const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
          const bootMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8 });

          const procGroup = new THREE.Group();
          const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.28), suitMat);
          torso.position.y = 1.06;
          const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.16), darkMat);
          pack.position.set(0, 1.1, 0.2);
          const hood = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), suitMat);
          hood.position.set(0, 1.58, 0);
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.12), visorMat);
          visor.position.set(0, 1.59, -0.17);

          const legL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.72, 0.2), suitMat);
          legL.position.set(-0.14, 0.38, 0);
          const legR = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.72, 0.2), suitMat);
          legR.position.set(0.14, 0.38, 0);
          const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.14, 0.28), bootMat);
          bootL.position.set(0, -0.34, -0.04); legL.add(bootL);
          const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.14, 0.28), bootMat);
          bootR.position.set(0, -0.34, -0.04); legR.add(bootR);

          const armL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.16), suitMat);
          armL.position.set(-0.35, 1.08, 0);
          const armR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.16), suitMat);
          armR.position.set(0.35, 1.08, -0.12);
          armR.rotation.x = 0.75;

          const torchBody = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.22, 8), darkMat);
          torchBody.rotation.x = Math.PI / 2;
          torchBody.position.set(0, -0.26, -0.14);
          armR.add(torchBody);

          procGroup.add(torso, pack, hood, visor, legL, legR, armL, armR);
          root.add(procGroup);

          // Live flashlight beam cone + warm light
          const beamCone = new THREE.Mesh(
            new THREE.ConeGeometry(1.1, 4.8, 12, 1, true),
            new THREE.MeshBasicMaterial({ color: 0xfff6d1, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })
          );
          beamCone.rotation.x = -Math.PI / 2;
          beamCone.position.set(0.35, 1.25, -2.6);
          const flashLight = new THREE.PointLight(0xfff6d1, 1.2, 11);
          flashLight.position.set(0.35, 1.32, -0.8);
          root.add(beamCone, flashLight);

          const label = makeNameSprite(playerName || 'Do\'st');
          const spCv = document.createElement('canvas');
          spCv.width = 128; spCv.height = 64;
          const spCx = spCv.getContext('2d');
          spCx.fillStyle = 'rgba(6, 20, 14, 0.82)';
          if (spCx.roundRect) spCx.roundRect(14, 8, 100, 48, 22); else spCx.rect(14, 8, 100, 48);
          spCx.fill();
          spCx.strokeStyle = '#4ade80';
          spCx.lineWidth = 3;
          spCx.stroke();
          spCx.fillStyle = '#4ade80';
          spCx.fillRect(36, 24, 10, 16);
          spCx.beginPath(); spCx.moveTo(46, 24); spCx.lineTo(62, 14); spCx.lineTo(62, 50); spCx.lineTo(46, 40); spCx.closePath(); spCx.fill();
          spCx.strokeStyle = '#86efac'; spCx.lineWidth = 3.5;
          spCx.beginPath(); spCx.arc(66, 32, 12, -0.7, 0.7); spCx.stroke();
          spCx.beginPath(); spCx.arc(68, 32, 20, -0.7, 0.7); spCx.stroke();
          const spTex = new THREE.CanvasTexture(spCv);
          const speakSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: spTex, transparent: true, depthTest: false, fog: false }));
          speakSprite.position.set(0, 2.66, 0);
          speakSprite.scale.set(0.55, 0.28, 1);
          speakSprite.renderOrder = 1000;
          speakSprite.visible = false;
          root.add(label, speakSprite);

          const skinFiles = {
            businessman: 'player_businessman.glb', tvman: 'player_tvman.glb', casual: 'player_casual.glb',
            man: 'player_man.glb', girl: 'player_girl.glb', hazmat: 'player_hazmat.glb', survivor: 'player_survivor.glb',
            anime_boy: 'player_anime_boy.glb',
            anime_girl: 'player_anime_girl.glb',
            fashion_girl: 'player_fashion_girl.glb'
          };
          const glbFile = skinFiles[skinKey] || 'player_businessman.glb';
          const avatarObj = { root, legL, legR, armL, beamCone, flashLight, label, speakSprite, mixer: null, walkAct: null, idleAct: null, isWalking: false, glbMdl: null, bones: null, rest: null, handFlash: null, handRadar: null, smoothSpd: 0 };
          if (typeof gltfLoader !== 'undefined' && gltfLoader && typeof REPO_GLB_BASE !== 'undefined') {
            gltfLoader.load(REPO_GLB_BASE + glbFile, (gltf) => {
              try {
                const mdl = gltf.scene;
                const _cAnims = gltf.animations || [];
                const _cIdle = _cAnims.find((a) => /idle|stand|breath/i.test(a.name) && !/t.?pose/i.test(a.name));
                const _cWalk = _cAnims.find((a) => /walk|run/i.test(a.name) && !/t.?pose/i.test(a.name));
                if (window.__zulmatLowerArmsFromTPose) window.__zulmatLowerArmsFromTPose(mdl);
                else if (!_cIdle) {
                  mdl.traverse((o) => {
                    if (!o.isBone) return;
                    const bn = (o.name || '').toLowerCase();
                    if (/(upper.?arm|left.?arm|right.?arm|arm[._ ]?[lr]|[lr][._ ]?arm)/.test(bn) && !/(fore|lower|hand|wrist|twist|ik|pole|compensation)/.test(bn)) {
                      if (/(^|[._ ])l([._ ]|$)|left/.test(bn)) o.rotation.z = -1.22;
                      else if (/(^|[._ ])r([._ ]|$)|right/.test(bn)) o.rotation.z = 1.22;
                    }
                  });
                }
                if (window.__zulmatNormalizeRigged) {
                  window.__zulmatNormalizeRigged(mdl, 1.75);
                } else {
                  const bx = new THREE.Box3().setFromObject(mdl);
                  const sz = new THREE.Vector3(); bx.getSize(sz);
                  mdl.scale.setScalar(1.75 / Math.max(sz.y || 1, 0.01));
                  mdl.updateMatrixWorld(true);
                  const bx2 = new THREE.Box3().setFromObject(mdl);
                  const ctr = new THREE.Vector3(); bx2.getCenter(ctr);
                  mdl.position.set(-ctr.x, -bx2.min.y, -ctr.z);
                }
                // Bind real skeleton bones for lifelike walk/run/idle gait + attach real 3D flashlight.glb to right hand!
                const bones = {};
                mdl.traverse((o) => {
                  if (o.isMesh || o.isSkinnedMesh) o.frustumCulled = false;
                  if (!o.isBone) return;
                  const bn = o.name || '';
                  if (!bones.rHand && /(right.?hand|hand[._ ]?r|r[._ ]?hand|wrist[._ ]?r|r[._ ]?wrist)/i.test(bn) && !/(thumb|index|middle|ring|pinky|finger)/i.test(bn)) bones.rHand = o;
                  else if (!bones.rFore && /(right.?fore.?arm|fore.?arm[._ ]?r|r[._ ]?fore.?arm|lower.?arm[._ ]?r|r[._ ]?lower.?arm)/i.test(bn)) bones.rFore = o;
                  else if (!bones.lFore && /(left.?fore.?arm|fore.?arm[._ ]?l|l[._ ]?fore.?arm|lower.?arm[._ ]?l|l[._ ]?lower.?arm)/i.test(bn)) bones.lFore = o;
                  else if (!bones.rArm && /(right.?arm|upper.?arm[._ ]?r|r[._ ]?upper.?arm|arm[._ ]?r|r[._ ]?arm)/i.test(bn) && !/(fore|lower|hand|wrist|twist|ik|pole)/i.test(bn)) bones.rArm = o;
                  else if (!bones.lArm && /(left.?arm|upper.?arm[._ ]?l|l[._ ]?upper.?arm|arm[._ ]?l|l[._ ]?arm)/i.test(bn) && !/(fore|lower|hand|wrist|twist|ik|pole)/i.test(bn)) bones.lArm = o;
                  else if (!bones.lThigh && /(left.?up.?leg|up.?leg[._ ]?l|thigh[._ ]?l|l[._ ]?thigh|upper.?leg[._ ]?l|l[._ ]?upper.?leg|l[._ ]?upleg|thighl|uplegl)/i.test(bn) && !/(twist|ik|pole|toe|foot)/i.test(bn)) bones.lThigh = o;
                  else if (!bones.rThigh && /(right.?up.?leg|up.?leg[._ ]?r|thigh[._ ]?r|r[._ ]?thigh|upper.?leg[._ ]?r|r[._ ]?upper.?leg|r[._ ]?upleg|thighr|uplegr)/i.test(bn) && !/(twist|ik|pole|toe|foot)/i.test(bn)) bones.rThigh = o;
                  else if (!bones.lShin && /(left.?leg|shin[._ ]?l|l[._ ]?shin|calf[._ ]?l|l[._ ]?calf|lower.?leg[._ ]?l|l[._ ]?lower.?leg|knee[._ ]?l|l[._ ]?knee|shinl|calfl)/i.test(bn) && !/(up|thigh|hip|twist|ik|pole|toe|foot)/i.test(bn)) bones.lShin = o;
                  else if (!bones.rShin && /(right.?leg|shin[._ ]?r|r[._ ]?shin|calf[._ ]?r|r[._ ]?calf|lower.?leg[._ ]?r|r[._ ]?lower.?leg|knee[._ ]?r|r[._ ]?knee|shinr|calfr)/i.test(bn) && !/(up|thigh|hip|twist|ik|pole|toe|foot)/i.test(bn)) bones.rShin = o;
                  else if (!bones.spine && /(spine1|spine_01|spine\.001|chest|upperchest)/i.test(bn)) bones.spine = o;
                });
                const rest = {};
                Object.keys(bones).forEach((k) => {
                  if (bones[k]) rest[k] = { x: bones[k].rotation.x, y: bones[k].rotation.y, z: bones[k].rotation.z };
                });
                avatarObj.glbMdl = mdl;
                avatarObj.baseY = mdl.position.y;
                avatarObj.bones = bones;
                avatarObj.rest = rest;
                root.add(mdl);
                procGroup.visible = false;

                // Attach real 3D flashlight.glb to EVERY character's right hand!
                const handHolder = new THREE.Group();
                if (bones.rHand) {
                  bones.rHand.add(handHolder);
                  const wScale = new THREE.Vector3();
                  bones.rHand.getWorldScale(wScale);
                  const invS = 1 / Math.max(0.001, (wScale.x + wScale.y + wScale.z) / 3);
                  handHolder.scale.setScalar(invS);
                } else {
                  handHolder.position.set(0.32, 1.08, 0.24);
                  root.add(handHolder);
                }
                gltfLoader.load(REPO_GLB_BASE + 'flashlight.glb', (fg) => {
                  try {
                    const fm = fg.scene.clone(true);
                    if (typeof stripGltfLights === 'function') stripGltfLights(fm);
                    const fb = new THREE.Box3().setFromObject(fm);
                    const fsz = fb.getSize(new THREE.Vector3());
                    const fsc = 0.26 / Math.max(fsz.x, fsz.y, fsz.z, 0.01);
                    fm.scale.setScalar(fsc);
                    fm.rotation.set(Math.PI / 2, 0, 0);
                    handHolder.add(fm);
                    avatarObj.handFlash = fm;
                  } catch (e) {}
                }, undefined, () => {});

                if (_cWalk) {
                  const mx = new THREE.AnimationMixer(mdl);
                  const qW = _cWalk.tracks ? _cWalk.tracks.filter((t) => t.name && !t.name.endsWith('.position')) : [];
                  const safeW = (qW.length > 0 && THREE.AnimationClip) ? new THREE.AnimationClip(_cWalk.name || 'walk', _cWalk.duration, qW) : _cWalk;
                  avatarObj.mixer = mx;
                  avatarObj.walkAct = mx.clipAction(safeW);
                  if (_cIdle) {
                    const qI = _cIdle.tracks ? _cIdle.tracks.filter((t) => t.name && !t.name.endsWith('.position')) : [];
                    const safeI = (qI.length > 0 && THREE.AnimationClip) ? new THREE.AnimationClip(_cIdle.name || 'idle', _cIdle.duration, qI) : _cIdle;
                    avatarObj.idleAct = mx.clipAction(safeI);
                    avatarObj.idleAct.play();
                  }
                }
              } catch (e) {}
            }, undefined, () => {});
          }

          root.visible = false;
          scene.add(root);
          return avatarObj;
        }

        function ensurePeerJs(cb) {
          if (window.Peer) { cb(); return; }
          if (peerJsLoaded) { setStatus("PeerJS kutubxonasi yuklanmoqda...", "#facc15"); return; }
          peerJsLoaded = true;
          setStatus("Onlayn modul yuklanmoqda...", "#facc15");
          const s = document.createElement('script');
          s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
          s.onload = () => cb();
          s.onerror = () => { peerJsLoaded = false; setStatus("Internet aloqasi yo'q — yolg'iz oflayn rejimda o'ynashingiz mumkin.", "#f87171"); };
          document.head.appendChild(s);
        }

        function setupConn(conn) {
          const pid = conn.peer;
          if (!peers[pid]) {
            peers[pid] = {
              conn, call: null, audioEl: null, name: 'Do\'st', zone: '',
              targetPos: new THREE.Vector3(0, 0, 0), targetYaw: 0, flashOn: true, walking: false,
              avatar: createHazmatAvatar('Do\'st'), phase: Math.random() * 6
            };
          } else {
            peers[pid].conn = conn;
          }
          conn.on('open', () => {
            conn.send({ t: 'hello', name: getMyName(), skin: mySkin, zone: state.zone, pass: joinPass, isHost });
            if (isHost) {
              pStateSync();
            }
            updatePeerCount();
            if (micEnabled && localStream && peer) {
              try {
                const call = peer.call(pid, localStream);
                attachCall(pid, call);
              } catch (e) {}
            }
          });
          function pStateSync() {
            try {
              conn.send({ t: 'room_meta', roomName, hasPass: !!roomPass, modeVal: currentModeVal, modeLabel: currentModeLabel });
            } catch (e) {}
          }
          conn.on('data', (d) => {
              if (d && d.t === 'auth_fail') {
                leaveRoom(d.reason || "Parol noto'g'ri!", '#f87171');
                return;
              }
              if (d && d.t === 'room_meta') {
                roomName = d.roomName || ('Xona #' + roomCode);
                if (d.hasPass) roomPass = '***';
                if (d.modeVal) currentModeVal = d.modeVal;
                if (d.modeLabel) currentModeLabel = d.modeLabel;
                setLobbyView(true);
                renderLobby();
                return;
              }
              if (d && (d.t === 'chat' || d.t === 'start') && window.__zulmatOnCoopMsg) {
                window.__zulmatOnCoopMsg(d);
                if (isHost && d.t === 'chat') {
                  Object.keys(peers).forEach((oid) => {
                    if (oid !== pid && peers[oid].conn && peers[oid].conn.open) {
                      try { peers[oid].conn.send(d); } catch (e) {}
                    }
                  });
                }
                return;
              }
              if (d && d.t === 'pos' && !isHost && d.z === state.zone && typeof d.mx === 'number' && state.monsterPos) {
                state.monsterPos.x += (d.mx - state.monsterPos.x) * 0.45;
                state.monsterPos.z += (d.mz - state.monsterPos.z) * 0.45;
                state.monsterYaw = d.my || state.monsterYaw;
                state.monsterChasing = !!d.mc;
              }
            const p = peers[pid];
            if (!p || !d) return;
            if (d.t === 'hello' && d.name) {
              if (isHost && roomPass && String(d.pass || '') !== roomPass) {
                p.authed = false;
                try { conn.send({ t: 'auth_fail', reason: "Parol noto'g'ri!" }); } catch (e) {}
                setTimeout(() => { try { conn.close(); } catch (e) {} }, 120);
                return;
              }
              p.authed = true;
              p.isHost = !!d.isHost;
              p.name = String(d.name).slice(0, 16);
              const sk = ['businessman','tvman','casual','man','girl','hazmat','survivor','anime_boy','anime_girl','fashion_girl'].includes(d.skin) ? d.skin : 'businessman';
              p.skin = sk;
              if (p.avatar) scene.remove(p.avatar.root);
              p.avatar = createHazmatAvatar(p.name, sk);
              if (isHost) {
                pStateSync();
              } else {
                setLobbyView(true);
              }
              if (typeof showToast === 'function') showToast(p.name + " xonaga qo'shildi!", 3000);
              updatePeerCount();
            } else if (d.t === 'mon_roar') {
            if (d.z === state.zone) {
              if (typeof Sound !== 'undefined' && Sound.playSfx) Sound.playSfx('monster_roar', 1.0, { rate: 0.9 });
              if (typeof showToast === 'function') showToast("YAQINDAN DAHSHATLI MAXLUQ NA'RASI ESHITILDI!", 2600);
              if (typeof elDangerVig !== 'undefined' && elDangerVig) { elDangerVig.style.opacity = '0.85'; setTimeout(() => { elDangerVig.style.opacity = '0'; }, 900); }
            }
            return;
          }
          if (d.t === 'mon_catch') {
            if (d.z === state.zone && (!d.target || (peer && d.target === peer.id))) {
              if (!(window.__zulmatGojoActive && window.__zulmatGojoActive()) && typeof startKillAnimation === 'function') {
                startKillAnimation();
              }
            }
            return;
          }
          if (d.t === 'pos') {
              p.zone = d.z || '';
              p.targetPos.set(d.x || 0, (d.y || 1.65) - 1.65, d.zz || 0);
              p.targetYaw = d.yaw || 0;
              p.flashOn = !!d.fl;
              p.walking = !!d.wk; p.speaking = !!d.spk;
            const monType = d.mon || '';
            if (p.monType !== monType) {
              p.monType = monType;
              if (p.avatar && p.avatar.root) {
                if (p.avatar.monMesh) { p.avatar.root.remove(p.avatar.monMesh); p.avatar.monMesh = null; }
                if (monType) {
                  const mg = new THREE.Group();
                  const darkM = new THREE.MeshBasicMaterial({ color: 0x050508 });
                  const eyeM = new THREE.MeshBasicMaterial({ color: monType === 'smiler' ? 0xffffff : 0xef4444 });
                  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 1.55, 7), darkM); torso.position.y = 1.65; mg.add(torso);
                  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.28), darkM); head.position.set(0, 2.55, 0.05); mg.add(head);
                  [-0.08, 0.08].forEach((ex) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeM); e.position.set(ex, 2.6, 0.2); mg.add(e); });
                  [-1, 1].forEach((sd) => {
                    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.03, 1.45, 6), darkM);
                    arm.position.set(sd * 0.42, 1.65, 0.28); arm.rotation.x = -0.65; mg.add(arm);
                    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.15, 6), darkM);
                    leg.position.set(sd * 0.22, 0.58, 0); mg.add(leg);
                  });
                  p.avatar.root.add(mg);
                  p.avatar.monMesh = mg;
                  if (p.avatar.glbMdl) p.avatar.glbMdl.visible = false;
                  if (p.avatar.label) p.avatar.label.visible = false;
                  if (p.avatar.beamCone) p.avatar.beamCone.visible = false;
                  if (p.avatar.flashLight) p.avatar.flashLight.intensity = 0;
                  if (p.avatar.handFlash) p.avatar.handFlash.visible = false;
                } else {
                  if (p.avatar.glbMdl) p.avatar.glbMdl.visible = true;
                  if (p.avatar.handFlash) p.avatar.handFlash.visible = true;
                }
              }
            }
              // Relay to other peers if host
              if (isHost) {
                Object.keys(peers).forEach((otherId) => {
                  if (otherId !== pid && peers[otherId].conn && peers[otherId].conn.open) {
                    peers[otherId].conn.send({ t: 'relay', from: pid, name: p.name, data: d });
                  }
                });
              }
            } else if (d.t === 'relay' && d.from && d.from !== (peer && peer.id)) {
              const rid = d.from;
              if (!peers[rid]) {
                peers[rid] = {
                  conn: null, call: null, audioEl: null, name: d.name || 'Do\'st', zone: '',
                  targetPos: new THREE.Vector3(), targetYaw: 0, flashOn: true, walking: false,
                  avatar: createHazmatAvatar(d.name || 'Do\'st'), phase: Math.random() * 6
                };
              }
              const rp = peers[rid];
              const rd = d.data || {};
              rp.zone = rd.z || '';
              rp.targetPos.set(rd.x || 0, (rd.y || 1.65) - 1.65, rd.zz || 0);
              rp.targetYaw = rd.yaw || 0;
              rp.flashOn = !!rd.fl;
              rp.walking = !!rd.wk;
            }
          });
          conn.on('close', () => {
            if (peers[pid]) {
              if (peers[pid].avatar) scene.remove(peers[pid].avatar.root);
              if (peers[pid].audioEl) { peers[pid].audioEl.pause(); peers[pid].audioEl.srcObject = null; }
              delete peers[pid];
              updatePeerCount();
            }
          });
        }

        function attachCall(pid, call) {
          if (!call) return;
          call.on('stream', (remoteStream) => {
            if (!peers[pid]) return;
            let a = peers[pid].audioEl;
            if (!a) {
              a = document.createElement('audio');
              a.autoplay = true;
              a.playsInline = true;
              a.muted = false;
              a.volume = 1.0;
              a.style.display = 'none';
              document.body.appendChild(a);
              peers[pid].audioEl = a;
            }
            a.srcObject = remoteStream;
            a.play().catch(() => {});
          });
        }

        function updatePeerCount() {
          const igW = document.getElementById('ingame-chat-wrap');
          if (igW) igW.classList.toggle('hidden', Object.keys(peers).length === 0);
          renderLobby();
        }


        function makeLanConn(pid, wsObj) {
          const handlers = { open: [], data: [], close: [] };
          const c = {
            peer: pid,
            open: true,
            send(obj) {
              if (!this.open) return;
              const str = JSON.stringify(obj);
              if (wsObj) { try { wsObj.send(str); } catch (e) {} }
              else if (window.ZulmatLan && window.ZulmatLan.sendTo) { try { window.ZulmatLan.sendTo(pid, str); } catch (e) {} }
            },
            on(ev, fn) { if (handlers[ev]) handlers[ev].push(fn); },
            close() {
              this.open = false;
              if (wsObj) { try { wsObj.close(); } catch (e) {} }
              handlers.close.forEach((f) => f());
            },
            _emit(ev, arg) { if (handlers[ev]) handlers[ev].forEach((f) => f(arg)); }
          };
          return c;
        }

        window.__zulmatLanOnMsg = (pid, rawStr) => {
          let c = peers[pid] && peers[pid].conn;
          if (!c) {
            c = makeLanConn(pid, null);
            setupConn(c);
            c._emit('open');
          }
          try { c._emit('data', JSON.parse(rawStr)); } catch (e) {}
        };
        window.__zulmatLanOnClose = (pid) => {
          if (peers[pid] && peers[pid].conn) peers[pid].conn._emit('close');
        };

        function hostLanRoom() {
          if (!window.ZulmatLan || !window.ZulmatLan.startHost) {
            setStatus("Mahalliy Wi-Fi host faqat Android APK da ishlaydi.", "#f87171");
            return;
          }
          const rnInp = document.getElementById('coop-room-name-inp');
          const rpInp = document.getElementById('coop-room-pass-inp');
          const customName = rnInp ? rnInp.value.trim().slice(0, 22) : '';
          roomPass = rpInp ? rpInp.value.trim().slice(0, 16) : '';
          joinPass = '';
          isHost = true;
          const ip = window.ZulmatLan.startHost();
          lanIp = (ip && ip !== '0.0.0.0') ? ip : '192.168.43.1';
          roomCode = lanIp;
          roomName = customName || 'Mahalliy Xona';
          setLobbyView(true);
          updatePeerCount();
        }

        function joinLanRoom(ipInput, pass) {
          joinPass = String(pass || '').trim().slice(0, 16);
          roomPass = '';
          isHost = false;
          const raw = String(ipInput || '').trim();
          const candidates = [];
          if (raw) {
            candidates.push(raw.includes('.') ? raw : ('192.168.43.' + raw));
          } else {
            if (window.ZulmatLan && window.ZulmatLan.getLocalIp) {
              const myIp = String(window.ZulmatLan.getLocalIp() || '');
              const parts = myIp.split('.');
              if (parts.length === 4) candidates.push(parts[0] + '.' + parts[1] + '.' + parts[2] + '.1');
            }
            ['192.168.43.1', '192.168.137.1', '172.20.10.1', '192.168.1.1'].forEach((g) => {
              if (!candidates.includes(g)) candidates.push(g);
            });
          }
          setStatus("Mahalliy Wi-Fi xonasi qidirilmoqda...", "#facc15");
          let connected = false;
          let failed = 0;
          candidates.forEach((ip) => {
            try {
              const ws = new WebSocket('ws://' + ip + ':8765');
              const tid = setTimeout(() => { if (!connected && ws.readyState !== 1) try { ws.close(); } catch (e) {} }, 2800);
              ws.onopen = () => {
                clearTimeout(tid);
                if (connected) { try { ws.close(); } catch (e) {} return; }
                connected = true;
                lanIp = ip;
                roomCode = ip;
                roomName = 'Mahalliy Xona';
                const pid = 'lan_host';
                lanSockets[pid] = ws;
                const c = makeLanConn(pid, ws);
                setupConn(c);
                c._emit('open');
                ws.onmessage = (ev) => { try { c._emit('data', JSON.parse(ev.data)); } catch (e) {} };
                ws.onclose = () => c._emit('close');
              };
              ws.onerror = () => {
                clearTimeout(tid);
                failed++;
                if (!connected && failed >= candidates.length) {
                  setStatus("Mahalliy xona topilmadi. Host IP ni tekshiring.", "#f87171");
                }
              };
            } catch (e) { failed++; }
          });
        }

        function hostRoom() {
          const rnInp = document.getElementById('coop-room-name-inp');
          const rpInp = document.getElementById('coop-room-pass-inp');
          const customName = rnInp ? rnInp.value.trim().slice(0, 22) : '';
          roomPass = rpInp ? rpInp.value.trim().slice(0, 16) : '';
          joinPass = '';
          ensurePeerJs(() => {
            if (peer) { try { peer.destroy(); } catch (e) {} }
            roomCode = String(Math.floor(1000 + Math.random() * 9000));
            roomName = customName || ('Xona #' + roomCode);
            isHost = true;
            setStatus("Xona yaratilmoqda (" + roomCode + ")...", "#facc15");
            peer = new window.Peer('zulmat-br-' + roomCode, { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun2.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } });
            peer.on('open', () => {
              setLobbyView(true);
              updatePeerCount();
              if (navigator.clipboard) navigator.clipboard.writeText(roomCode).catch(() => {});
            });
            peer.on('connection', (conn) => setupConn(conn));
            peer.on('call', (call) => {
              call.answer(localStream || undefined);
              attachCall(call.peer, call);
            });
            peer.on('error', (err) => setStatus("Xato: " + (err.type || err.message), "#f87171"));
          });
        }

        function joinRoom(code, pass) {
          const clean = String(code || '').replace(/[^0-9A-Za-z]/g, '').trim();
          if (clean.length < 4) { setStatus("4 xonali xona kodini kiriting!", "#facc15"); return; }
          joinPass = String(pass || '').trim().slice(0, 16);
          roomPass = '';
          ensurePeerJs(() => {
            if (peer) { try { peer.destroy(); } catch (e) {} }
            roomCode = clean;
            roomName = 'Xona #' + clean;
            isHost = false;
            setStatus("Xona " + clean + " ga ulanilmoqda...", "#facc15");
            peer = new window.Peer({ config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun2.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } });
            peer.on('open', () => {
              const conn = peer.connect('zulmat-br-' + clean, { reliable: false });
              setupConn(conn);
            });
            peer.on('call', (call) => {
              call.answer(localStream || undefined);
              attachCall(call.peer, call);
            });
            let retried = false;
            peer.on('error', (err) => {
              if (!retried && err && err.type === 'peer-unavailable') {
                retried = true;
                setStatus("Xona izlanmoqda (" + clean + ")...", "#facc15");
                setTimeout(() => {
                  try {
                    const c2 = peer.connect('zulmat-br-' + clean, { reliable: false });
                    setupConn(c2);
                  } catch (e) {}
                }, 1200);
                return;
              }
              setStatus("Ulanib bo'lmadi (" + (err.type || 'kod xato') + ")", "#f87171");
            });
          });
        }

        let micAnalyser = null, micData = null, micCtx = null, localSpeaking = false;
        function syncInGameMicUi() {
          const bIg = document.getElementById('btn-ingame-mic');
          const iOff = document.getElementById('ig-mic-icon-off');
          const iOn = document.getElementById('ig-mic-icon-on');
          if (bIg) {
            bIg.style.borderColor = micEnabled ? 'rgba(74, 222, 128, 0.72)' : 'rgba(248, 113, 113, 0.48)';
            bIg.style.color = micEnabled ? '#4ade80' : '#fca5a5';
            bIg.style.boxShadow = micEnabled ? '0 0 14px rgba(74, 222, 128, 0.35)' : '0 4px 14px rgba(0,0,0,0.45)';
          }
          if (iOff) iOff.classList.toggle('hidden', !!micEnabled);
          if (iOn) iOn.classList.toggle('hidden', !micEnabled);
        }
        function toggleMic() {
          const btn = document.getElementById('btn-coop-mic');
          if (micEnabled) {
            micEnabled = false;
            localSpeaking = false;
            micAnalyser = null; micData = null;
            if (micCtx) { try { micCtx.close(); } catch (e) {} micCtx = null; }
            if (localStream) { localStream.getTracks().forEach((t) => t.stop()); localStream = null; }
            const _lg = window.__zulmatLang || "uz"; if (btn) btn.textContent = _lg === "en" ? "MIC: OFF" : (_lg === "ru" ? "МИК: ВЫКЛ" : "MIK: O'CHIQ");
            syncInGameMicUi();
            return;
          }
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            if (typeof showToast === 'function') showToast("Mikrofon ruxsati mavjud emas.", true);
            setStatus("Brauzerda mikrofon ruxsati mavjud emas.", "#f87171");
            return;
          }
          navigator.mediaDevices.getUserMedia({ audio: true, video: false }).then((stream) => {
            localStream = stream;
            micEnabled = true;
            try {
              const AC = window.AudioContext || window.webkitAudioContext;
              if (AC) {
                micCtx = new AC();
                const src = micCtx.createMediaStreamSource(stream);
                micAnalyser = micCtx.createAnalyser();
                micAnalyser.fftSize = 256;
                src.connect(micAnalyser);
                micData = new Uint8Array(micAnalyser.frequencyBinCount);
              }
            } catch (e) {}
            const _lg = window.__zulmatLang || "uz"; if (btn) btn.textContent = _lg === "en" ? "MIC: ON" : (_lg === "ru" ? "МИК: ВКЛ" : "MIK: YONIQ");
            syncInGameMicUi();
            if (peer) {
              Object.keys(peers).forEach((pid) => {
                if (peers[pid].conn && peers[pid].conn.open) {
                  try { attachCall(pid, peer.call(pid, localStream)); } catch (e) {}
                }
              });
            }
          }).catch(() => {
            if (typeof showToast === 'function') showToast("Mikrofon ruxsati berilmadi.", true);
            setStatus("Mikrofon ruxsati berilmadi.", "#f87171");
          });
        }
        const _bIgMic = document.getElementById('btn-ingame-mic');
        if (_bIgMic) _bIgMic.addEventListener('click', (e) => { e.stopPropagation(); toggleMic(); });

        function tick(dt) {
          const _igW = document.getElementById('ingame-chat-wrap');
          if (_igW) {
            const _showChat = state.started && !state.ended && (!!roomCode || Object.keys(peers).length > 0);
            _igW.classList.toggle('hidden', !_showChat);
          }
          if (micEnabled && micAnalyser && micData) {
            try {
              micAnalyser.getByteTimeDomainData(micData);
              let sum = 0;
              for (let i = 0; i < micData.length; i++) {
                const v = (micData[i] - 128) / 128;
                sum += v * v;
              }
              localSpeaking = Math.sqrt(sum / micData.length) > 0.025;
            } catch (e) { localSpeaking = false; }
          } else {
            localSpeaking = false;
          }
          if (!peer) return;
          sendTimer += dt;
          if (sendTimer >= 0.065) {
            sendTimer = 0;
            const pkt = {
              t: 'pos',
              z: state.zone,
              x: Number(state.pos.x.toFixed(2)),
              y: Number(state.pos.y.toFixed(2)),
              zz: Number(state.pos.z.toFixed(2)),
              yaw: Number(state.yaw.toFixed(2)),
              fl: !!state.flashlightOn,
              wk: Math.hypot(state.vel ? state.vel.x : 0, state.vel ? state.vel.z : 0) > 0.25,
              spk: localSpeaking ? 1 : 0,
              mon: (window.__zulmatIsAdmin && window.__zulmatIsAdmin() && window.__zulmatAdminMonsterOn) ? (window.__zulmatAdminMonsterType || 'bacteria') : ''
            };
            if (isHost && state.monsterPos) {
              pkt.mx = Number(state.monsterPos.x.toFixed(2));
              pkt.mz = Number(state.monsterPos.z.toFixed(2));
              pkt.my = Number((state.monsterYaw || 0).toFixed(2));
              pkt.mc = !!state.monsterChasing;
            }
            Object.values(peers).forEach((p) => {
              if (p.conn && p.conn.open) { try { p.conn.send(pkt); } catch (e) {} }
            });
          }
          Object.values(peers).forEach((p) => {
            if (!p.avatar) return;
            const sameZone = (p.zone === state.zone);
            p.avatar.root.visible = sameZone;
            if (sameZone) {
              p.avatar.root.position.lerp(p.targetPos, Math.min(1, dt * 12));
              p.avatar.root.rotation.y = p.targetYaw;
              p.avatar.beamCone.visible = p.flashOn;
              p.avatar.flashLight.intensity = p.flashOn ? 1.2 : 0;
              if (p.avatar.label) {
                const isPublicOnline = (roomCode === 'ENDLESSPUBLIC');
                const dPeer = Math.hypot(state.pos.x - p.targetPos.x, state.pos.z - p.targetPos.z);
                if (isPublicOnline) {
                  p.avatar.label.material.depthTest = false;
                  p.avatar.label.material.fog = false;
                  p.avatar.label.renderOrder = 999;
                  const scPub = Math.min(3.0, Math.max(1.0, dPeer * 0.075));
                  p.avatar.label.scale.set(1.35 * scPub, 0.34 * scPub, 1);
                  p.avatar.label.visible = (dPeer < 120);
                } else {
                  p.avatar.label.material.depthTest = false;
                  p.avatar.label.material.fog = false;
                  p.avatar.label.renderOrder = 999;
                  const scF = Math.min(3.8, Math.max(1.0, dPeer * 0.085));
                  p.avatar.label.scale.set(1.35 * scF, 0.34 * scF, 1);
                  p.avatar.label.visible = !p.monType;
                }
              }
              if (p.avatar.speakSprite) {
                const showSpk = !!p.speaking && (!p.avatar.label || p.avatar.label.visible);
                p.avatar.speakSprite.visible = showSpk;
                if (showSpk) {
                  const tNow = performance.now() * 0.001;
                  const pulse = 1 + Math.abs(Math.sin(tNow * 10)) * 0.26;
                  const scF = (roomCode === 'ENDLESSPUBLIC') ? 1.0 : Math.min(3.4, Math.max(1.0, Math.hypot(state.pos.x - p.targetPos.x, state.pos.z - p.targetPos.z) * 0.08));
                  p.avatar.speakSprite.scale.set(0.55 * scF * pulse, 0.28 * scF * pulse, 1);
                  p.avatar.speakSprite.position.y = 2.66 + Math.sin(tNow * 11) * 0.05;
                }
              }
              if (p.avatar.mixer) {
                p.avatar.mixer.update(dt);
                if (p.walking && !p.avatar.isWalking && p.avatar.walkAct) {
                  p.avatar.isWalking = true;
                  if (p.avatar.idleAct && p.avatar.idleAct !== p.avatar.walkAct) p.avatar.idleAct.stop();
                  p.avatar.walkAct.reset().play();
                } else if (!p.walking && p.avatar.isWalking && p.avatar.idleAct) {
                  p.avatar.isWalking = false;
                  if (p.avatar.walkAct && p.avatar.idleAct !== p.avatar.walkAct) p.avatar.walkAct.stop();
                  p.avatar.idleAct.reset().play();
                }
              }
              const tIdle = performance.now() * 0.001;
              p.avatar.smoothSpd = (p.avatar.smoothSpd || 0) * 0.82 + (p.walking ? 1.0 : 0.0) * 0.18;
              const spdW = p.avatar.smoothSpd;
              if (spdW > 0.05) {
                p.phase += dt * (7.8 + spdW * 2.6);
                const sw = Math.sin(p.phase) * 0.52 * spdW;
                p.avatar.legL.rotation.x = sw;
                p.avatar.legR.rotation.x = -sw;
                p.avatar.armL.rotation.x = -sw * 0.65;
                if (p.avatar.bones && p.avatar.rest && !p.avatar.walkAct) {
                  const b = p.avatar.bones, r = p.avatar.rest;
                  if (b.lThigh) b.lThigh.rotation.x = r.lThigh.x + sw;
                  if (b.rThigh) b.rThigh.rotation.x = r.rThigh.x - sw;
                  if (b.lShin) b.lShin.rotation.x = r.lShin.x + Math.max(0, -sw * 1.15);
                  if (b.rShin) b.rShin.rotation.x = r.rShin.x + Math.max(0, sw * 1.15);
                  if (b.lArm) b.lArm.rotation.x = r.lArm.x - sw * 0.68;
                  if (b.rArm) b.rArm.rotation.x = r.rArm.x - 0.52 + sw * 0.25;
                  if (b.lFore) b.lFore.rotation.x = r.lFore.x - 0.22 * spdW;
                  if (b.rFore) b.rFore.rotation.x = r.rFore.x - 0.35;
                  if (b.spine) b.spine.rotation.y = r.spine.y + Math.cos(p.phase) * 0.065 * spdW;
                  if (p.avatar.glbMdl) p.avatar.glbMdl.position.y = (p.avatar.baseY || 0) + Math.abs(Math.sin(p.phase)) * 0.048 * spdW;
                }
              } else {
                p.avatar.legL.rotation.x *= 0.85;
                p.avatar.legR.rotation.x *= 0.85;
                p.avatar.armL.rotation.x *= 0.85;
                if (p.avatar.bones && p.avatar.rest && !p.avatar.walkAct) {
                  const b = p.avatar.bones, r = p.avatar.rest;
                  const br = Math.sin(tIdle * 2.1 + p.phase) * 0.025;
                  if (b.lThigh) b.lThigh.rotation.x += (r.lThigh.x - b.lThigh.rotation.x) * 0.16;
                  if (b.rThigh) b.rThigh.rotation.x += (r.rThigh.x - b.rThigh.rotation.x) * 0.16;
                  if (b.lShin) b.lShin.rotation.x += (r.lShin.x - b.lShin.rotation.x) * 0.16;
                  if (b.rShin) b.rShin.rotation.x += (r.rShin.x - b.rShin.rotation.x) * 0.16;
                  if (b.lArm) b.lArm.rotation.x += (r.lArm.x + br - b.lArm.rotation.x) * 0.16;
                  if (b.rArm) b.rArm.rotation.x += ((r.rArm.x - 0.38) - b.rArm.rotation.x) * 0.16;
                  if (b.spine) b.spine.rotation.y += (r.spine.y - b.spine.rotation.y) * 0.16;
                  if (p.avatar.glbMdl) p.avatar.glbMdl.position.y += ((p.avatar.baseY || 0) - p.avatar.glbMdl.position.y) * 0.2;
                }
              }
            }
            // Proximity Voice Chat distance attenuation (0m..30m)
            if (p.audioEl) {
              if (!sameZone) { p.audioEl.volume = 0.05; }
              else {
                const dist = Math.hypot(state.pos.x - p.targetPos.x, state.pos.z - p.targetPos.z);
                p.audioEl.volume = Math.max(0, Math.min(1, 1 - (dist - 3) / 27));
              }
            }
          });
        }

        // Bind UI
        const coopOv = document.getElementById('coop-overlay');
        const nameInp = document.getElementById('coop-name');
        try {
          const savedName = LSget('zulmat_player_name');
          if (savedName === 'Murodjon' || savedName === 'Sayohatchi') {
            LSset('zulmat_player_name', '');
          } else if (savedName && nameInp) {
            nameInp.value = savedName;
          }
        } catch (e) {}
        const bOpen = document.getElementById('btn-start-coop');
        const bClose = document.getElementById('btn-close-coop');
        const bHost = document.getElementById('btn-coop-host');
        const bJoin = document.getElementById('btn-coop-join');
        const bMic = document.getElementById('btn-coop-mic');
        const cInp = document.getElementById('coop-code-input');
        const SKIN_LABELS = { businessman: 'Sardor', tvman: 'TV Man', casual: 'Timur', man: 'Jasur', girl: 'Madina', hazmat: 'Hazmat K-7', survivor: 'Sevara', anime_boy: 'Ren', anime_girl: 'Kira', fashion_girl: 'Lola' };
        window.__zulmatSyncCharSummary = () => {
          const el = document.getElementById('coop-char-summary');
          if (!el) return;
          const _sn = LSget('zulmat_player_name');
          const nm = (nameInp && nameInp.value.trim()) ? nameInp.value.trim().slice(0, 16) : ((_sn && _sn !== 'Murodjon' && _sn !== 'Sayohatchi') ? _sn : 'Player #1');
          el.textContent = nm + ' • ' + (SKIN_LABELS[mySkin] || 'Sardor');
        };
        let _devId = '';
        try {
          _devId = LSget('zulmat_device_id') || '';
          if (!_devId) { _devId = 'zdev_' + Math.random().toString(36).slice(2) + Date.now().toString(36); LSset('zulmat_device_id', _devId); }
        } catch (e) { _devId = 'zdev_mem'; }
        let _lastValidNick = (nameInp && nameInp.value.trim()) ? nameInp.value.trim().slice(0, 16) : '';
        let _nickCheckTimer = null;
        async function verifyAndClaimNick(cand) {
          const clean = (cand || '').trim().slice(0, 16);
          // 1. Check active room peers immediately
          if (clean) {
            const low = clean.toLowerCase();
            const dupPeer = Object.values(peers || {}).some((p) => p && p.name && p.name.toLowerCase() === low);
            if (dupPeer) {
              if (nameInp) { nameInp.value = _lastValidNick; nameInp.style.borderColor = '#ef4444'; }
              try { LSset('zulmat_player_name', _lastValidNick); } catch (e) {}
              window.__zulmatSyncCharSummary();
              if (typeof showToast === 'function') showToast('Bu nik xonada band! Boshqa nik yozing.', true);
              return;
            }
          }
          // Admin/developer test nickname bypasses cross-install deviceId lock
          if (clean.toLowerCase() === 'revilend09') {
            _lastValidNick = clean;
            if (nameInp) nameInp.style.borderColor = 'rgba(250,204,21,0.32)';
            try { LSset('zulmat_player_name', clean); } catch (e) {}
            window.__zulmatSyncCharSummary();
            if (window.__zulmatSyncAdminUI) window.__zulmatSyncAdminUI();
            return;
          }
          // 2. Check global Redis database on Vercel
          try {
            const r = await fetch('https://backrooms-ai.vercel.app/api/dimension', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'claim_nick', nick: clean, oldNick: _lastValidNick, deviceId: _devId })
            });
            const d = await r.json();
            if (d && d.taken) {
              if (nameInp) { nameInp.value = _lastValidNick; nameInp.style.borderColor = '#ef4444'; }
              try { LSset('zulmat_player_name', _lastValidNick); } catch (e) {}
              window.__zulmatSyncCharSummary();
              if (window.__zulmatSyncAdminUI) window.__zulmatSyncAdminUI();
              if (typeof showToast === 'function') showToast('Bu nik allaqachon band! Boshqa nik tanlang.', true);
              return;
            }
          } catch (e) {}
          _lastValidNick = clean;
          if (nameInp) nameInp.style.borderColor = 'rgba(250,204,21,0.32)';
          try { LSset('zulmat_player_name', clean); } catch (e) {}
          window.__zulmatSyncCharSummary();
          if (window.__zulmatSyncAdminUI) window.__zulmatSyncAdminUI();
        }
        if (nameInp) {
          nameInp.addEventListener('input', () => {
            const v = nameInp.value.trim().slice(0, 16);
            try { LSset('zulmat_player_name', v); } catch (e) {}
            nameInp.style.borderColor = 'rgba(250,204,21,0.32)';
            window.__zulmatSyncCharSummary();
            if (window.__zulmatSyncAdminUI) window.__zulmatSyncAdminUI();
            clearTimeout(_nickCheckTimer);
            _nickCheckTimer = setTimeout(() => verifyAndClaimNick(v), 700);
          });
          nameInp.addEventListener('blur', () => {
            clearTimeout(_nickCheckTimer);
            verifyAndClaimNick(nameInp.value.trim().slice(0, 16));
          });
        }
        const bCoopOpenSkins = document.getElementById('btn-coop-open-skins');
        if (bCoopOpenSkins) bCoopOpenSkins.addEventListener('click', () => {
          if (coopOv) coopOv.classList.add('hidden');
          const st = document.getElementById('start-overlay');
          const mm = document.getElementById('start-main-menu');
          const sk = document.getElementById('start-skins-panel');
          if (st) st.classList.add('skins-open');
          if (mm) mm.classList.add('hidden');
          if (sk) sk.classList.remove('hidden');
          if (window.__zulmatUpdateSkinPreview) window.__zulmatUpdateSkinPreview();
        });
        if (bOpen && coopOv) bOpen.addEventListener('click', () => {
          const pmp = document.getElementById('play-mode-panel');
          const smm = document.getElementById('start-main-menu');
          if (pmp) pmp.classList.add('hidden');
          if (smm) smm.classList.remove('hidden');
          window.__zulmatSyncCharSummary();
          coopOv.classList.remove('hidden');
        });
        if (bClose && coopOv) bClose.addEventListener('click', () => coopOv.classList.add('hidden'));
        if (bHost) bHost.addEventListener('click', () => { if (netMode === 'lan') hostLanRoom(); else hostRoom(); });
        const bLeave = document.getElementById('btn-coop-leave');
        const jPassInp = document.getElementById('coop-join-pass-inp');
        const bNetOn = document.getElementById('btn-coop-net-online');
        const bNetLan = document.getElementById('btn-coop-net-lan');
        function setNetMode(m) {
          netMode = m;
          if (bNetOn) bNetOn.classList.toggle('active', m === 'online');
          if (bNetLan) bNetLan.classList.toggle('active', m === 'lan');
          if (cInp) cInp.placeholder = m === 'lan' ? "Host IP (bo'sh = avto)" : "Kod (4821)";
          setStatus(m === 'lan' ? "Mahalliy Wi-Fi: bitta telefonda Hotspot yoqing, qolganlar ulansin." : "Oflayn. Xona yarating yoki kod bilan kiring.", "#94a3b8");
        }
        if (bNetOn) bNetOn.addEventListener('click', () => setNetMode('online'));
        if (bNetLan) bNetLan.addEventListener('click', () => setNetMode('lan'));
        if (bJoin) bJoin.addEventListener('click', () => { if (netMode === 'lan') joinLanRoom(cInp ? cInp.value : '', jPassInp ? jPassInp.value : ''); else joinRoom(cInp ? cInp.value : '', jPassInp ? jPassInp.value : ''); });
        if (bLeave) bLeave.addEventListener('click', () => leaveRoom());
        if (bMic) bMic.addEventListener('click', toggleMic);
        const skinBtns = {
          businessman: document.getElementById('btn-skin-businessman'),
          tvman: document.getElementById('btn-skin-tvman'),
          casual: document.getElementById('btn-skin-casual'),
          man: document.getElementById('btn-skin-man'),
          girl: document.getElementById('btn-skin-girl'),
          hazmat: document.getElementById('btn-skin-hazmat'),
          survivor: document.getElementById('btn-skin-survivor')
        };
        const syncSkinUI = () => {
          Object.keys(skinBtns).forEach((k) => { if (skinBtns[k]) skinBtns[k].classList.toggle('active', mySkin === k); });
        };
        syncSkinUI();
        Object.keys(skinBtns).forEach((k) => {
          if (skinBtns[k]) skinBtns[k].addEventListener('click', () => {
            if (window.__zulmatIsSkinUnlocked && !window.__zulmatIsSkinUnlocked(k)) return;
            mySkin = k;
            try { LSset('zulmat_player_skin', mySkin); LSset('zulmat_skin', mySkin); } catch (e) {}
            syncSkinUI();
            if (window.__zulmatSyncCharSummary) window.__zulmatSyncCharSummary();
          });
        });

        const chatLog = document.getElementById('coop-chat-log');
        const chatInp = document.getElementById('coop-chat-input');
        const btnSend = document.getElementById('btn-coop-send');
        const btnStartCoop = document.getElementById('btn-coop-start');
        const modeSel = document.getElementById('coop-mode-select');
        const modeBtn = document.getElementById('coop-mode-btn');
        const modeLbl = document.getElementById('coop-mode-label');
        const modeMenu = document.getElementById('coop-mode-menu');
        if (modeBtn && modeMenu) {
          modeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = modeMenu.classList.toggle('hidden') === false;
            modeBtn.classList.toggle('open', open);
          });
          modeMenu.querySelectorAll('.z-dd-opt').forEach((opt) => {
            opt.addEventListener('click', (e) => {
              e.stopPropagation();
              const v = opt.getAttribute('data-val') || '0';
              if (modeSel) modeSel.value = v;
              if (modeLbl) modeLbl.textContent = opt.textContent;
              currentModeVal = v;
              currentModeLabel = opt.textContent;
              if (isHost) broadcastCoop({ t: 'room_meta', roomName, hasPass: !!roomPass, modeVal: currentModeVal, modeLabel: currentModeLabel });
              modeMenu.querySelectorAll('.z-dd-opt').forEach((o) => o.classList.toggle('active', o === opt));
              modeMenu.classList.add('hidden');
              modeBtn.classList.remove('open');
            });
          });
          document.addEventListener('click', () => {
            if (!modeMenu.classList.contains('hidden')) {
              modeMenu.classList.add('hidden');
              modeBtn.classList.remove('open');
            }
          });
        }
        const igWrap = document.getElementById('ingame-chat-wrap');
        const igBox = document.getElementById('ingame-chat-box');
        const igToggle = document.getElementById('btn-ingame-chat-toggle');
        const igDot = document.getElementById('ingame-chat-dot');
        const igMsgs = document.getElementById('ingame-chat-msgs');
        const igHist = document.getElementById('ingame-chat-history');
        const igQuick = document.getElementById('ingame-chat-quick');
        const igTabQuick = document.getElementById('btn-chat-tab-quick');
        const igTabHist = document.getElementById('btn-chat-tab-hist');
        const igTabTitle = document.getElementById('ingame-chat-tab-title');
        const igClose = document.getElementById('btn-chat-drawer-close');
        const igInp = document.getElementById('ingame-chat-inp');
        const igBtn = document.getElementById('btn-ingame-chat-send');
        let _lastChatT = 0;
        let _liveFeedTid = null;
        let _activeChatTab = 'quick';

        const QUICK_PHRASES = {
          uz: ["Yordam bering!", "Bu yoqqa keling!", "Maxluq yaqinlashyapti!", "Chiqishni topdim!", "Meni kuting!", "Orqaga chekin!"],
          en: ["Help me!", "Come here!", "Monster nearby!", "Found the exit!", "Wait for me!", "Fall back!"],
          ru: ["Помогите!", "Идите сюда!", "Монстр рядом!", "Нашёл выход!", "Подождите меня!", "Отступаем!"]
        };

        function setChatDrawerTab(tab) {
          _activeChatTab = tab;
          const lg = window.__zulmatLang || 'uz';
          if (igQuick) igQuick.classList.toggle('hidden', tab !== 'quick');
          if (igHist) igHist.classList.toggle('hidden', tab !== 'hist');
          if (igTabQuick) {
            igTabQuick.style.background = tab === 'quick' ? 'rgba(56,189,248,0.22)' : 'transparent';
            igTabQuick.style.color = tab === 'quick' ? '#7dd3fc' : '#94a3b8';
          }
          if (igTabHist) {
            igTabHist.style.background = tab === 'hist' ? 'rgba(56,189,248,0.22)' : 'transparent';
            igTabHist.style.color = tab === 'hist' ? '#7dd3fc' : '#94a3b8';
          }
          if (igTabTitle) {
            igTabTitle.textContent = tab === 'quick'
              ? (lg === 'en' ? 'QUICK CHAT' : (lg === 'ru' ? 'БЫСТРЫЙ ЧАТ' : 'TEZKOR XABARLAR'))
              : (lg === 'en' ? 'CHAT HISTORY' : (lg === 'ru' ? 'ИСТОРИЯ ЧАТА' : 'ESKI XABARLAR'));
          }
          if (tab === 'hist' && igHist) igHist.scrollTop = igHist.scrollHeight;
        }

        function renderQuickPhrases() {
          if (!igQuick) return;
          const lg = window.__zulmatLang || 'uz';
          const list = QUICK_PHRASES[lg] || QUICK_PHRASES.uz;
          igQuick.innerHTML = '';
          list.forEach((txt) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = txt;
            b.style.cssText = 'text-align:left;padding:6px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.09);background:rgba(15,23,42,0.62);color:#e2e8f0;font-size:11px;cursor:pointer;';
            b.addEventListener('click', (e) => {
              e.stopPropagation();
              if (!chatRateOk()) return;
              const myN = getMyName();
              appendChat(myN, txt);
              broadcastCoop({ t: 'chat', name: myN, text: txt });
              closeChatDrawer();
            });
            igQuick.appendChild(b);
          });
        }

        function openChatDrawer() {
          renderQuickPhrases();
          setChatDrawerTab(_activeChatTab);
          if (igBox) igBox.classList.remove('hidden');
          if (igToggle) igToggle.classList.add('hidden');
          const _bm0 = document.getElementById('btn-ingame-mic'); if (_bm0) _bm0.classList.add('hidden');
          if (igDot) igDot.classList.add('hidden');
        }
        function closeChatDrawer() {
          if (igBox) igBox.classList.add('hidden');
          if (igToggle) igToggle.classList.remove('hidden');
          const _bm1 = document.getElementById('btn-ingame-mic'); if (_bm1) _bm1.classList.remove('hidden');
          if (igInp) igInp.blur();
        }
        function showLiveFeedBriefly() {
          if (!igMsgs) return;
          igMsgs.classList.remove('hidden');
          igMsgs.style.opacity = '1';
          if (_liveFeedTid) clearTimeout(_liveFeedTid);
          _liveFeedTid = setTimeout(() => {
            igMsgs.style.opacity = '0';
            setTimeout(() => { if (igMsgs.style.opacity === '0') igMsgs.classList.add('hidden'); }, 380);
          }, 6500);
        }
        function scheduleChatHide() {
          // Drawer starts collapsed; live feed auto-hides after 6.5s
          closeChatDrawer();
        }
        if (igToggle) igToggle.addEventListener('click', (e) => { e.stopPropagation(); openChatDrawer(); });
        if (igClose) igClose.addEventListener('click', (e) => { e.stopPropagation(); closeChatDrawer(); });
        if (igTabQuick) igTabQuick.addEventListener('click', (e) => { e.stopPropagation(); setChatDrawerTab('quick'); });
        if (igTabHist) igTabHist.addEventListener('click', (e) => { e.stopPropagation(); setChatDrawerTab('hist'); });
        if (igBox) igBox.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
        renderQuickPhrases();

        function chatRateOk() {
          const n = Date.now();
          if (n - _lastChatT < 700) return false;
          _lastChatT = n;
          return true;
        }
        function mkChatRow(sender, text, color, timeStr) {
          const row = document.createElement('div');
          if (timeStr) {
            const tm = document.createElement('span');
            tm.style.cssText = 'color:#64748b;font-size:9.5px;margin-right:4px;';
            tm.textContent = '[' + timeStr + ']';
            row.appendChild(tm);
          }
          const st = document.createElement('strong');
          st.style.color = color;
          st.textContent = String(sender).slice(0, 24) + ':';
          row.appendChild(st);
          row.appendChild(document.createTextNode(' ' + String(text).slice(0, 200)));
          return row;
        }
        function appendChat(sender, text) {
          if (!chatLog || !text) return;
          const now = new Date();
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          const tStr = hh + ':' + mm;
          chatLog.appendChild(mkChatRow(sender, text, '#fde047'));
          while (chatLog.children.length > 60) chatLog.removeChild(chatLog.firstChild);
          chatLog.scrollTop = chatLog.scrollHeight;
          // 1. Always save to Clock History tab inside right drawer
          if (igHist) {
            igHist.appendChild(mkChatRow(sender, text, '#7dd3fc', tStr));
            while (igHist.children.length > 80) igHist.removeChild(igHist.firstChild);
            igHist.scrollTop = igHist.scrollHeight;
          }
          // 2. Pop up briefly on the left side (old spot) and auto-fade after 6.5s
          if (igMsgs) {
            igMsgs.appendChild(mkChatRow(sender, text, '#7dd3fc'));
            while (igMsgs.children.length > 4) igMsgs.removeChild(igMsgs.firstChild);
            igMsgs.scrollTop = igMsgs.scrollHeight;
            showLiveFeedBriefly();
          }
          if (igBox && igBox.classList.contains('hidden') && igDot) {
            igDot.classList.remove('hidden');
          }
        }
        function sendInGameChat() {
          if (!igInp) return;
          const txt = igInp.value.trim().slice(0, 200);
          if (!txt || !chatRateOk()) return;
          igInp.value = '';
          const myN = getMyName();
          appendChat(myN, txt);
          broadcastCoop({ t: 'chat', name: myN, text: txt });
          closeChatDrawer();
        }
        if (igBtn) igBtn.addEventListener('click', sendInGameChat);
        if (igInp) igInp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') sendInGameChat(); });
        function sendChatMsg() {
          if (!chatInp) return;
          const txt = chatInp.value.trim().slice(0, 200);
          if (!txt || !chatRateOk()) return;
          chatInp.value = '';
          const myN = getMyName();
          appendChat(myN, txt);
          broadcastCoop({ t: 'chat', name: myN, text: txt });
        }
        if (btnSend) btnSend.addEventListener('click', sendChatMsg);
        if (chatInp) chatInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChatMsg(); });

        function launchCoopMode(modeVal) {
          const co = document.getElementById('coop-overlay');
          const st = document.getElementById('start-overlay');
          if (co) co.classList.add('hidden');
          if (st) st.classList.add('hidden');
          if (typeof Sound !== 'undefined' && Sound.init) Sound.init();
          if (window.__zulmatStopStartMenuBgm) window.__zulmatStopStartMenuBgm();
          document.body.classList.add('game-started');
          state.started = true;
          state.paused = false;
          if (modeVal === 'endless' && window.__zulmatStartEndless) { window.__zulmatStartEndless(); return; }
          if (modeVal === 'metro') { enterMetroLobby(false); return; }
          const lvlKey = isNaN(modeVal) ? modeVal : Number(modeVal);
          resetGame(lvlKey);
        }
        if (btnStartCoop) btnStartCoop.addEventListener('click', () => {
          const mv = modeSel ? modeSel.value : '0';
          broadcastCoop({ t: 'start', mode: mv });
          launchCoopMode(mv);
        });
        window.__zulmatOnCoopMsg = (d) => {
          if (!d) return;
          if (d.t === 'chat') appendChat(d.name || "Do'st", d.text || '');
          if (d.t === 'start') launchCoopMode(d.mode || '0');
        };
        function joinPublicEndless() {
          ensurePeerJs(() => {
            if (peer) { try { peer.destroy(); } catch (e) {} }
            const pubId = 'zulmat-br-ENDLESSPUBLIC';
            roomCode = 'ENDLESSPUBLIC';
            isHost = false;
            peer = new window.Peer({ config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun2.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } });
            peer.on('open', () => {
              const conn = peer.connect(pubId, { reliable: false });
              setupConn(conn);
              const cw = document.getElementById('ingame-chat-wrap');
              if (cw) { cw.classList.remove('hidden'); scheduleChatHide(); }
            });
            peer.on('call', (call) => {
              call.answer(localStream || undefined);
              attachCall(call.peer, call);
            });
            peer.on('error', (err) => {
              if (err && err.type === 'peer-unavailable') {
                // No public host yet -> become the shared Endless host automatically!
                try { peer.destroy(); } catch (e) {}
                isHost = true;
                peer = new window.Peer(pubId, { config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun2.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } });
                peer.on('open', () => {
                  const cw = document.getElementById('ingame-chat-wrap');
                  if (cw) { cw.classList.remove('hidden'); scheduleChatHide(); }
                  if (typeof showToast === 'function') showToast("Onlayn Cheksiz server yaratildi — boshqa o'yinchilar ulanishi mumkin!");
                });
                peer.on('connection', (conn) => {
                  setupConn(conn);
                  if (typeof showToast === 'function') showToast("Yangi o'yinchi onlayn Cheksiz dunyoga kirdi!");
                });
                peer.on('call', (call) => {
                  call.answer(localStream || undefined);
                  attachCall(call.peer, call);
                });
              }
            });
          });
        }
        window.__zulmatRefreshCoopLang = () => {
          const _lg = window.__zulmatLang || 'uz';
          const _bm = document.getElementById('btn-coop-mic');
          if (_bm) _bm.textContent = micEnabled ? (_lg === 'en' ? 'MIC: ON' : (_lg === 'ru' ? 'МИК: ВКЛ' : 'MIK: YONIQ')) : (_lg === 'en' ? 'MIC: OFF' : (_lg === 'ru' ? 'МИК: ВЫКЛ' : "MIK: O'CHIQ"));
          if (inLobby) renderLobby();
        };
        window.__zulmatJoinPublicEndless = joinPublicEndless;
        window.__zulmatLeaveCoop = leaveRoom;

        window.__zulmatGetOnlinePeers = () => Object.keys(peers).map((pid) => {
          const p = peers[pid];
          return { id: pid, name: p.name || "O'yinchi", zone: p.zone || '', x: p.targetPos ? p.targetPos.x : 0, z: p.targetPos ? p.targetPos.z : 0 };
        });
        window.__zulmatAdminMonRoar = () => {
          if (!(window.__zulmatIsAdmin && window.__zulmatIsAdmin() && window.__zulmatAdminMonsterOn)) return;
          if (typeof Sound !== 'undefined' && Sound.playSfx) Sound.playSfx('monster_roar', 1.0, { rate: 0.92 });
          Object.values(peers).forEach((p) => { try { if (p.conn && p.conn.open) p.conn.send({ t: 'mon_roar', z: state.zone, x: state.pos.x, zz: state.pos.z }); } catch (e) {} });
          if (typeof showToast === 'function') showToast("MAXLUQ NA'RASI YUBORILDI!", 2000);
        };
        window.__zulmatAdminMonCatch = () => {
          if (!(window.__zulmatIsAdmin && window.__zulmatIsAdmin() && window.__zulmatAdminMonsterOn)) return;
          let hit = null, bestD = 3.2;
          Object.keys(peers).forEach((pid) => {
            const p = peers[pid];
            if (!p || p.zone !== state.zone || !p.targetPos) return;
            const dist = Math.hypot(state.pos.x - p.targetPos.x, state.pos.z - p.targetPos.z);
            if (dist < bestD) { bestD = dist; hit = { pid, p }; }
          });
          if (hit) {
            try { if (hit.p.conn && hit.p.conn.open) hit.p.conn.send({ t: 'mon_catch', z: state.zone, target: hit.pid }); } catch (e) {}
            if (typeof Sound !== 'undefined' && Sound.playSfx) Sound.playSfx('monster_roar', 1.0);
            if (typeof showToast === 'function') showToast((hit.p.name || "O'yinchi") + " USHLANDI (Jumpscare)!", 2500);
          } else {
            if (typeof showToast === 'function') showToast("Yaqinda (3m ichida) o'yinchi yo'q — yaqinroq boring!", 2000);
          }
        };
        window.__zulmatAdminMonDash = () => {
          if (!(window.__zulmatIsAdmin && window.__zulmatIsAdmin() && window.__zulmatAdminMonsterOn)) return;
          window.__zulmatAdminDashUntil = performance.now() + 3500;
          if (typeof Sound !== 'undefined' && Sound.playSfx) Sound.playSfx('monster_roar', 0.6, { rate: 1.25 });
          if (typeof showToast === 'function') showToast("CHAKMOQ TEZLIK (3.5s)!", 1800);
        };
        return { tick, joinPublicEndless };
      })();

      
      // ============================================================
      // FIRST-PERSON 3D GLB BODY & LEGS (Only visible when looking down!)
      // ============================================================
      const fpBody = (function() {
        const root = new THREE.Group();
        const glbWrap = new THREE.Group();
        // Shift behind camera eye (+Z in local Three.js space) so forward view stays 100% clear
        glbWrap.position.set(0, -0.05, 0.36);
        glbWrap.rotation.y = Math.PI;
        glbWrap.visible = false;
        const fpShadow = makeContactShadow(0.56, 0.56);
        fpShadow.position.set(0, 0.025, 0);
        root.add(glbWrap, fpShadow);
        root.visible = false;
        scene.add(root);

        let mixer = null, walkAct = null, glbLoaded = false, loadedSkinId = null;
        let rArmBone = null, rForeBone = null, rHandBone = null, lHandBone = null, lThighBone = null, rThighBone = null, lShinBone = null, rShinBone = null, lArmBone = null, fpWalkPhase = 0, rArmRestZ = 0, rForeRestX = 0, lThighRestX = 0, rThighRestX = 0, lShinRestX = 0, rShinRestX = 0, lArmRestX = 0, rArmRestX = 0, smoothSpd = 0;
        window.__zulmatGetGlbHand = () => rHandBone ? { hand: rHandBone, arm: rArmBone, fore: rForeBone } : null;
        window.__zulmatGetGlbLeftHand = () => lHandBone ? { hand: lHandBone } : null;
        function ensureGlbBody() {
          if (typeof gltfLoader === 'undefined' || typeof REPO_GLB_BASE === 'undefined') return;
          let sid = 'businessman';
          try { sid = LSget('zulmat_player_skin') || LSget('zulmat_skin') || 'businessman'; } catch (e) {}
          if (loadedSkinId === sid) return;
          loadedSkinId = sid;
          glbLoaded = false;
          rHandBone = null; lHandBone = null; rForeBone = null; rArmBone = null; lArmBone = null; lThighBone = null; rThighBone = null; lShinBone = null; rShinBone = null; mixer = null; walkAct = null;
          while (glbWrap.children.length) glbWrap.remove(glbWrap.children[0]);
          const map = {
            businessman: 'player_businessman.glb',
            tvman: 'player_tvman.glb',
            casual: 'player_casual.glb',
            man: 'player_man.glb',
            girl: 'player_girl.glb',
            hazmat: 'player_hazmat.glb',
            explorer: 'player_explorer.glb',
            survivor: 'player_survivor.glb',
            anime_boy: 'player_anime_boy.glb',
            anime_girl: 'player_anime_girl.glb',
            fashion_girl: 'player_fashion_girl.glb'
          };
          const skinFile = map[sid] || 'player_businessman.glb';
          gltfLoader.load(REPO_GLB_BASE + skinFile, (gltf) => {
            try {
              const mdl = gltf.scene;
              const _fpAnims = gltf.animations || [];
              const _fpIdle = _fpAnims.find((a) => /idle|stand|breath/i.test(a.name) && !/t.?pose/i.test(a.name));
              const _fpWalk = _fpAnims.find((a) => /walk|run/i.test(a.name) && !/t.?pose/i.test(a.name)) || null;
              if (_fpWalk) {
                mixer = new THREE.AnimationMixer(mdl);
                walkAct = mixer.clipAction(_fpWalk);
                walkAct.play();
                mixer.update(0.04);
                walkAct.paused = true;
              } else if (_fpIdle) {
                const _tMx = new THREE.AnimationMixer(mdl);
                _tMx.clipAction(_fpIdle).play();
                _tMx.update(0.04);
              } else if (window.__zulmatLowerArmsFromTPose) {
                window.__zulmatLowerArmsFromTPose(mdl);
              }
              if (window.__zulmatNormalizeRigged) window.__zulmatNormalizeRigged(mdl, 1.70);
              mdl.traverse((o) => {
                if (o.isMesh || o.isSkinnedMesh) {
                  o.castShadow = true;
                  o.frustumCulled = false;
                }
                if (o.isBone) {
                  const bn = o.name || '';
                  if (/head|neck/i.test(bn)) o.scale.setScalar(0.0001);
                  if (!rHandBone && /(righthand|hand[._]r|wrist[._]r)/i.test(bn) && !/(thumb|index|middle|ring|pinky|finger)/i.test(bn)) rHandBone = o;
                  else if (!lHandBone && /(lefthand|hand[._]l|wrist[._]l)/i.test(bn) && !/(thumb|index|middle|ring|pinky|finger)/i.test(bn)) lHandBone = o;
                  else if (!rForeBone && /(rightforearm|forearm_r|lowerarm_r)/i.test(bn)) rForeBone = o;
                  else if (!rArmBone && /(rightarm|upperarm_r|arm_r|upper_arm[._]r|r_upperarm)/i.test(bn) && !/fore|twist|ik/i.test(bn)) rArmBone = o;
                  else if (!lArmBone && /(leftarm|upperarm_l|arm_l|upper_arm[._]l|l_upperarm)/i.test(bn) && !/fore|twist|ik/i.test(bn)) lArmBone = o;
                  else if (!lThighBone && /(left.?up.?leg|up.?leg[._ ]?l|thigh[._ ]?l|l[._ ]?thigh|upper.?leg[._ ]?l|l[._ ]?upper.?leg|hip[._ ]?l|l[._ ]?hip|l[._ ]?upleg|thighl|uplegl)/i.test(bn) && !/twist|ik|pole|toe|foot/i.test(bn)) lThighBone = o;
                  else if (!rThighBone && /(right.?up.?leg|up.?leg[._ ]?r|thigh[._ ]?r|r[._ ]?thigh|upper.?leg[._ ]?r|r[._ ]?upper.?leg|hip[._ ]?r|r[._ ]?hip|r[._ ]?upleg|thighr|uplegr)/i.test(bn) && !/twist|ik|pole|toe|foot/i.test(bn)) rThighBone = o;
                  else if (!lShinBone && /(left.?leg|shin[._ ]?l|l[._ ]?shin|calf[._ ]?l|l[._ ]?calf|lower.?leg[._ ]?l|l[._ ]?lower.?leg|knee[._ ]?l|l[._ ]?knee|leg[._ ]?l|l[._ ]?leg|shinl|calfl)/i.test(bn) && !/up|thigh|hip|twist|ik|pole|toe|foot/i.test(bn)) lShinBone = o;
                  else if (!rShinBone && /(right.?leg|shin[._ ]?r|r[._ ]?shin|calf[._ ]?r|r[._ ]?calf|lower.?leg[._ ]?r|r[._ ]?lower.?leg|knee[._ ]?r|r[._ ]?knee|leg[._ ]?r|r[._ ]?leg|shinr|calfr)/i.test(bn) && !/up|thigh|hip|twist|ik|pole|toe|foot/i.test(bn)) rShinBone = o;
                }
              });
              rArmRestZ = rArmBone ? rArmBone.rotation.z : 0; rForeRestX = rForeBone ? rForeBone.rotation.x : 0; lThighRestX = lThighBone ? lThighBone.rotation.x : 0; rThighRestX = rThighBone ? rThighBone.rotation.x : 0; lShinRestX = lShinBone ? lShinBone.rotation.x : 0; rShinRestX = rShinBone ? rShinBone.rotation.x : 0; lArmRestX = lArmBone ? lArmBone.rotation.x : 0; rArmRestX = rArmBone ? rArmBone.rotation.x : 0;
              glbWrap.add(mdl);
              if (!mixer && _fpWalk) {
                mixer = new THREE.AnimationMixer(mdl);
                walkAct = mixer.clipAction(_fpWalk);
                walkAct.play();
                walkAct.paused = true;
              }
              glbLoaded = true;
            } catch (e) {}
          }, undefined, () => {});
        }

        let prevX = 0, prevZ = 0, hasPrev = false;
        function update(dt) {
          root.visible = state.started && !state.hiding && !state.ended && state.zone !== 'levelendless_hide' && state.trainAnim !== 'departing';
          if (!root.visible) { hasPrev = false; return; }
          ensureGlbBody();
          const vx = hasPrev && dt > 0.0005 ? (state.pos.x - prevX) / dt : 0;
          const vz = hasPrev && dt > 0.0005 ? (state.pos.z - prevZ) / dt : 0;
          prevX = state.pos.x; prevZ = state.pos.z; hasPrev = true;
          state.vel = { x: vx, z: vz };

          const groundY = Math.max(0, state.pos.y - (state.crouching ? 0.92 : 1.65));
          root.position.set(state.pos.x, groundY, state.pos.z);
          root.rotation.y = state.yaw;

          // Show real 3D GLB body ONLY when looking well down at feet OR raising right arm to hold Radar
          const radarActive = (state.radarTimer > 0);
          glbWrap.visible = glbLoaded && (state.pitch < -0.58 || radarActive);
          glbWrap.position.z = 0.22;
          glbWrap.scale.y = state.crouching ? 0.62 : 1.0;

          const rawSpd = Math.hypot(vx, vz);
          smoothSpd = smoothSpd * 0.55 + rawSpd * 0.45;
          const spd = smoothSpd;
          if (mixer && walkAct) {
            if (spd > 0.25) {
              walkAct.paused = false;
              walkAct.timeScale = spd > 5.0 ? 1.45 : 0.95;
            } else {
              walkAct.paused = true;
            }
            mixer.update(dt);
          }
          // Procedural leg/arm stride swing so looking down ALWAYS shows real footsteps on all 10 skins
          if (spd > 0.20) {
            fpWalkPhase += dt * (spd > 5.0 ? 11.5 : 8.2);
            const sw = Math.sin(fpWalkPhase) * (spd > 5.0 ? 0.62 : 0.48);
            if (lThighBone) lThighBone.rotation.x = lThighRestX + sw;
            if (rThighBone) rThighBone.rotation.x = rThighRestX - sw;
            if (lShinBone) lShinBone.rotation.x = lShinRestX + Math.max(0, -sw * 0.78);
            if (rShinBone) rShinBone.rotation.x = rShinRestX + Math.max(0, sw * 0.78);
            if (lArmBone) lArmBone.rotation.x = lArmRestX - sw * 0.45;
            if (rArmBone && !radarActive) rArmBone.rotation.x = rArmRestX + sw * 0.45;
            glbWrap.position.y = -0.05 + Math.abs(Math.sin(fpWalkPhase)) * 0.055;
          } else {
            if (lThighBone) lThighBone.rotation.x += (lThighRestX - lThighBone.rotation.x) * 0.22;
            if (rThighBone) rThighBone.rotation.x += (rThighRestX - rThighBone.rotation.x) * 0.22;
            if (lShinBone) lShinBone.rotation.x += (lShinRestX - lShinBone.rotation.x) * 0.22;
            if (rShinBone) rShinBone.rotation.x += (rShinRestX - rShinBone.rotation.x) * 0.22;
            if (lArmBone) lArmBone.rotation.x += (lArmRestX - lArmBone.rotation.x) * 0.22;
            if (rArmBone && !radarActive) rArmBone.rotation.x += (rArmRestX - rArmBone.rotation.x) * 0.22;
            glbWrap.position.y += (-0.05 - glbWrap.position.y) * 0.22;
          }
          if (radarActive && rArmBone) {
            rArmBone.rotation.x = -0.95;
            rArmBone.rotation.z = -0.18;
            if (rForeBone) rForeBone.rotation.x = -0.55;
          } else if (rArmBone && !mixer) {
            rArmBone.rotation.z = rArmRestZ;
            if (rForeBone) rForeBone.rotation.x = rForeRestX;
          }
        }
        return { update };
      })();


      // ============================================================
      // POLTERGEIST FLYING CHAIR SCREAMER (Sudden toppled/flung chair!)
      // ============================================================
      const poltergeistChair = (function () {
        const g = new THREE.Group();
        const woodM = new THREE.MeshLambertMaterial({ color: 0x7c5338 });
        const darkWoodM = new THREE.MeshLambertMaterial({ color: 0x5c3a24 });
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.52), woodM);
        seat.position.y = 0.48;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.06), darkWoodM);
        back.position.set(0, 0.76, -0.23);
        const legGeo = new THREE.BoxGeometry(0.06, 0.48, 0.06);
        [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]].forEach(([lx, lz]) => {
          const leg = new THREE.Mesh(legGeo, darkWoodM);
          leg.position.set(lx, 0.24, lz);
          leg.castShadow = true;
          g.add(leg);
        });
        seat.castShadow = true;
        back.castShadow = true;
        g.add(seat, back);
        g.visible = false;
        scene.add(g);

        let active = false, life = 0, nextCD = 28 + Math.random() * 22;
        let vx = 0, vy = 0, vz = 0, rvx = 0, rvy = 0, rvz = 0, bounced = false, settled = false;
        const SAFE_ZONES = { metro_lobby: 1, level61: 1, level3999: 1, levelmanila: 1, level37: 1, level7: 1, level922: 1 };

        function isPointClear(px, pz, pad = 0.55) {
          if (typeof getZoneBoxes !== 'function') return true;
          const bxs = getZoneBoxes();
          for (let i = 0; i < bxs.length; i++) {
            const b = bxs[i];
            if (Math.abs(px - b.x) < b.halfX + pad && Math.abs(pz - b.z) < b.halfZ + pad) return false;
          }
          return true;
        }

        function trigger() {
          const sinY = Math.sin(state.yaw), cosY = Math.cos(state.yaw);
          const fwdX = -sinY, fwdZ = -cosY;
          const rightX = cosY, rightZ = -sinY;
          const side = Math.random() < 0.5 ? -1 : 1;
          const sx = state.pos.x + fwdX * 5.4 + rightX * side * 1.9;
          const sz = state.pos.z + fwdZ * 5.4 + rightZ * side * 1.9;
          const tx = state.pos.x + fwdX * 2.2;
          const tz = state.pos.z + fwdZ * 2.2;
          // Only trigger when corridor ahead is open so chair never spawns inside walls
          if (!isPointClear(sx, sz, 0.55) || !isPointClear(tx, tz, 0.5)) {
            nextCD = 5.0;
            return false;
          }
          g.position.set(sx, 0.72, sz);
          g.rotation.set(0, Math.random() * Math.PI * 2, 0);
          vx = (tx - sx) * 1.95;
          vy = 2.6;
          vz = (tz - sz) * 1.95;
          rvx = (Math.random() > 0.5 ? 1 : -1) * 8.5;
          rvy = (Math.random() - 0.5) * 6.5;
          rvz = side * 7.2;
          active = true;
          bounced = false;
          settled = false;
          life = 0;
          g.visible = true;
          // Launch air whoosh immediately; crash sound plays at exact floor/wall impact
          if (typeof Sound !== 'undefined' && Sound.noiseBurst) {
            Sound.noiseBurst(0.18, 620, 1.1, 0.14, 'bandpass', 240);
          }
          state.sanity = Math.max(0, state.sanity - 6);
          if (typeof elDangerVig !== 'undefined' && elDangerVig) {
            elDangerVig.style.opacity = '0.58';
            setTimeout(() => { if (!state.killing) elDangerVig.style.opacity = '0'; }, 320);
          }
          return true;
        }

        function playImpactSfx() {
          if (typeof Sound === 'undefined') return;
          const cSfx = 'chair_throw_' + (1 + Math.floor(Math.random() * 3));
          if (!Sound.playSfx(cSfx, 0.95)) {
            Sound.playSfx('locker_hide', 0.9);
          }
        }

        function update(dt) {
          if (!state.started || state.paused || state.ended || state.hiding || SAFE_ZONES[state.zone]) {
            if (active && SAFE_ZONES[state.zone]) { active = false; settled = false; g.visible = false; }
            return;
          }
          if (!active) {
            nextCD -= dt;
            const spd = state.vel ? Math.hypot(state.vel.x, state.vel.z) : 0;
            if (nextCD <= 0 && spd > 0.7 && !state.killing) {
              nextCD = 42 + Math.random() * 26;
              trigger();
            }
            return;
          }
          life += dt;
          if (life < 2.1) {
            vy -= 15.0 * dt;
            const nx = g.position.x + vx * dt;
            const nz = g.position.z + vz * dt;
            if (!isPointClear(nx, g.position.z, 0.34)) { vx = -vx * 0.45; if (!bounced) { bounced = true; playImpactSfx(); } }
            else g.position.x = nx;
            if (!isPointClear(g.position.x, nz, 0.34)) { vz = -vz * 0.45; if (!bounced) { bounced = true; playImpactSfx(); } }
            else g.position.z = nz;
            g.position.y += vy * dt;
            g.rotation.x += rvx * dt;
            g.rotation.y += rvy * dt;
            g.rotation.z += rvz * dt;
            if (g.position.y <= 0.28) {
              g.position.y = 0.28;
              if (!bounced) {
                bounced = true;
                playImpactSfx();
                vy = Math.abs(vy) * 0.34;
                vx *= 0.52; vz *= 0.52;
                rvx *= 0.4; rvy *= 0.4; rvz *= 0.4;
              } else {
                settled = true;
                vy = 0;
                vx *= Math.pow(0.05, dt);
                vz *= Math.pow(0.05, dt);
                rvx *= Math.pow(0.03, dt);
                rvy *= Math.pow(0.03, dt);
                rvz *= Math.pow(0.03, dt);
              }
            }
          } else {
            settled = true;
            if (life > 11.0 || Math.hypot(g.position.x - state.pos.x, g.position.z - state.pos.z) > 16) {
              active = false;
              settled = false;
              g.visible = false;
            }
          }
        }
        function getCollisionBox() {
          if (!active || (!settled && !bounced)) return null;
          return { x: g.position.x, z: g.position.z, halfX: 0.34, halfZ: 0.34 };
        }
        return { update, getCollisionBox };
      })();

      // ============================================================
      // FIRST-PERSON HANDHELD RADAR VIEWMODEL (GLB + Live Map/Exit/Monster Screen!)
      // ============================================================
      const handheldRadar = (function() {
        const root = new THREE.Group();
        root.position.set(0.27, -0.58, -0.48);
        root.rotation.set(-0.22, -0.28, 0.06);
        root.visible = false;
        camera.add(root);

        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a322c, roughness: 0.65, metalness: 0.35 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x111518, roughness: 0.8, metalness: 0.5 });
        const proc = new THREE.Group();
        const caseM = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.045), bodyMat);
        const gripM = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.04), darkMat);
        gripM.position.set(0, -0.15, 0.01);
        const antM = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.14, 8), darkMat);
        antM.position.set(-0.055, 0.17, 0);
        proc.add(caseM, gripM, antM);

        // Live Radar LCD Screen mounted on root so it displays BOTH on procedural body AND on radar.glb's LCD!
        const scrCv = document.createElement('canvas'); scrCv.width = 128; scrCv.height = 128;
        const scrCtx = scrCv.getContext('2d');
        const scrTex = new THREE.CanvasTexture(scrCv);
        const scrM = new THREE.Mesh(new THREE.PlaneGeometry(0.092, 0.068), new THREE.MeshBasicMaterial({ map: scrTex }));
        scrM.position.set(0, 0.046, 0.029);
        const scrLight = new THREE.PointLight(0x22c55e, 0.35, 1.1);
        scrLight.position.set(0, 0.03, 0.12);
        root.add(proc, scrM, scrLight);

        let glbTried = false;
        function tryLoadRadarGlb() {
          if (glbTried || typeof gltfLoader === 'undefined' || typeof REPO_GLB_BASE === 'undefined') return;
          glbTried = true;
          gltfLoader.load(REPO_GLB_BASE + 'radar.glb', (gltf) => {
            try {
              const mdl = gltf.scene.clone(true);
              if (typeof stripGltfLights === 'function') stripGltfLights(mdl);
              mdl.updateMatrixWorld(true);
              const b = new THREE.Box3().setFromObject(mdl);
              const sz = b.getSize(new THREE.Vector3());
              const sc = 0.26 / Math.max(sz.x, sz.y, sz.z, 0.01);
              mdl.scale.setScalar(sc);
              mdl.updateMatrixWorld(true);
              const b2 = new THREE.Box3().setFromObject(mdl);
              const ctr = b2.getCenter(new THREE.Vector3());
              mdl.position.set(-ctr.x, -ctr.y, -ctr.z);
              proc.visible = false;
              // Position live radar LCD flush on the front face of geiger_counter.glb
              scrM.position.set(0, 0.044, b2.max.z - ctr.z + 0.002);
              root.add(mdl);
            } catch (e) {}
          }, undefined, () => {});
        }

        let lift = 0, attachedToGlbHand = false;
        const _wsTmp = new THREE.Vector3();
        function update(dt, animT) {
          const active = state.started && !state.ended && !state.hiding && (state.radarTimer > 0);
          if (active && !glbTried) tryLoadRadarGlb();
          if (!attachedToGlbHand && window.__zulmatGetGlbHand) {
            const gh = window.__zulmatGetGlbHand();
            if (gh && gh.hand) {
              attachedToGlbHand = true;
              gh.hand.updateMatrixWorld(true);
              gh.hand.getWorldScale(_wsTmp);
              const invS = 1 / Math.max(0.001, _wsTmp.y);
              root.scale.setScalar(invS);
              root.position.set(0, 0.04 * invS, 0.06 * invS);
              root.rotation.set(-0.35, Math.PI, 0);
              gh.hand.add(root);
            }
          }
          if (!state.started || state.ended || state.killing) {
            lift = 0;
            root.visible = false;
            return;
          }
          lift += ((active ? 1 : 0) - lift) * Math.min(1, dt * 8.5);
          root.visible = lift > 0.03;
          if (!root.visible) return;
          if (!attachedToGlbHand) {
            const bob = Math.sin(state.bobPhase || 0) * 0.012;
            root.position.set(0.27, -0.58 + lift * 0.33 + bob, -0.48);
          }

          // Render live map (Exit direction + Monster blip + Sweep) right onto the 3D screen!
          scrCtx.fillStyle = '#04140a';
          scrCtx.fillRect(0, 0, 128, 128);
          scrCtx.strokeStyle = 'rgba(74, 222, 128, 0.48)';
          scrCtx.lineWidth = 1.6;
          [20, 38, 56].forEach((r) => { scrCtx.beginPath(); scrCtx.arc(64, 64, r, 0, Math.PI * 2); scrCtx.stroke(); });
          const ang = (animT * 3.2) % (Math.PI * 2);
          scrCtx.fillStyle = 'rgba(74, 222, 128, 0.28)';
          scrCtx.beginPath(); scrCtx.moveTo(64, 64); scrCtx.arc(64, 64, 56, ang, ang + 0.65); scrCtx.closePath(); scrCtx.fill();

          const cosY = Math.cos(state.yaw), sinY = Math.sin(state.yaw);
          function toScr(wx, wz) {
            const dx = wx - state.pos.x, dz = wz - state.pos.z;
            const rx = dx * cosY - dz * sinY, rz = dx * sinY + dz * cosY;
            const d = Math.hypot(rx, rz);
            const cl = Math.min(d * 1.6, 52) / (d || 1);
            return [64 + rx * cl, 64 + rz * cl];
          }
          // Exit blip (green square)
          if (typeof exitInfo !== 'undefined') {
            const [ex, ey] = toScr(exitInfo.x, exitInfo.z);
            scrCtx.fillStyle = '#22c55e';
            scrCtx.fillRect(ex - 4, ey - 4, 8, 8);
          }
          // Monster blip (red dot)
          if (state.monsterPos) {
            const [mx, my] = toScr(state.monsterPos.x, state.monsterPos.z);
            scrCtx.fillStyle = '#ef4444';
            scrCtx.beginPath(); scrCtx.arc(mx, my, 4.5, 0, Math.PI * 2); scrCtx.fill();
          }
          // Player center triangle
          scrCtx.fillStyle = '#38bdf8';
          scrCtx.beginPath(); scrCtx.moveTo(64, 57); scrCtx.lineTo(59, 69); scrCtx.lineTo(69, 69); scrCtx.closePath(); scrCtx.fill();
          scrCtx.fillStyle = '#fef08a';
          scrCtx.font = 'bold 14px monospace';
          scrCtx.fillText(Math.ceil(state.radarTimer) + 's', 6, 18);
          scrTex.needsUpdate = true;
        }
        return { update };
      })();


      // ============================================================
      // FIRST-PERSON 3D ALMOND WATER DRINKING ANIMATION (almond_water.glb)
      // ============================================================
      const almondDrinkAnim = (function() {
        const root = new THREE.Group();
        root.visible = false;
        const bottleWrap = new THREE.Group();
        // Crisp fallback bottle visible immediately if GLB is still loading
        const fbBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.036, 0.04, 0.19, 14),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.15, transparent: true, opacity: 0.88 })
        );
        const fbCap = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.02, 0.035, 12),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
        );
        fbCap.position.y = 0.112;
        const fbLbl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.039, 0.041, 0.07, 14),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.7 })
        );
        const fbGroup = new THREE.Group();
        fbGroup.add(fbBody, fbCap, fbLbl);
        bottleWrap.add(fbGroup);

        const fillLight = new THREE.PointLight(0xbae6fd, 1.1, 2.2);
        fillLight.position.set(0.08, 0.14, 0.18);
        root.add(bottleWrap, fillLight);
        camera.add(root);

        let glbStarted = false;
        function ensureBottleGlb() {
          if (glbStarted || typeof gltfLoader === 'undefined' || typeof REPO_GLB_BASE === 'undefined') return;
          glbStarted = true;
          gltfLoader.load(REPO_GLB_BASE + 'almond_water.glb', (gltf) => {
            try {
              const bm = gltf.scene.clone(true);
              if (typeof stripGltfLights === 'function') stripGltfLights(bm);
              bm.updateMatrixWorld(true);
              const bx = new THREE.Box3().setFromObject(bm);
              const sz = new THREE.Vector3(); bx.getSize(sz);
              const sc = 0.24 / Math.max(0.01, sz.y);
              bm.scale.setScalar(sc);
              bm.updateMatrixWorld(true);
              const bx2 = new THREE.Box3().setFromObject(bm);
              const ctr = new THREE.Vector3(); bx2.getCenter(ctr);
              bm.position.set(-ctr.x, -ctr.y, -ctr.z);
              bm.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
              fbGroup.visible = false;
              bottleWrap.add(bm);
            } catch (e) {}
          }, undefined, () => {});
        }

        let active = false, t = 0;
        const DUR = 2.65;
        function play() {
          ensureBottleGlb();
          active = true;
          t = 0;
          state._drinkingAlmond = true;
          root.visible = true;
        }
        function update(dt) {
          if (!active) return;
          t += dt;
          if (t >= DUR || !state.started || state.ended || state.killing) {
            active = false;
            state._drinkingAlmond = false;
            root.visible = false;
            return;
          }
          if (t < 0.95) {
            // Phase 1: Raise & uncap bottle (synced to opening sound)
            const p = t / 0.95;
            const e = 1 - Math.pow(1 - p, 3);
            const twist = Math.sin(p * Math.PI * 4.0) * 0.08 * (p > 0.35 ? 1 : 0);
            root.position.set(0.26 - e * 0.16, -0.46 + e * 0.32, -0.44 + e * 0.11);
            bottleWrap.rotation.set(e * 0.28, -0.35 + e * 0.25 + twist, e * 0.26);
          } else if (t < 2.25) {
            // Phase 2: Tilt bottle & gulp (synced to gulping sound)
            const p = (t - 0.95) / 1.30;
            const tilt = Math.sin(Math.min(1, p * 1.35) * Math.PI * 0.5);
            const gulp = Math.sin(p * Math.PI * 4.0) * 0.026;
            root.position.set(0.10 - tilt * 0.04, -0.14 + tilt * 0.05 + gulp, -0.33 + tilt * 0.05);
            bottleWrap.rotation.set(0.28 + tilt * 0.86 + gulp * 2.2, -0.10, 0.26 + tilt * 0.46);
          } else {
            // Phase 3: Lower empty bottle smoothly back down
            const p = (t - 2.25) / (DUR - 2.25);
            const e = p * p;
            root.position.set(0.06 + e * 0.22, -0.09 - e * 0.44, -0.28 - e * 0.16);
            bottleWrap.rotation.set(1.14 * (1 - e), -0.10, 0.72 * (1 - e));
          }
        }
        return { play, update };
      })();


      // ============================================================
      // FIRST-PERSON 3D FLASHLIGHT & HAND (Left-hand tactical beam)
      // ============================================================
      const fpFlashlight = (function() {
        const root = new THREE.Group();
        root.visible = false;
        const sleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.038, 0.044, 0.24, 10),
          new THREE.MeshLambertMaterial({ color: 0x1e293b })
        );
        sleeve.rotation.x = Math.PI / 2;
        sleeve.position.set(0, -0.015, 0.14);
        const glove = new THREE.Mesh(
          new THREE.SphereGeometry(0.036, 10, 10),
          new THREE.MeshLambertMaterial({ color: 0x0f172a })
        );
        glove.position.set(0, 0, 0.03);
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.024, 0.17, 12),
          new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.3 })
        );
        body.rotation.x = Math.PI / 2;
        body.position.set(0, 0.008, -0.02);
        const head = new THREE.Mesh(
          new THREE.CylinderGeometry(0.034, 0.024, 0.055, 14),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.22 })
        );
        head.rotation.x = Math.PI / 2;
        head.position.set(0, 0.008, -0.12);
        const lensMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.029, 14), lensMat);
        lens.rotation.y = Math.PI;
        lens.position.set(0, 0.008, -0.149);
        const procFlash = new THREE.Group();
        procFlash.add(body, head, lens);
        root.add(sleeve, glove, procFlash);
        camera.add(root);

        let glbTried = false, attachedLeftHand = false;
        const _flWs = new THREE.Vector3();
        function ensureFlashGlb() {
          if (glbTried || typeof gltfLoader === 'undefined' || typeof REPO_GLB_BASE === 'undefined') return;
          glbTried = true;
          gltfLoader.load(REPO_GLB_BASE + 'flashlight.glb', (gltf) => {
            try {
              const fm = gltf.scene.clone(true);
              if (typeof stripGltfLights === 'function') stripGltfLights(fm);
              fm.updateMatrixWorld(true);
              const bx = new THREE.Box3().setFromObject(fm);
              const sz = new THREE.Vector3(); bx.getSize(sz);
              const longest = Math.max(sz.x, sz.y, sz.z, 0.01);
              if (sz.y >= sz.x && sz.y >= sz.z) fm.rotation.x = -Math.PI / 2;
              else if (sz.x > sz.z && sz.x >= sz.y) fm.rotation.y = Math.PI / 2;
              fm.scale.setScalar(0.24 / longest);
              fm.updateMatrixWorld(true);
              const bx2 = new THREE.Box3().setFromObject(fm);
              const ctr = new THREE.Vector3(); bx2.getCenter(ctr);
              fm.position.set(-ctr.x, -ctr.y, -ctr.z - 0.05);
              fm.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
              procFlash.visible = false;
              root.add(fm);
            } catch (e) {}
          }, undefined, () => {});
        }

        function update(dt) {
          if (!state.started || state.ended || state.hiding || state.killing || state._drinkingAlmond || !state.hasFlashlight || state.zone === 'metro_lobby') {
            root.visible = false;
            return;
          }
          ensureFlashGlb();
          if (!attachedLeftHand && window.__zulmatGetGlbLeftHand) {
            const lh = window.__zulmatGetGlbLeftHand();
            if (lh && lh.hand) {
              attachedLeftHand = true;
              lh.hand.updateMatrixWorld(true);
              lh.hand.getWorldScale(_flWs);
              const invS = 1 / Math.max(0.001, _flWs.y);
              root.scale.setScalar(invS);
              root.position.set(0, 0.03 * invS, 0.04 * invS);
              root.rotation.set(0.15, 0, 0);
              sleeve.visible = false; glove.visible = false;
              lh.hand.add(root);
            }
          }
          root.visible = true;
          if (!attachedLeftHand) {
            const swayX = Math.cos(state.bobPhase * 0.5) * 0.009;
            const swayY = Math.sin(state.bobPhase) * 0.011;
            root.position.set(-0.23 + swayX, -0.19 + swayY, -0.34);
            root.rotation.set(0.04 + swayY * 0.6, 0.08 - swayX * 0.8, 0.08);
          }
          lensMat.color.setHex((state.flashOn && state.battery > 0) ? 0xfef9c3 : 0x1e293b);
        }
        return { update };
      })();
