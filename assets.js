import { CONFIG } from './config.js';

export const ProceduralAssets = {
    createSoilMesh() {
        const group = new THREE.Group();
        const baseMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 1.9), baseMat);
        base.receiveShadow = true;
        group.add(base);
        return group;
    },

    createCropMesh(type, stage) {
        const group = new THREE.Group();
        const info = CONFIG.cropTypes[type];
        const cropColor = info ? info.color : 0xffffff;

        let stalkHeight = 0.25;
        if (stage === 1) stalkHeight = 0.6;
        if (stage === 2) stalkHeight = 1.1;

        const stalkMat = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.7 });

        if (type === 'wheat') {
            const numStalks = stage === 0 ? 6 : 14;
            let currentStalkMat = stalkMat;
            let headColor = 0xded87a;

            if (stage === 2) {
                currentStalkMat = new THREE.MeshStandardMaterial({ color: 0xdfb15b, roughness: 0.8 }); 
                headColor = 0xd28c28; 
            } else if (stage === 1) {
                currentStalkMat = new THREE.MeshStandardMaterial({ color: 0x8cb33f, roughness: 0.8 }); 
                headColor = 0xded87a;
            }

            const headMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.6 });

            for (let i = 0; i < numStalks; i++) {
                const singlePlant = new THREE.Group();
                const row = i % 4;
                const col = Math.floor(i / 4);
                const posX = (row - 1.5) * 0.42 + (Math.random() - 0.5) * 0.12;
                const posZ = (col - 1.5) * 0.42 + (Math.random() - 0.5) * 0.12;
                singlePlant.position.set(posX, 0, posZ);

                const vHeight = stalkHeight * (0.85 + Math.random() * 0.3);
                const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, vHeight, 4), currentStalkMat);
                stalk.position.y = vHeight / 2;
                stalk.castShadow = true;
                stalk.rotation.x = (Math.random() - 0.5) * 0.18;
                stalk.rotation.z = (Math.random() - 0.5) * 0.18;
                singlePlant.add(stalk);

                if (stage > 0) {
                    const headLength = vHeight * 0.35;
                    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, headLength, 5), headMat);
                    head.position.y = vHeight / 2 + headLength / 2;
                    stalk.add(head); 
                }
                group.add(singlePlant);
            }
            return group;
        }

        const positions = [{ x: -0.42, z: -0.42 }, { x: 0.42, z: -0.42 }, { x: -0.42, z: 0.42 }, { x: 0.42, z: 0.42 }];
        positions.forEach(pos => {
            const posX = pos.x + (Math.random() - 0.5) * 0.12;
            const posZ = pos.z + (Math.random() - 0.5) * 0.12;
            const singlePlant = new THREE.Group();
            singlePlant.position.set(posX, 0, posZ);

            if (type === 'corn') {
                const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, stalkHeight, 5), stalkMat);
                stalk.position.y = stalkHeight / 2;
                stalk.castShadow = true;
                singlePlant.add(stalk);

                if (stage > 0) {
                    const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, stalkHeight / 2, 4), new THREE.MeshStandardMaterial({ color: 0xffeb3b }));
                    cob.position.set(0.05, stalkHeight * 0.5, 0);
                    singlePlant.add(cob);
                }
            } else if (type === 'apple_tree') {
                const tHeight = stage === 0 ? 0.35 : (stage === 1 ? 0.65 : 0.95);
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, tHeight, 4), new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 }));
                trunk.position.y = tHeight / 2;
                trunk.castShadow = true;
                singlePlant.add(trunk);

                if (stage > 0) {
                    const leafRadius = stage === 1 ? 0.22 : 0.38;
                    const leaves = new THREE.Mesh(new THREE.SphereGeometry(leafRadius, 5, 5), new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.8 }));
                    leaves.position.y = tHeight;
                    leaves.castShadow = true;
                    singlePlant.add(leaves);

                    if (stage === 2) {
                        const appleMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.5 });
                        const appleGeo = new THREE.SphereGeometry(0.045, 4, 4);
                        for(let a=0; a<3; a++) {
                            const apple = new THREE.Mesh(appleGeo, appleMat);
                            apple.position.set(Math.sin(a * 2.1) * (leafRadius * 0.7), tHeight + (Math.cos(a) * 0.1), Math.cos(a * 2.1) * (leafRadius * 0.7));
                            apple.castShadow = true;
                            singlePlant.add(apple);
                        }
                    }
                }
            } else {
                const stem = new THREE.Mesh(new THREE.BoxGeometry(0.06, stalkHeight, 0.06), new THREE.MeshStandardMaterial({color: 0x2e7d32}));
                stem.position.y = stalkHeight / 2;
                singlePlant.add(stem);

                if (stage > 0) {
                    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.15 * stalkHeight, 5, 5), new THREE.MeshStandardMaterial({ color: cropColor }));
                    fruit.position.y = stalkHeight;
                    fruit.castShadow = true;
                    singlePlant.add(fruit);
                }
            }
            group.add(singlePlant);
        });
        return group;
    },

    createBuildingMesh(type) {
        const group = new THREE.Group();
        let structureMat, roofMat;

        switch(type) {
           case 'small_house':
    structureMat = new THREE.MeshStandardMaterial({ color: 0xb33629, roughness: 0.8 }); 
    roofMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.7 });
    
    const houseBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 2.8), structureMat);
    houseBody.position.y = 1.0;
    houseBody.castShadow = true; 
    houseBody.receiveShadow = true;
    
    const houseRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.4, 4), roofMat);
    houseRoof.position.y = 2.7;
    houseRoof.rotation.y = Math.PI / 4; 
    houseRoof.castShadow = true;
    
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, 0.05), doorMat);
    door.position.set(0, 0.65, 1.41);
    door.castShadow = true;

    group.add(houseBody, houseRoof, door);

    // 🔥 5x større hus
    group.scale.set(2, 2, 2);

    break;

            case 'coop':
                structureMat = new THREE.MeshStandardMaterial({ color: 0xd7ccc8, roughness: 0.8 });
                const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.2), structureMat);
                cBody.position.y = 0.5; cBody.castShadow = true;
                group.add(cBody);
                break;

            default:
                const generic = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), new THREE.MeshStandardMaterial({color: 0x90caf9}));
                generic.position.y = 0.7;
                group.add(generic);
        }
        return group;
    },

  createTreeMesh() {
        const group = new THREE.Group();
        
        // 🪵 Stamme - Gjort dobbelt så høj (højde: 5.0, før: 2.5) og lidt tykkere (0.3 / 0.6)
        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.6, 5.0, 5), 
            new THREE.MeshStandardMaterial({ color: 0x5d4037 })
        );
        trunk.position.y = 2.5; // Halvdelen af højden (5.0 / 2), så bunden står på jorden
        trunk.castShadow = true;
        
        // 🍃 Trækrone (Kegle) - Gjort dobbelt så stor (radius: 3.0, højde: 6.0, før: 1.5 / 3)
        const leaves = new THREE.Mesh(
            new THREE.ConeGeometry(3.0, 6.0, 5), 
            new THREE.MeshStandardMaterial({ color: 0x2e7d32 })
        );
        leaves.position.y = 7.0; // Løftet op, så den sidder perfekt oven på stammen (stamme-højde 5.0 + halv kegle-højde 2.0)
        leaves.castShadow = true;
        
        group.add(trunk, leaves);
        
        // Vi beholder din tilfældige variation (random scale), 
        // så nogle træer bliver gigantiske, og andre er mellemstore.
        let scale = 0.8 + Math.random() * 0.5;
        group.scale.set(scale, scale, scale);
        
        return group;
    },

    createSheepMesh() {
        const group = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.9 });
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 6, 6), bodyMat);
        body.scale.set(1.2, 1, 1.4); body.position.y = 0.45; body.castShadow = true;
        group.add(body);
        
        const headMat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.7 });
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.35), headMat);
        head.position.set(0, 0.65, 0.45); head.castShadow = true;
        group.add(head);

        const legMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
        const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.25);
        const legOffsets = [{x: 0.18, z: 0.25}, {x: -0.18, z: 0.25}, {x: 0.18, z: -0.25}, {x: -0.18, z: -0.25}];
        legOffsets.forEach(offset => {
            const leg = new THREE.Mesh(legGeo, legMat);
            leg.position.set(offset.x, 0.125, offset.z);
            leg.castShadow = true;
            group.add(leg);
        });

        let scale = 0.85 + Math.random() * 0.3;
        group.scale.set(scale, scale, scale);
        return group;
    },

    // 🧍 Humanoid Noob - Ægte, indbygget halv størrelse på alle kropsdele
    createPlayerMesh() {
        const playerGroup = new THREE.Group();
        playerGroup.name = "player_body";

        const torsoMat = new THREE.MeshStandardMaterial({ color: 0x0055ff, roughness: 0.8 }); 
        const legsMat = new THREE.MeshStandardMaterial({ color: 0x227722, roughness: 0.8 });  
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xffcc99, roughness: 0.9 });  
        const hairMat = new THREE.MeshStandardMaterial({ color: 0xaa2222 });                  

        // Krop (Halveret: 0.6, 0.7, 0.3)
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.3), torsoMat);
        torso.position.y = 0.75; //
        torso.castShadow = true;
        playerGroup.add(torso);

        // Ben (Halveret: 0.5, 0.4, 0.25)
        const legs = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.25), legsMat);
        legs.position.y = 0.2; //
        legs.castShadow = true;
        playerGroup.add(legs);

        // Hoved (Halveret: 0.35, 0.35, 0.35)
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), skinMat);
        head.position.y = 1.275; //
        head.castShadow = true;
        playerGroup.add(head);

        // Hår/Hat (Halveret: 0.36, 0.1, 0.25)
        const hair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.25), hairMat);
        hair.position.set(0, 1.45, -0.05); //
        playerGroup.add(hair);

        // Arme (Halveret: 0.175, 0.65, 0.175)
        const armGeo = new THREE.BoxGeometry(0.175, 0.65, 0.175);
        
        // Venstre Arm Pivot
        const leftArmGroup = new THREE.Group();
        leftArmGroup.name = "left_arm_pivot";
        leftArmGroup.position.set(-0.4, 1.05, 0); //
        const leftArmMesh = new THREE.Mesh(armGeo, torsoMat);
        leftArmMesh.position.y = -0.25; //
        leftArmMesh.castShadow = true;
        leftArmGroup.add(leftArmMesh);
        playerGroup.add(leftArmGroup);

        // Højre Arm Pivot (Den der svinger øksen)
        const rightArmGroup = new THREE.Group();
        rightArmGroup.name = "right_arm_pivot";
        rightArmGroup.position.set(0.4, 1.05, 0); //
        const rightArmMesh = new THREE.Mesh(armGeo, torsoMat);
        rightArmMesh.position.y = -0.25; //
        rightArmMesh.castShadow = true;
        rightArmGroup.add(rightArmMesh);
        playerGroup.add(rightArmGroup);

        return playerGroup;
    },

    // 🪓 Lille økse – tilpasset mini-størrelse, så den passer til hånden
    createAxeMesh() {
        const axeGroup = new THREE.Group();
        axeGroup.name = "axe";

        const handleMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 1 });
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 5), handleMat);
        handle.rotation.x = Math.PI / 2; 
        handle.castShadow = true;
        axeGroup.add(handle);

        const headMat = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.8, roughness: 0.2 });
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.125), headMat);
        head.position.set(0, 0.025, 0.25); 
        head.castShadow = true;
        axeGroup.add(head);

        return axeGroup;
    }
};