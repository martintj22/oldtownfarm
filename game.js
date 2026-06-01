import { CONFIG } from './config.js';
import { AudioSynth } from './audio.js';
import { STATE } from './state.js';
import { ProceduralAssets } from './assets.js';
import { UI } from './ui.js';
import { EnvironmentSystem } from './environment.js';

class GameEngine {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.clock = new THREE.Clock();
        this.selectedAction = 'interact';
        this.selectedContextAsset = null;
        
        this.animatedMeshes = [];
        this.farmGrid = {}; 
        
        // 🧍 Spiller-variabler
        this.player = null;
        this.playerTarget = null; 
        this.playerSpeed = 14;    
        
        // 🪓 Generelt RPG Actionsystem (Udvidet)
        this.currentAction = null;         // Holder nuværende mål: { type, key, gx, gz, duration }
        this.isPerformingAction = false;   // Er vi i gang med at udføre en handling lige nu?
        this.actionProgress = 0;           // Fremskridt i millisekunder

        this.cameraTarget = new THREE.Vector3(0, 0, 0);
        // 🎥 Kamerasynsvinklen
        this.cameraOffset = new THREE.Vector3(0, 27.5, 30); 
        
        this.keys = {
            ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
            KeyW: false, KeyS: false, KeyA: false, KeyD: false
        };
        
        this.initScene();
        this.initLights();
        this.generateTerrain(); 
        this.initPlayer(); 
        
        this.environment = new EnvironmentSystem(this);

        this.initInteraction();
        this.initKeyboardControls();
        
