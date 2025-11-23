class GameScene {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        this.hallway = null;
        this.room = null;
        this.currentLocation = 'start';
        
        this.init();
    }

    init() {
        this.createRenderer();
        this.createCamera();
        this.createLights();
        this.createStarfield();
        this.createHallway();
        this.createRoom();
    }

    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.getElementById('canvasContainer').appendChild(this.renderer.domElement);
    }

    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 5);
    }

    createLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // Directional light (moonlight for night)
        const directionalLight = new THREE.DirectionalLight(0x4466aa, 0.5);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Room lighting (warm light)
        this.roomLight = new THREE.PointLight(0xffeebb, 0.8, 20);
        this.roomLight.position.set(0, 5, 0);
        this.scene.add(this.roomLight);
        
        // Window city lights
        this.cityLights = new THREE.PointLight(0x4466ff, 0.3, 50);
        this.cityLights.position.set(0, 2, 20);
        this.scene.add(this.cityLights);
    }

    createStarfield() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 5000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);
        
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            // Random positions in a sphere
            positions[i3] = (Math.random() - 0.5) * 2000;
            positions[i3 + 1] = (Math.random() - 0.5) * 2000;
            positions[i3 + 2] = (Math.random() - 0.5) * 2000;
            
            // Random colors (white to blue)
            colors[i3] = Math.random() * 0.5 + 0.5;
            colors[i3 + 1] = Math.random() * 0.5 + 0.5;
            colors[i3 + 2] = Math.random() * 0.3 + 0.7;
            
            // Random sizes
            sizes[i] = Math.random() * 2 + 1;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        starGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const starMaterial = new THREE.PointsMaterial({
            size: 2,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.8,
            vertexColors: true
        });
        
        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
    }

    createHallway() {
        this.hallway = new THREE.Group();
        
        // Floor - wooden
        const floorGeometry = new THREE.PlaneGeometry(30, 8);
        const floorMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x8B4513,
            roughness: 0.8,
            metalness: 0.2
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.hallway.add(floor);
        
        // Walls
        const wallMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xF5F5DC,
            roughness: 0.7
        });
        
        // Left wall
        const leftWall = new THREE.Mesh(
            new THREE.BoxGeometry(30, 6, 0.2),
            wallMaterial
        );
        leftWall.position.set(0, 3, -4);
        leftWall.receiveShadow = true;
        leftWall.userData = { solid: true };
        this.hallway.add(leftWall);
        
        // Right wall
        const rightWall = new THREE.Mesh(
            new THREE.BoxGeometry(30, 6, 0.2),
            wallMaterial
        );
        rightWall.position.set(0, 3, 4);
        rightWall.receiveShadow = true;
        rightWall.userData = { solid: true };
        this.hallway.add(rightWall);
        
        // Front wall with door
        const frontWall = new THREE.Mesh(
            new THREE.BoxGeometry(8, 6, 0.2),
            wallMaterial
        );
        frontWall.position.set(14, 3, 0);
        frontWall.receiveShadow = true;
        frontWall.userData = { solid: true };
        this.hallway.add(frontWall);
        
        // Door
        const doorGeometry = new THREE.BoxGeometry(1.8, 3.5, 0.1);
        const doorMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x8B4513,
            roughness: 0.6
        });
        this.door = new THREE.Mesh(doorGeometry, doorMaterial);
        this.door.position.set(14, 1.75, 0);
        this.door.userData = { type: 'door', interactive: true };
        this.hallway.add(this.door);
        
        // Door frame
        const doorFrameGeometry = new THREE.BoxGeometry(2, 4, 0.3);
        const doorFrameMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
        const doorFrame = new THREE.Mesh(doorFrameGeometry, doorFrameMaterial);
        doorFrame.position.set(14, 2, 0);
        this.hallway.add(doorFrame);
        
        // Stairs (behind starting position)
        const stairsGeometry = new THREE.BoxGeometry(6, 1, 8);
        const stairsMaterial = new THREE.MeshStandardMaterial({ color: 0x696969 });
        const stairs = new THREE.Mesh(stairsGeometry, stairsMaterial);
        stairs.position.set(-12, 0.5, 0);
        stairs.userData = { solid: true };
        this.hallway.add(stairs);
        
        // Ceiling
        const ceiling = new THREE.Mesh(
            new THREE.PlaneGeometry(30, 8),
            new THREE.MeshStandardMaterial({ color: 0xE6E6FA })
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.set(0, 6, 0);
        ceiling.receiveShadow = true;
        this.hallway.add(ceiling);
        
        this.hallway.visible = false;
        this.scene.add(this.hallway);
    }

    createRoom() {
        this.room = new THREE.Group();
        
        // Floor - carpet
        const floorGeometry = new THREE.PlaneGeometry(16, 16);
        const floorMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x2F4F4F,
            roughness: 0.9
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.room.add(floor);
        
        // Walls
        const wallMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xF5F5DC,
            roughness: 0.7
        });
        
        // Room walls
        const roomWalls = [
            { position: [0, 3, -8], size: [16, 6, 0.2] },
            { position: [0, 3, 8], size: [16, 6, 0.2] },
            { position: [-8, 3, 0], size: [16, 6, 0.2], rotation: [0, Math.PI/2, 0] },
            { position: [8, 3, 0], size: [16, 6, 0.2], rotation: [0, Math.PI/2, 0] }
        ];
        
        roomWalls.forEach(wallData => {
            const wall = new THREE.Mesh(
                new THREE.BoxGeometry(...wallData.size),
                wallMaterial
            );
            wall.position.set(...wallData.position);
            if (wallData.rotation) {
                wall.rotation.set(...wallData.rotation);
            }
            wall.receiveShadow = true;
            wall.userData = { solid: true };
            this.room.add(wall);
        });
        
        // Window area with city night view
        this.createWindow();
        
        // Create all room objects
        this.createTable();
        this.createSofa();
        this.createCake();
        this.createCard();
        this.createFlowers();
        this.createBalloons();
        this.createKnife();
        this.createRoomDecorations();
        
        this.room.visible = false;
        this.scene.add(this.room);
    }

    createWindow() {
        // Window frame
        const windowFrameGeometry = new THREE.BoxGeometry(5, 4, 0.3);
        const windowFrameMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        const windowFrame = new THREE.Mesh(windowFrameGeometry, windowFrameMaterial);
        windowFrame.position.set(0, 2.5, 7.9);
        this.room.add(windowFrame);
        
        // Window glass
        const windowGeometry = new THREE.PlaneGeometry(4.5, 3.5);
        const windowMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x87CEEB,
            transparent: true,
            opacity: 0.3,
            emissive: 0x222244
        });
        const window = new THREE.Mesh(windowGeometry, windowMaterial);
        window.position.set(0, 2.5, 7.95);
        this.room.add(window);
        
        // City lights outside window
        for (let i = 0; i < 50; i++) {
            const light = new THREE.Mesh(
                new THREE.SphereGeometry(0.05, 6, 6),
                new THREE.MeshStandardMaterial({ 
                    color: new THREE.Color().setHSL(Math.random(), 0.8, 0.7),
                    emissive: new THREE.Color().setHSL(Math.random(), 0.8, 0.3)
                })
            );
            light.position.set(
                (Math.random() - 0.5) * 10,
                Math.random() * 3,
                12 + Math.random() * 5
            );
            this.room.add(light);
        }
        
        // Curtains
        this.createCurtains();
    }

    createCurtains() {
        const curtainGeometry = new THREE.PlaneGeometry(2.5, 3);
        const curtainMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xFFD700,
            roughness: 0.8
        });
        
        const leftCurtain = new THREE.Mesh(curtainGeometry, curtainMaterial);
        leftCurtain.position.set(-2.8, 2.5, 7.8);
        leftCurtain.rotation.y = 0.2;
        this.room.add(leftCurtain);
        
        const rightCurtain = new THREE.Mesh(curtainGeometry, curtainMaterial);
        rightCurtain.position.set(2.8, 2.5, 7.8);
        rightCurtain.rotation.y = -0.2;
        this.room.add(rightCurtain);
    }

    createTable() {
        const tableGroup = new THREE.Group();
        
        // Table top
        const tableTop = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.1, 1.5),
            new THREE.MeshStandardMaterial({ 
                color: 0x8B4513,
                roughness: 0.6
            })
        );
        tableTop.position.set(0, 1.8, -3);
        tableTop.castShadow = true;
        tableTop.receiveShadow = true;
        tableGroup.add(tableTop);
        
        // Table legs
        const legGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.7, 8);
        const legMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        
        const legPositions = [
            [1.2, 0.85, 0.6],
            [1.2, 0.85, -0.6],
            [-1.2, 0.85, 0.6],
            [-1.2, 0.85, -0.6]
        ];
        
        legPositions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.set(...pos);
            leg.castShadow = true;
            tableGroup.add(leg);
        });
        
        tableGroup.userData = { solid: true, type: 'table' };
        this.room.add(tableGroup);
        this.table = tableGroup;
    }

    createSofa() {
        const sofaGroup = new THREE.Group();
        
        // Sofa base
        const sofaBase = new THREE.Mesh(
            new THREE.BoxGeometry(4, 1, 2),
            new THREE.MeshStandardMaterial({ 
                color: 0x8A2BE2,
                roughness: 0.8
            })
        );
        sofaBase.position.set(0, 0.5, 4);
        sofaBase.castShadow = true;
        sofaBase.receiveShadow = true;
        sofaGroup.add(sofaBase);
        
        // Sofa back
        const sofaBack = new THREE.Mesh(
            new THREE.BoxGeometry(4, 2, 0.3),
            new THREE.MeshStandardMaterial({ color: 0x8A2BE2 })
        );
        sofaBack.position.set(0, 1.5, 3.4);
        sofaBack.castShadow = true;
        sofaGroup.add(sofaBack);
        
        // Sofa arms
        const armGeometry = new THREE.BoxGeometry(0.3, 1, 2);
        const leftArm = new THREE.Mesh(armGeometry, new THREE.MeshStandardMaterial({ color: 0x8A2BE2 }));
        leftArm.position.set(-2.15, 0.5, 4);
        sofaGroup.add(leftArm);
        
        const rightArm = new THREE.Mesh(armGeometry, new THREE.MeshStandardMaterial({ color: 0x8A2BE2 }));
        rightArm.position.set(2.15, 0.5, 4);
        sofaGroup.add(rightArm);
        
        // Sofa cushions
        const cushionGeometry = new THREE.BoxGeometry(1.8, 0.2, 1.8);
        const cushionMaterial = new THREE.MeshStandardMaterial({ color: 0x9370DB });
        
        const cushion1 = new THREE.Mesh(cushionGeometry, cushionMaterial);
        cushion1.position.set(-1, 1.1, 4);
        sofaGroup.add(cushion1);
        
        const cushion2 = new THREE.Mesh(cushionGeometry, cushionMaterial);
        cushion2.position.set(1, 1.1, 4);
        sofaGroup.add(cushion2);
        
        sofaGroup.userData = { 
            solid: true, 
            type: 'sofa', 
            interactive: true, 
            sitPosition: [0, 1.5, 4] 
        };
        this.room.add(sofaGroup);
        this.sofa = sofaGroup;
    }

    createCake() {
        const cakeGroup = new THREE.Group();
        
        // Cake base (vanilla layer)
        const baseGeometry = new THREE.CylinderGeometry(0.7, 0.7, 0.4, 32);
        const baseMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xF5F5DC,
            roughness: 0.3
        });
        const cakeBase = new THREE.Mesh(baseGeometry, baseMaterial);
        cakeBase.position.y = 0.2;
        cakeGroup.add(cakeBase);
        
        // Middle layer
        const middleGeometry = new THREE.CylinderGeometry(0.75, 0.7, 0.3, 32);
        const middleMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xF5F5DC,
            roughness: 0.3
        });
        const cakeMiddle = new THREE.Mesh(middleGeometry, middleMaterial);
        cakeMiddle.position.y = 0.55;
        cakeGroup.add(cakeMiddle);
        
        // Top layer
        const topGeometry = new THREE.CylinderGeometry(0.8, 0.75, 0.2, 32);
        const topMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xF5F5DC,
            roughness: 0.3
        });
        const cakeTop = new THREE.Mesh(topGeometry, topMaterial);
        cakeTop.position.y = 0.9;
        cakeGroup.add(cakeTop);
        
        // Whipped cream topping
        const creamGeometry = new THREE.CylinderGeometry(0.85, 0.8, 0.1, 32);
        const creamMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xFFFFFF,
            roughness: 0.2
        });
        const cream = new THREE.Mesh(creamGeometry, creamMaterial);
        cream.position.y = 1.05;
        cakeGroup.add(cream);
        
        // Strawberries
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const strawberry = new THREE.Mesh(
                new THREE.SphereGeometry(0.08, 8, 6),
                new THREE.MeshStandardMaterial({ color: 0xFF4444 })
            );
            strawberry.position.set(
                Math.cos(angle) * 0.6,
                1.1,
                Math.sin(angle) * 0.6
            );
            strawberry.scale.set(1, 1.2, 1);
            cakeGroup.add(strawberry);
        }
        
        // Candles
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const candle = new THREE.Mesh(
                new THREE.CylinderGeometry(0.03, 0.03, 0.25, 8),
                new THREE.MeshStandardMaterial({ color: 0xFF69B4 })
            );
            candle.position.set(
                Math.cos(angle) * 0.4,
                1.25,
                Math.sin(angle) * 0.4
            );
            cakeGroup.add(candle);
            
            // Flame with subtle animation
            const flame = new THREE.Mesh(
                new THREE.SphereGeometry(0.04, 8, 6),
                new THREE.MeshStandardMaterial({ 
                    color: 0xFFFF00,
                    emissive: 0xFFFF00
                })
            );
            flame.position.y = 0.15;
            candle.add(flame);
        }
        
        cakeGroup.position.set(0, 1.5, -3);
        cakeGroup.userData = { 
            type: 'cake', 
            interactive: true,
            slices: 8,
            currentSlice: 0
        };
        this.room.add(cakeGroup);
        this.cake = cakeGroup;
    }

    createCard() {
        const cardGroup = new THREE.Group();
        
        // Card base
        const card = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.6, 0.02),
            new THREE.MeshStandardMaterial({ 
                color: 0xFF69B4,
                roughness: 0.3
            })
        );
        cardGroup.add(card);
        
        // Decorative border
        const borderGeometry = new THREE.BoxGeometry(0.35, 0.55, 0.03);
        const borderMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
        const border = new THREE.Mesh(borderGeometry, borderMaterial);
        border.position.z = 0.015;
        cardGroup.add(border);
        
        // Heart decoration
        const heartGeometry = new THREE.SphereGeometry(0.05, 8, 6);
        const heartMaterial = new THREE.MeshStandardMaterial({ color: 0xFF1493 });
        
        for (let i = 0; i < 3; i++) {
            const heart = new THREE.Mesh(heartGeometry, heartMaterial);
            heart.position.set(0, 0.1 - i * 0.1, 0.03);
            cardGroup.add(heart);
        }
        
        cardGroup.position.set(-1.5, 1.9, -3);
        cardGroup.rotation.y = Math.PI / 6;
        cardGroup.userData = { type: 'card', interactive: true };
        this.room.add(cardGroup);
        this.card = cardGroup;
    }

    createFlowers() {
        const flowerGroup = new THREE.Group();
        
        // Vase
        const vase = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.2, 0.6, 8),
            new THREE.MeshStandardMaterial({ 
                color: 0x87CEEB,
                roughness: 0.2
            })
        );
        vase.position.y = 0.3;
        flowerGroup.add(vase);
        
        // Flowers (roses)
        const flowerColors = [0xFF69B4, 0xFF1493, 0xFFB6C1, 0xDA70D6, 0xFF69B4, 0xFF1493];
        
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const radius = 0.15 + Math.random() * 0.1;
            const height = 0.8 + Math.random() * 0.3;
            
            // Stem
            const stem = new THREE.Mesh(
                new THREE.CylinderGeometry(0.02, 0.02, height, 8),
                new THREE.MeshStandardMaterial({ color: 0x228B22 })
            );
            stem.position.set(
                Math.cos(angle) * radius,
                height / 2,
                Math.sin(angle) * radius
            );
            flowerGroup.add(stem);
            
            // Flower (rose shape)
            const flowerGroup = new THREE.Group();
            
            // Rose petals
            for (let j = 0; j < 5; j++) {
                const petalAngle = (j / 5) * Math.PI * 2;
                const petal = new THREE.Mesh(
                    new THREE.SphereGeometry(0.06, 8, 6),
                    new THREE.MeshStandardMaterial({ color: flowerColors[i] })
                );
                petal.position.set(
                    Math.cos(petalAngle) * 0.05,
                    0.05 + j * 0.02,
                    Math.sin(petalAngle) * 0.05
                );
                petal.scale.set(1.5, 1, 1);
                flowerGroup.add(petal);
            }
            
            // Flower center
            const center = new THREE.Mesh(
                new THREE.SphereGeometry(0.03, 8, 6),
                new THREE.MeshStandardMaterial({ color: 0xFFFF00 })
            );
            flowerGroup.add(center);
            
            flowerGroup.position.set(0, height / 2 + 0.1, 0);
            stem.add(flowerGroup);
        }
        
        flowerGroup.position.set(1.5, 1.6, -3);
        flowerGroup.userData = { type: 'flowers', interactive: true };
        this.room.add(flowerGroup);
        this.flowers = flowerGroup;
    }

    createBalloons() {
        const balloonColors = [0xFF0000, 0x00FF00, 0x0000FF, 0xFFFF00, 0xFF00FF, 0xFFA500, 0xFF1493, 0x00FFFF];
        
        for (let i = 0; i < 12; i++) {
            const balloon = new THREE.Mesh(
                new THREE.SphereGeometry(0.2, 16, 16),
                new THREE.MeshStandardMaterial({ 
                    color: balloonColors[i % balloonColors.length],
                    transparent: true,
                    opacity: 0.9
                })
            );
            
            // Balloon tip
            const tip = new THREE.Mesh(
                new THREE.ConeGeometry(0.03, 0.1, 8),
                new THREE.MeshStandardMaterial({ color: balloonColors[i % balloonColors.length] })
            );
            tip.position.y = -0.25;
            tip.rotation.x = Math.PI;
            balloon.add(tip);
            
            // String
            const string = new THREE.Mesh(
                new THREE.CylinderGeometry(0.005, 0.005, 1.5, 4),
                new THREE.MeshStandardMaterial({ color: 0x000000 })
            );
            string.position.y = -0.9;
            balloon.add(string);
            
            balloon.position.set(
                (Math.random() - 0.5) * 12,
                1.5 + Math.random() * 3,
                (Math.random() - 0.5) * 10
            );
            balloon.castShadow = true;
            this.room.add(balloon);
        }
    }

    createKnife() {
        const knifeGroup = new THREE.Group();
        
        // Blade
        const bladeGeometry = new THREE.BoxGeometry(0.05, 0.02, 0.3);
        const bladeMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xC0C0C0,
            metalness: 0.8,
            roughness: 0.2
        });
        const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
        blade.position.z = 0.15;
        knifeGroup.add(blade);
        
        // Blade edge (sharp part)
        const edgeGeometry = new THREE.BoxGeometry(0.08, 0.001, 0.3);
        const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
        const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
        edge.position.z = 0.15;
        edge.position.y = -0.01;
        knifeGroup.add(edge);
        
        // Handle
        const handleGeometry = new THREE.BoxGeometry(0.08, 0.08, 0.15);
        const handleMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x8B4513,
            roughness: 0.7
        });
        const handle = new THREE.Mesh(handleGeometry, handleMaterial);
        handle.position.z = -0.075;
        knifeGroup.add(handle);
        
        // Handle details
        const handleDetailGeometry = new THREE.BoxGeometry(0.1, 0.1, 0.05);
        const handleDetailMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });
        const handleDetail = new THREE.Mesh(handleDetailGeometry, handleDetailMaterial);
        handleDetail.position.z = -0.15;
        knifeGroup.add(handleDetail);
        
        knifeGroup.position.set(1, 1.9, -2.5);
        knifeGroup.rotation.x = Math.PI / 2;
        knifeGroup.userData = { type: 'knife', interactive: true };
        this.room.add(knifeGroup);
        this.knife = knifeGroup;
    }

    createRoomDecorations() {
        // Room rug
        const rugGeometry = new THREE.PlaneGeometry(6, 4);
        const rugMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xDC143C,
            roughness: 0.9
        });
        const rug = new THREE.Mesh(rugGeometry, rugMaterial);
        rug.rotation.x = -Math.PI / 2;
        rug.position.set(0, 0.01, 0);
        rug.receiveShadow = true;
        this.room.add(rug);
        
        // Rug pattern
        const rugPatternGeometry = new THREE.PlaneGeometry(5.5, 3.5);
        const rugPatternMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xFFD700
        });
        const rugPattern = new THREE.Mesh(rugPatternGeometry, rugPatternMaterial);
        rugPattern.rotation.x = -Math.PI / 2;
        rugPattern.position.set(0, 0.02, 0);
        this.room.add(rugPattern);
        
        // Ceiling light
        const lightFixture = new THREE.Mesh(
            new THREE.CylinderGeometry(1, 0.8, 0.2, 16),
            new THREE.MeshStandardMaterial({ 
                color: 0xFFFFCC,
                emissive: 0xFFFFCC,
                emissiveIntensity: 0.3
            })
        );
        lightFixture.position.set(0, 5.9, 0);
        this.room.add(lightFixture);
    }

    openDoor() {
        console.log('Opening door...');
        window.game.showMessage("The door opens to reveal a birthday party!");
        
        // Animate door opening
        const startRotation = { y: 0 };
        const targetRotation = { y: -Math.PI / 2 };
        
        new TWEEN.Tween(startRotation)
            .to(targetRotation, 1500)
            .easing(TWEEN.Easing.Back.Out)
            .onUpdate(() => {
                this.door.rotation.y = startRotation.y;
            })
            .onComplete(() => {
                this.enterRoom();
            })
            .start();
    }

    enterRoom() {
        console.log('Entering room...');
        this.currentLocation = 'room';
        this.hallway.visible = false;
        this.room.visible = true;
        
        // Move room light to room
        this.roomLight.position.set(0, 3, 0);
        
        // Position player in room
        if (window.game && window.game.player) {
            window.game.player.object.position.set(0, 1.6, 6);
            window.game.player.object.rotation.y = Math.PI;
        }
        
        window.game.showMessage("Welcome to your birthday party! Explore the room and interact with items.");
    }

    startHallway() {
        console.log('Starting hallway...');
        this.currentLocation = 'hallway';
        this.stars.visible = false;
        this.hallway.visible = true;
        
        // Move room light away
        this.roomLight.position.set(0, -10, 0);
        
        // Position player in hallway
        if (window.game && window.game.player) {
            window.game.player.object.position.set(-10, 1.6, 0);
        }
        
        window.game.showMessage("Walk forward to the door and click on it to enter the party room.");
    }

    cutCakeSlice() {
        if (this.cake.userData.slices > 0) {
            this.cake.userData.slices--;
            window.game.updateCakeCounter(this.cake.userData.slices);
            
            // Visual effect - shrink the cake slightly
            this.cake.scale.y *= 0.9;
            
            if (this.cake.userData.slices === 0) {
                window.game.showMessage("The cake is all gone! It was delicious!");
            } else {
                window.game.showMessage("Yum! You ate a slice of cake. " + this.cake.userData.slices + " slices remaining.");
            }
        }
    }

    render() {
        // Animate stars
        if (this.stars && this.currentLocation === 'start') {
            this.stars.rotation.y += 0.0005;
            this.stars.rotation.x += 0.0002;
        }
        
        // Animate candle flames
        if (this.cake && this.currentLocation === 'room') {
            this.cake.children.forEach(child => {
                if (child.children && child.children.length > 0) {
                    child.children.forEach(grandchild => {
                        if (grandchild.material && grandchild.material.emissive) {
                            // Flickering flame effect
                            const intensity = 0.5 + Math.random() * 0.5;
                            grandchild.material.emissiveIntensity = intensity;
                            grandchild.scale.setScalar(0.9 + Math.random() * 0.2);
                        }
                    });
                }
            });
        }
        
        // Update animations
        TWEEN.update();
        
        this.renderer.render(this.scene, this.camera);
    }
}