        window.addEventListener('resize', () => this.onWindowResize());
    }

    initScene() {
        this.scene = new THREE.Scene();
        
        const fogColor = 0xcfe0d4;
        this.scene.background = new THREE.Color(fogColor);
        this.scene.fog = new THREE.FogExp2(fogColor, 0.018);

        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1500);
        this.camera.position.copy(this.cameraOffset);
        this.camera.lookAt(this.cameraTarget);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.renderer.setClearColor(fogColor);
        
        if (THREE.ColorManagement) THREE.ColorManagement.enabled = true;
        if (this.renderer.outputColorSpace !== undefined) {
            this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
        
        this.container.appendChild(this.renderer.domElement);
    }

    initLights() {
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(this.ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xfffaed, 0.9);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        
        let d = 45;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.sunLight.shadow.bias = -0.0005;
        
        this.scene.add(this.sunLight);
        this.scene.add(this.sunLight.target);
    }

    initPlayer() {
        const playerGroup = new THREE.Group();

        // Krop (Blå trøje)
        const torsoGeo = new THREE.BoxGeometry(1.2, 1.4, 0.6);
        const torsoMat = new THREE.MeshStandardMaterial({ color: 0x0055ff, roughness: 0.8 });
        const torso = new THREE.Mesh(torsoGeo, torsoMat);
        torso.position.y = 1.5;
        torso.castShadow = true;
        playerGroup.add(torso);

        // Ben (Grønne bukser)
        const legsGeo = new THREE.BoxGeometry(1.0, 0.8, 0.5);
        const legsMat = new THREE.MeshStandardMaterial({ color: 0x227722, roughness: 0.8 });
        const legs = new THREE.Mesh(legsGeo, legsMat);
        legs.position.y = 0.4;
        legs.castShadow = true;
        playerGroup.add(legs);

        // Hoved (Hudfarvet)
        const headGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
        const headMat = new THREE.MeshStandardMaterial({ color: 0xffcc99, roughness: 0.9 });
        const head = new THREE.Mesh(headGeo, headMat);
        head.position.y = 2.55;
        head.castShadow = true;
        playerGroup.add(head);

        // Retningsindikator (Hår/hat)
        const hairGeo = new THREE.BoxGeometry(0.72, 0.2, 0.5);
        const hairMat = new THREE.MeshStandardMaterial({ color: 0xaa2222 });
        const hair = new THREE.Mesh(hairGeo, hairMat);
        hair.position.set(0, 2.9, -0.1);
        playerGroup.add(hair);

        playerGroup.position.set(0, 0, 0); 
        this.scene.add(playerGroup);
        this.player = playerGroup;
        
        this.playerTarget = this.player.position.clone();
    }

    generateTerrain() {
        const size = CONFIG.gridSize * CONFIG.cellSize;
        const geo = new THREE.PlaneGeometry(size, size, 1, 1);
        geo.rotateX(-Math.PI / 2);
        
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#6da65b'; ctx.fillRect(0, 0, 256, 256);
        
        for (let i = 0; i < 2000; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? '#629a51' : '#76b064';
            ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
        }
        
        const grassTex = new THREE.CanvasTexture(canvas);
        grassTex.wrapS = THREE.RepeatWrapping; grassTex.wrapT = THREE.RepeatWrapping;
        grassTex.repeat.set(CONFIG.gridSize, CONFIG.gridSize); 

        const mat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9, metalness: 0.05 });
        const terrain = new THREE.Mesh(geo, mat);
        terrain.receiveShadow = true;
        this.scene.add(terrain);

        this.generateSceneryBorder();
    }

    getGridKey(gx, gz) {
        return `${gx},${gz}`;
    }

    hasNearbySceneryTree(gx, gz, minDistance, ignoredKey = null) {
        return Object.keys(STATE.data.gridObjects).some(key => {
            if (key === ignoredKey) return false;

            const obj = STATE.data.gridObjects[key];
            if (!obj || obj.type !== 'scenery_tree') return false;

            const coords = key.split(',').map(Number);
            const dx = coords[0] - gx;
            const dz = coords[1] - gz;
            return Math.sqrt(dx * dx + dz * dz) < minDistance;
        });
    }

    findScenerySpot(borderRange, maxCoord, minTreeDistance) {
        for (let attempt = 0; attempt < 80; attempt++) {
            let rx = (Math.random() - 0.5) * borderRange * 2;
            let rz = (Math.random() - 0.5) * borderRange * 2;
            let gx = Math.floor((rx + CONFIG.cellSize / 2) / CONFIG.cellSize) * CONFIG.cellSize;
            let gz = Math.floor((rz + CONFIG.cellSize / 2) / CONFIG.cellSize) * CONFIG.cellSize;
            gx = Math.max(-maxCoord, Math.min(maxCoord, gx));
            gz = Math.max(-maxCoord, Math.min(maxCoord, gz));

            const key = this.getGridKey(gx, gz);
            if (Math.abs(gx) < 16 && Math.abs(gz) < 16) continue;
            if (STATE.data.gridObjects[key]) continue;
            if (this.hasNearbySceneryTree(gx, gz, minTreeDistance)) continue;

            return { gx, gz, key };
        }

        return null;
    }

    removeOverlappingSavedTrees() {
        const minTreeDistance = CONFIG.cellSize * 5;
        const keptTreeKeys = [];
        let removedAny = false;

        Object.keys(STATE.data.gridObjects).forEach(key => {
            const obj = STATE.data.gridObjects[key];
            if (!obj || obj.type !== 'scenery_tree') return;

            const coords = key.split(',').map(Number);
            const overlapsKeptTree = keptTreeKeys.some(existingKey => {
                const existingCoords = existingKey.split(',').map(Number);
                const dx = existingCoords[0] - coords[0];
                const dz = existingCoords[1] - coords[1];
                return Math.sqrt(dx * dx + dz * dz) < minTreeDistance;
            });

            if (overlapsKeptTree) {
                delete STATE.data.gridObjects[key];
                removedAny = true;
            } else {
                keptTreeKeys.push(key);
            }
        });

        if (removedAny) STATE.save();
    }

    getCollisionRadiusForObject(obj) {
        if (!obj) return 0;
        if (obj.type === 'scenery_tree') return 1.35;
        if (obj.type !== 'building') return 0;

        const buildingRadii = {
            small_house: 3.4,
            coop: 1.25,
            silo: 1.4,
            fence: 0.8,
            lamp: 0.65
        };

        return buildingRadii[obj.buildingType] || 1.4;
    }

    getActionStopDistance(action) {
        if (!action) return 0.1;

        const target = STATE.data.gridObjects[action.key];
        const collisionRadius = this.getCollisionRadiusForObject(target);
        if (collisionRadius > 0) return collisionRadius + 0.75;

        return CONFIG.cellSize ? CONFIG.cellSize * 0.95 : 1.9;
    }

    wouldCollideWithBlockingObject(position, ignoredKey = null) {
        const playerRadius = 0.45;

        return Object.keys(STATE.data.gridObjects).some(key => {
            if (key === ignoredKey) return false;

            const obj = STATE.data.gridObjects[key];
            const obstacleRadius = this.getCollisionRadiusForObject(obj);
            if (obstacleRadius <= 0) return false;

            const coords = key.split(',').map(Number);
            const dx = position.x - coords[0];
            const dz = position.z - coords[1];
            return Math.sqrt(dx * dx + dz * dz) < obstacleRadius + playerRadius;
        });
    }

    generateSceneryBorder() {
        if (STATE.data.sceneryGenerated) return;

        const borderRange = (CONFIG.gridSize * CONFIG.cellSize) / 2;
        const maxCoord = borderRange - CONFIG.cellSize / 2;

        const totalCells = CONFIG.gridSize * CONFIG.gridSize;
        const treeDensity = 0.025;  
        const sheepDensity = 0.01; 
        const minTreeDistance = CONFIG.cellSize * 5;

        const treeCount = Math.floor(totalCells * treeDensity);
        const sheepCount = Math.floor(totalCells * sheepDensity);

        for (let i = 0; i < treeCount; i++) {
            const spot = this.findScenerySpot(borderRange, maxCoord, minTreeDistance);
            if (!spot) break;

            STATE.data.gridObjects[spot.key] = { type: 'scenery_tree' };
        }

        for (let i = 0; i < sheepCount; i++) {
            const spot = this.findScenerySpot(borderRange, maxCoord, minTreeDistance);
            if (!spot) break;

            STATE.data.gridObjects[spot.key] = { type: 'scenery_sheep' };
        }

        STATE.data.sceneryGenerated = true;
        STATE.save();
    }

    initInteraction() {
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        this.planeIntersection = new THREE.Vector3();
        this.dummyPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

        const pointerGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-1, 0.05, -1), new THREE.Vector3(1, 0.05, -1),
            new THREE.Vector3(1, 0.05, 1), new THREE.Vector3(-1, 0.05, 1),
            new THREE.Vector3(-1, 0.05, -1)
        ]);
        const pointerMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 3 });
        this.gridCursor = new THREE.LineLoop(pointerGeo, pointerMat);
        this.scene.add(this.gridCursor);

        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    }

    initKeyboardControls() {
        window.addEventListener('keydown', (e) => { if (e.code in this.keys) this.keys[e.code] = true; });
        window.addEventListener('keyup', (e) => { if (e.code in this.keys) this.keys[e.code] = false; });
    }

    onPointerMove(event) {
        this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.pointer, this.camera);
        this.raycaster.ray.intersectPlane(this.dummyPlane, this.planeIntersection);

        let gx = Math.floor((this.planeIntersection.x + CONFIG.cellSize/2) / CONFIG.cellSize) * CONFIG.cellSize;
        let gz = Math.floor((this.planeIntersection.z + CONFIG.cellSize/2) / CONFIG.cellSize) * CONFIG.cellSize;

        const maxCoord = (CONFIG.gridSize * CONFIG.cellSize) / 2 - CONFIG.cellSize/2;
        gx = Math.max(-maxCoord, Math.min(maxCoord, gx));
        gz = Math.max(-maxCoord, Math.min(maxCoord, gz));

        this.gridCursor.position.set(gx, 0, gz);
    }

    // Nulstiller al woodcutting/action data og nulstiller spillerens rotation og krop
    resetChopping() {
        this.currentAction = null;
        this.isPerformingAction = false;
        this.actionProgress = 0;
        
        if (this.player) {
            this.player.rotation.x = 0;
            this.player.position.y = 0;
            this.player.scale.set(1, 1, 1);
        }
        
        const container = document.getElementById('chopping-progress-container');
        if (container) container.style.display = 'none';
    }

    onPointerDown(event) {
        if (event.target.tagName !== 'CANVAS') return;
        AudioSynth.play('click');

        const gx = this.gridCursor.position.x;
        const gz = this.gridCursor.position.z;
        const key = `${gx},${gz}`;

        // Afbryd igangværende handling ved nyt klik
        this.resetChopping();

        const target = STATE.data.gridObjects[key];

        // 🗺️ Forkontrol / Pre-validering inden spilleren går i gang med at løbe derhen
        if (target && target.type === 'soil' && target.state === 'mature') {
            this.playerTarget.set(gx, 0, gz);
            this.currentAction = { type: 'harvest', key, gx, gz, duration: 800 };
            return;
        }

        if (this.selectedAction === 'interact') {
            if (target && target.type === 'scenery_tree') {
                this.playerTarget.set(gx, 0, gz);
                this.currentAction = { type: 'chop', key, gx, gz, duration: 3000 };
            } 
            else {
                this.playerTarget.set(gx, 0, gz);
            }
        } 
        else if (this.selectedAction === 'till') {
            if (target) { UI.notify("🚫 Positionen er optaget."); return; }
            this.playerTarget.set(gx, 0, gz);
            this.currentAction = { type: 'till', key, gx, gz, duration: 1200 };
        } 
        else if (this.selectedAction === 'plant') {
            if (!target || target.type !== 'soil') { UI.notify("🚜 Plov jorden her først!"); return; }
            if (target.state !== 'empty') { UI.notify("🚫 Der vokser allerede noget her."); return; }
            
            const seedType = this.selectedContextAsset;
            if (!seedType || !CONFIG.cropTypes[seedType]) return;
            if (STATE.data.coins < CONFIG.cropTypes[seedType].seedCost) { UI.notify("🪙 Du har ikke nok guld."); return; }
            
            this.playerTarget.set(gx, 0, gz);
            this.currentAction = { type: 'plant', key, gx, gz, duration: 900 };
        } 
        else if (this.selectedAction === 'build') {
            if (target) { UI.notify("🚫 Pladsen er blokeret."); return; }
            const bType = this.selectedContextAsset;
            if (!bType || !CONFIG.buildingTypes[bType]) return;
            if (STATE.data.coins < CONFIG.buildingTypes[bType].cost || STATE.data.wood < (CONFIG.buildingTypes[bType].woodCost || 0)) {
                UI.notify("🪙 Mangler guld eller 🪵 træ for at bygge!");
                return;
            }
            
            this.playerTarget.set(gx, 0, gz);
            this.currentAction = { type: 'build', key, gx, gz, duration: 1500 };
        } 
        else if (this.selectedAction === 'demolish') {
            if (!target) { UI.notify("🪓 Der er intet at fjerne her."); return; }
            this.playerTarget.set(gx, 0, gz);
            this.currentAction = { type: 'demolish', key, gx, gz, duration: 1000 };
        }
    }

    // De faktiske eksekveringer (Køres nu EFTER animationens castbar er fuldført)
    executeTillAction(key, gx, gz) {
        AudioSynth.play('till');
        STATE.data.gridObjects[key] = { type: 'soil', state: 'empty' };
        
        const soilMesh = ProceduralAssets.createSoilMesh();
        soilMesh.position.set(gx, 0, gz);
        this.scene.add(soilMesh);
        this.farmGrid[key] = { mainMesh: soilMesh, cropMesh: null };
        STATE.save();
    }

    executePlantAction(key) {
        const seedType = this.selectedContextAsset;
        const target = STATE.data.gridObjects[key];
        const cost = CONFIG.cropTypes[seedType].seedCost;

        STATE.addCoins(-cost);
        target.state = 'growing';
        target.cropKey = seedType;
        target.plantTime = Date.now();
        target.stage = 0;

        const sMesh = ProceduralAssets.createCropMesh(seedType, 0);
        sMesh.position.copy(this.farmGrid[key].mainMesh.position);
        this.scene.add(sMesh);
        this.farmGrid[key].cropMesh = sMesh;

        UI.notify(`🌱 Plantede ${CONFIG.cropTypes[seedType].name}`);
        STATE.save();
    }

    executeInteractAction(key) {
        const target = STATE.data.gridObjects[key];
        if (!target) return;

        if (target.type === 'soil' && target.state === 'mature') {
            AudioSynth.play('harvest');
            const info = CONFIG.cropTypes[target.cropKey];
            
            STATE.addCoins(info.sellVal);
            STATE.addXp(info.xp);
            UI.notify(`🍎 Høstede ${info.name}: +🪙${info.sellVal}`);
            STATE.triggerQuestProgress('harvest', target.cropKey, 1);

            if (target.cropKey === 'apple_tree') {
                target.state = 'growing';
                target.plantTime = Date.now();
                target.stage = 0;
                if (this.farmGrid[key].cropMesh) this.scene.remove(this.farmGrid[key].cropMesh);
                const coords = key.split(',').map(Number);
                const newTree = ProceduralAssets.createCropMesh(target.cropKey, 0);
                newTree.position.set(coords[0], 0, coords[1]);
                this.scene.add(newTree);
                this.farmGrid[key].cropMesh = newTree;
            } else {
                if (this.farmGrid[key].cropMesh) {
                    this.scene.remove(this.farmGrid[key].cropMesh);
                    this.farmGrid[key].cropMesh = null;
                }
                target.state = 'empty'; target.cropKey = null; target.stage = 0;
            }
            STATE.save();
        }
    }

    executeBuildAction(key, gx, gz) {
        const bType = this.selectedContextAsset;
        const cost = CONFIG.buildingTypes[bType].cost;
        const woodCost = CONFIG.buildingTypes[bType].woodCost || 0;

        STATE.addCoins(-cost);
        STATE.addWood(-woodCost);
        STATE.data.gridObjects[key] = { type: 'building', buildingType: bType };

        const bMesh = ProceduralAssets.createBuildingMesh(bType);
        bMesh.position.set(gx, 0, gz);
        this.scene.add(bMesh);
        this.farmGrid[key] = { mainMesh: bMesh };

        STATE.triggerQuestProgress('build', bType, 1);
        UI.notify(`🔨 Byggede ${CONFIG.buildingTypes[bType].name}!`);
        STATE.save();
    }

    executeDemolishAction(key) {
        const target = STATE.data.gridObjects[key];
        AudioSynth.play('till');

        if (target.type === 'scenery_tree') {
            STATE.addWood(5);
            UI.notify("🪓 Fældede træ: +🪵5 Wood");
            if (this.farmGrid[key] && this.farmGrid[key].mainMesh) {
                this.animatedMeshes = this.animatedMeshes.filter(item => item.mesh !== this.farmGrid[key].mainMesh);
            }
        }

        if (target.type === 'scenery_sheep') {
            STATE.addWool(5);
            UI.notify("🐑 Klippede får: +🐑5 Wool");
            if (this.farmGrid[key] && this.farmGrid[key].mainMesh) {
                this.animatedMeshes = this.animatedMeshes.filter(item => item.mesh !== this.farmGrid[key].mainMesh);
            }
        }

        if (this.farmGrid[key]) {
            if (this.farmGrid[key].mainMesh) this.scene.remove(this.farmGrid[key].mainMesh);
            if (this.farmGrid[key].cropMesh) this.scene.remove(this.farmGrid[key].cropMesh);
            delete this.farmGrid[key];
        }

        delete STATE.data.gridObjects[key];
        STATE.save();
    }

    instantiateSavedWorld() {
        this.removeOverlappingSavedTrees();

        Object.keys(STATE.data.gridObjects).forEach(key => {
            const data = STATE.data.gridObjects[key];
            const coords = key.split(',').map(Number);
            
            if (data.type === 'soil') {
                const soilMesh = ProceduralAssets.createSoilMesh();
                soilMesh.position.set(coords[0], 0, coords[1]);
                this.scene.add(soilMesh);
                this.farmGrid[key] = { mainMesh: soilMesh, cropMesh: null };

                if (data.state === 'growing' || data.state === 'mature') {
                    const cMesh = ProceduralAssets.createCropMesh(data.cropKey, data.stage || 0);
                    cMesh.position.set(coords[0], 0, coords[1]);
                    this.scene.add(cMesh);
                    this.farmGrid[key].cropMesh = cMesh;
                }
            } else if (data.type === 'building') {
                const bMesh = ProceduralAssets.createBuildingMesh(data.buildingType);
                bMesh.position.set(coords[0], 0, coords[1]);
                this.scene.add(bMesh);
                this.farmGrid[key] = { mainMesh: bMesh };
            } else if (data.type === 'scenery_tree') {
                const treeGroup = ProceduralAssets.createTreeMesh();
                treeGroup.position.set(coords[0], 0, coords[1]);
                this.scene.add(treeGroup);
                this.farmGrid[key] = { mainMesh: treeGroup };
                this.animatedMeshes.push({ mesh: treeGroup, type: 'tree', offset: Math.random() * 100 });
            } else if (data.type === 'scenery_sheep') {
                const sheepGroup = ProceduralAssets.createSheepMesh();
                sheepGroup.position.set(coords[0], 0, coords[1]);
                this.scene.add(sheepGroup);
                this.farmGrid[key] = { mainMesh: sheepGroup };
                this.animatedMeshes.push({ mesh: sheepGroup, type: 'sheep', offset: Math.random() * 100 });
            }
        });
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    updateFarmingGrowthEngine() {
        const now = Date.now();
        Object.keys(STATE.data.gridObjects).forEach(key => {
            const obj = STATE.data.gridObjects[key];
            if (obj.type === 'soil' && obj.state === 'growing') {
                const info = CONFIG.cropTypes[obj.cropKey];
                
                // ⚡ TEST-INDSTILLING: Gør alting meget hurtigere!
                // 1 = Normal tid, 10 = ti gange hurtigere, 30 = 30 sekunder pr. sekund osv.
                const GROWTH_SPEED_MULTIPLIER = 20; 
                
                // Vi ganger tiden op med vores multiplier
                const elapsed = ((now - obj.plantTime) / 1000) * GROWTH_SPEED_MULTIPLIER;
                
                let targetStage = 0;
                if (elapsed >= info.growthSec) targetStage = 2; 
                else if (elapsed >= info.growthSec / 2) targetStage = 1; 
                const targetState = targetStage === 2 ? 'mature' : 'growing';

                if (targetStage !== obj.stage || obj.state !== targetState) {
                    obj.stage = targetStage;
                    obj.state = targetState;
                    if (this.farmGrid[key].cropMesh) this.scene.remove(this.farmGrid[key].cropMesh);
                    const coords = key.split(',').map(Number);
                    const newCrop = ProceduralAssets.createCropMesh(obj.cropKey, targetStage);
                    newCrop.position.set(coords[0], 0, coords[1]);
                    this.scene.add(newCrop);
                    this.farmGrid[key].cropMesh = newCrop;
                    STATE.save();
                }
            }
        });
    }

    run() {
        this.instantiateSavedWorld();
        
        const animate = () => {
            requestAnimationFrame(animate);
            const delta = this.clock.getDelta();
            const time = this.clock.getElapsedTime();

            if (this.player && this.playerTarget) {
                const stopDistance = this.getActionStopDistance(this.currentAction);

                const distance = this.player.position.distanceTo(this.playerTarget);

                if (distance > stopDistance) {
                    const direction = new THREE.Vector3().subVectors(this.playerTarget, this.player.position).normalize();
                    const moveDistance = Math.min(this.playerSpeed * delta, distance - stopDistance);
                    const nextPosition = this.player.position.clone().addScaledVector(direction, moveDistance);
                    const ignoredCollisionKey = this.currentAction ? this.currentAction.key : null;
                    const canMoveForward = !this.wouldCollideWithBlockingObject(nextPosition, ignoredCollisionKey);

                    if (canMoveForward) {
                        this.player.position.copy(nextPosition);
                    } else {
                        this.playerTarget.copy(this.player.position);
                    }
                    
                    const angle = Math.atan2(direction.x, direction.z);
                    this.player.rotation.y = angle;

                    this.player.position.y = Math.abs(Math.sin(time * 12)) * 0.25;
                } else {
                    this.player.position.y = 0;
                    
                    // Vi er ankommet ved målet! Stop med at gå, kig mod objektet og start handlingen
                    if (this.currentAction && !this.isPerformingAction) {
                        this.playerTarget.copy(this.player.position); 
                        this.isPerformingAction = true;
                        
                        // Drej spilleren så han kigger DIREKTE på målfeltets center under animationen
                        const dirToTarget = new THREE.Vector3(this.currentAction.gx, 0, this.currentAction.gz).sub(this.player.position);
                        this.player.rotation.y = Math.atan2(dirToTarget.x, dirToTarget.z);
                    }
                }
            }

            // --- Fælles RPG Actions & Animationer (Nyt & Udvidet) ---
            if (this.isPerformingAction && this.currentAction) {
                const action = this.currentAction;
                const container = document.getElementById('chopping-progress-container');
                if (container) container.style.display = 'block';

                this.actionProgress += delta * 1000;
                const duration = action.duration || 1000;
                const percent = Math.min((this.actionProgress / duration) * 100, 100);
                
                const progressBar = document.getElementById('chopping-progress-fill');
                if (progressBar) progressBar.style.width = percent + '%';

                // 🎭 UNIKKE PROCEDURALE ANIMATIONER BASERET PÅ AKTION
                if (this.player) {
                    if (action.type === 'chop' || action.type === 'demolish') {
                        // Hugge/svinge-økse animation (Tilter hurtigt frem/tilbage)
                        this.player.rotation.x = Math.sin(time * 14) * 0.15;
                    } 
                    else if (action.type === 'till') {
                        // Hakke-i-jorden animation (Hopper let op og svinger krop tungt ned)
                        this.player.position.y = Math.abs(Math.sin(time * 11)) * 0.35;
                        this.player.rotation.x = Math.sin(time * 11) * 0.22;
                    } 
                    else if (action.type === 'plant') {
                        // Bøje-sig-ned for at så frø (Bukker forover og ryster hænderne)
                        this.player.rotation.x = 0.45;
                        this.player.position.y = -0.2 + Math.sin(time * 10) * 0.04;
                    } 
                    else if (action.type === 'harvest') {
                        // Jubel/Høst animation (Spilleren laver glade lodrette hop og strækker sig)
                        this.player.position.y = Math.abs(Math.sin(time * 15)) * 0.6;
                        this.player.scale.set(1.0, 1.0 + Math.sin(time * 15) * 0.12, 1.0);
                    }
                    else if (action.type === 'build') {
                        // Bygge/Hamre (Lille hurtig ryste-animation)
                        this.player.position.x += Math.sin(time * 35) * 0.015;
                        this.player.rotation.y += Math.cos(time * 35) * 0.015;
                    }
                }

                // Færdig! Castbar er fuldført
                if (this.actionProgress >= duration) {
                    const key = action.key;
                    const gx = action.gx;
                    const gz = action.gz;

                    // Kør den rigtige logik
                    if (action.type === 'chop') {
                        STATE.addWood(5);
                        UI.notify("🪓 Fældede træ: +🪵5 Wood");
                        if (this.farmGrid[key]) {
                            if (this.farmGrid[key].mainMesh) this.scene.remove(this.farmGrid[key].mainMesh);
                            this.animatedMeshes = this.animatedMeshes.filter(item => item.mesh !== this.farmGrid[key].mainMesh);
                            delete this.farmGrid[key];
                        }
                        delete STATE.data.gridObjects[key];
                        STATE.save();
                    } 
                    else if (action.type === 'till') this.executeTillAction(key, gx, gz);
                    else if (action.type === 'plant') this.executePlantAction(key);
                    else if (action.type === 'harvest') this.executeInteractAction(key);
                    else if (action.type === 'build') this.executeBuildAction(key, gx, gz);
                    else if (action.type === 'demolish') this.executeDemolishAction(key);

                    // Ryd op og nulstil transformationer på spilleren bagefter
                    this.resetChopping();
                }
            }

            if (this.player) {
                this.cameraTarget.lerp(this.player.position, 0.08); 
            }

            this.camera.position.copy(this.cameraTarget).add(this.cameraOffset);
            this.camera.lookAt(this.cameraTarget);

            this.animatedMeshes.forEach(item => {
                if (item.type === 'tree') item.mesh.rotation.z = Math.sin(time * 1.5 + item.offset) * 0.03;
                if (item.type === 'sheep') item.mesh.position.y = Math.abs(Math.sin(time * 2.5 + item.offset)) * 0.08;
            });

            if (this.environment) {
                this.environment.update(delta, this.cameraTarget);
                
                this.sunLight.position.x += this.cameraTarget.x;
                this.sunLight.position.z += this.cameraTarget.z;
                this.sunLight.target.position.copy(this.cameraTarget);
            }

            this.updateFarmingGrowthEngine();
            this.renderer.render(this.scene, this.camera);
        };
        animate();
    }
}

export let ENGINE;
window.addEventListener('DOMContentLoaded', () => {
    if (!window.THREE) {
        const container = document.getElementById('canvas-container');
        if (container) {
            container.innerHTML = '<div class="startup-error">Three.js did not load. Check your internet connection or use a local Three.js file.</div>';
        }
        return;
    }

    ENGINE = new GameEngine();
    UI.setEngine(ENGINE);
    UI.init();
    ENGINE.run();
});
