class Player {
    constructor(scene) {
        this.scene = scene;
        this.object = new THREE.Object3D();
        this.controls = null;
        this.moveForward = false;
        this.moveBackward = false;
        this.moveLeft = false;
        this.moveRight = false;
        
        this.hasLookedDown = false;
        this.isHoldingItem = false;
        this.heldItem = null;
        this.isSitting = false;
        this.originalPosition = new THREE.Vector3();
        this.originalRotation = new THREE.Euler();
        
        this.init();
    }

    init() {
        this.object.position.set(0, 1.6, 0);
        this.scene.scene.add(this.object);
        
        // Add camera to player object
        this.object.add(this.scene.camera);
        
        this.setupControls();
        this.setupEventListeners();
        
        console.log('Player initialized');
    }

    setupControls() {
        try {
            this.controls = new THREE.PointerLockControls(this.scene.camera, document.body);
            console.log('PointerLockControls setup complete');
        } catch (error) {
            console.error('PointerLockControls failed:', error);
            this.setupBasicControls();
        }
    }

    setupBasicControls() {
        this.camera = this.scene.camera;
        this.moveSpeed = 0.1;
        this.lookSpeed = 0.002;
        
        this.isMouseDown = false;
        this.previousMousePosition = { x: 0, y: 0 };
        
        document.addEventListener('mousedown', (e) => {
            this.isMouseDown = true;
            document.body.requestPointerLock = document.body.requestPointerLock || 
                                             document.body.mozRequestPointerLock ||
                                             document.body.webkitRequestPointerLock;
            if (document.body.requestPointerLock) {
                document.body.requestPointerLock();
            }
        });
        
        document.addEventListener('mouseup', (e) => {
            this.isMouseDown = false;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!this.isMouseDown) return;
            
            const deltaMove = {
                x: e.movementX || e.mozMovementX || e.webkitMovementX || 0,
                y: e.movementY || e.mozMovementY || e.webkitMovementY || 0
            };

            // Look around
            this.object.rotation.y -= deltaMove.x * this.lookSpeed;
            this.camera.rotation.x -= deltaMove.y * this.lookSpeed;
            
            // Limit vertical look
            this.camera.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.camera.rotation.x));
        });
        
        console.log('Basic controls setup complete');
    }

    setupEventListeners() {
        document.addEventListener('keydown', (event) => {
            if (this.isSitting && event.code !== 'KeyF') return;
            
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.moveForward = true;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.moveLeft = true;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.moveBackward = true;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.moveRight = true;
                    break;
                case 'KeyE':
                    this.interact();
                    break;
                case 'KeyF':
                    this.toggleSit();
                    break;
            }
        });

        document.addEventListener('keyup', (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.moveForward = false;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.moveLeft = false;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.moveBackward = false;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.moveRight = false;
                    break;
            }
        });

        // Click to interact
        document.addEventListener('click', (event) => {
            if (this.controls && this.controls.isLocked) {
                this.interact();
            } else {
                this.interact();
            }
        });
    }

    enableControls() {
        if (this.controls && this.controls.lock) {
            this.controls.lock();
        }
        console.log('Controls enabled');
    }

    interact() {
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), this.scene.camera);
        
        const interactables = [];
        this.scene.scene.traverse((object) => {
            if (object.userData && object.userData.interactive) {
                interactables.push(object);
            }
        });
        
        const intersects = raycaster.intersectObjects(interactables);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            console.log('Interacting with:', object.userData.type);
            this.handleInteraction(object);
        }
    }

    handleInteraction(object) {
        switch (object.userData.type) {
            case 'door':
                if (this.scene.currentLocation === 'hallway') {
                    this.scene.openDoor();
                }
                break;
            case 'knife':
                this.pickUpKnife(object);
                break;
            case 'cake':
                this.interactWithCake(object);
                break;
            case 'card':
                this.readCard(object);
                break;
            case 'flowers':
                this.smellFlowers(object);
                break;
            case 'sofa':
                this.sitOnSofa(object);
                break;
        }
    }

    pickUpKnife(knife) {
        if (this.isHoldingItem) {
            window.game.showMessage("You're already holding something!");
            return;
        }
        
        this.isHoldingItem = true;
        this.heldItem = knife;
        
        // Store original position and rotation
        this.originalPosition.copy(knife.position);
        this.originalRotation.copy(knife.rotation);
        
        // Parent knife to camera
        this.scene.camera.add(knife);
        knife.position.set(0.3, -0.2, -0.5);
        knife.rotation.set(Math.PI / 2, 0, Math.PI / 4);
        
        window.game.showMessage("You picked up the cake knife. Now you can cut the cake!");
    }

    interactWithCake(cake) {
        if (this.isHoldingItem && this.heldItem.userData.type === 'knife') {
            this.cutCake(cake);
        } else if (!this.isHoldingItem) {
            window.game.showMessage("You need a knife to cut the cake!");
        } else {
            window.game.showMessage("You can't use that to cut the cake!");
        }
    }

    cutCake(cake) {
        if (cake.userData.slices > 0) {
            // Animate cutting motion
            this.animateCutting();
            
            // Wait for animation to complete then cut slice
            setTimeout(() => {
                this.scene.cutCakeSlice();
                
                // Animate eating
                this.animateEating();
            }, 800);
        } else {
            window.game.showMessage("The cake is already finished!");
        }
    }

    animateCutting() {
        const knife = this.heldItem;
        const startPos = { x: 0.3, z: -0.5 };
        const cutPos = { x: 0.1, z: -0.3 };
        
        // Cutting motion
        new TWEEN.Tween(startPos)
            .to(cutPos, 300)
            .onUpdate(() => {
                knife.position.x = startPos.x;
                knife.position.z = startPos.z;
            })
            .yoyo(true)
            .repeat(1)
            .start();
    }

    animateEating() {
        // Create a temporary cake slice
        const sliceGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
        const sliceMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xF5F5DC,
            roughness: 0.3
        });
        const slice = new THREE.Mesh(sliceGeometry, sliceMaterial);
        
        this.scene.camera.add(slice);
        slice.position.set(0.2, -0.1, -0.3);
        
        // Eating animation
        const eatStart = { scale: 1, y: -0.1 };
        const eatEnd = { scale: 0, y: 0.1 };
        
        new TWEEN.Tween(eatStart)
            .to(eatEnd, 1500)
            .onUpdate(() => {
                slice.scale.setScalar(eatStart.scale);
                slice.position.y = eatStart.y;
            })
            .onComplete(() => {
                this.scene.camera.remove(slice);
            })
            .start();
    }

    readCard(card) {
        window.game.showMessage("You're reading the birthday card...");
        
        // Show card message
        setTimeout(() => {
            document.getElementById('cardMessage').style.display = 'block';
        }, 500);
    }

    smellFlowers(flowers) {
        window.game.showMessage("You smell the beautiful flowers. They have a lovely fragrance!");
        
        // Animate flowers moving closer
        const originalPosition = flowers.position.clone();
        const targetPosition = new THREE.Vector3(0, 0, -1);
        flowers.parent.localToWorld(targetPosition);
        
        new TWEEN.Tween(flowers.position)
            .to(targetPosition, 1000)
            .onComplete(() => {
                // Return to original position
                new TWEEN.Tween(flowers.position)
                    .to(originalPosition, 1000)
                    .start();
            })
            .start();
    }

    sitOnSofa(sofa) {
        if (this.isSitting) {
            this.standUp();
        } else {
            this.sitDown(sofa);
        }
    }

    sitDown(sofa) {
        this.isSitting = true;
        const sitPosition = sofa.userData.sitPosition;
        
        // Store original position
        this.originalPosition.copy(this.object.position);
        this.originalRotation.copy(this.object.rotation);
        
        // Move player to sofa position
        this.object.position.set(sitPosition[0], sitPosition[1], sitPosition[2]);
        this.object.rotation.y = Math.PI;
        
        window.game.showMessage("You're sitting on the sofa. Press F to stand up.");
    }

    standUp() {
        this.isSitting = false;
        this.object.position.copy(this.originalPosition);
        this.object.rotation.copy(this.originalRotation);
        window.game.showMessage("You stood up from the sofa.");
    }

    toggleSit() {
        if (this.isSitting) {
            this.standUp();
        }
    }

    update() {
        if (this.isSitting) return;
        
        if (this.controls && this.controls.isLocked) {
            // Pointer lock controls
            const speed = 0.1;
            if (this.moveForward) this.controls.moveForward(speed);
            if (this.moveBackward) this.controls.moveForward(-speed);
            if (this.moveLeft) this.controls.moveRight(-speed);
            if (this.moveRight) this.controls.moveRight(speed);
        } else {
            // Basic controls movement
            const speed = 0.1;
            
            if (this.moveForward) {
                this.object.translateZ(-speed);
            }
            if (this.moveBackward) {
                this.object.translateZ(speed);
            }
            if (this.moveLeft) {
                this.object.translateX(-speed);
            }
            if (this.moveRight) {
                this.object.translateX(speed);
            }
        }
        
        // Collision detection
        this.checkCollisions();
        
        // Check if looking down
        this.checkLookDown();
    }

    checkLookDown() {
        if (this.scene.camera.rotation.x > 0.5 && !this.hasLookedDown) {
            this.hasLookedDown = true;
            this.raiseHand();
        }
    }

    raiseHand() {
        window.game.showMessage("You look down and see yourself. You raise your hand in greeting.");
        
        // Create hand
        const handGeometry = new THREE.BoxGeometry(0.1, 0.4, 0.1);
        const handMaterial = new THREE.MeshStandardMaterial({ color: 0xFFB6C1 });
        const hand = new THREE.Mesh(handGeometry, handMaterial);
        
        hand.position.set(0.3, -0.5, -0.5);
        this.scene.camera.add(hand);
        
        // Animate hand raising
        const startPos = { y: -0.5 };
        const endPos = { y: -0.2 };
        
        new TWEEN.Tween(startPos)
            .to(endPos, 800)
            .onUpdate(() => {
                hand.position.y = startPos.y;
            })
            .onComplete(() => {
                // Lower hand
                new TWEEN.Tween(endPos)
                    .to(startPos, 800)
                    .onUpdate(() => {
                        hand.position.y = endPos.y;
                    })
                    .onComplete(() => {
                        this.scene.camera.remove(hand);
                    })
                    .start();
            })
            .start();
    }

    checkCollisions() {
        const position = this.object.position;
        
        // Hallway bounds
        if (this.scene.currentLocation === 'hallway') {
            if (position.x > 13) position.x = 13;
            if (position.x < -13) position.x = -13;
            if (position.z > 3.8) position.z = 3.8;
            if (position.z < -3.8) position.z = -3.8;
        }
        
        // Room bounds
        if (this.scene.currentLocation === 'room') {
            if (position.x > 7) position.x = 7;
            if (position.x < -7) position.x = -7;
            if (position.z > 7) position.z = 7;
            if (position.z < -7) position.z = -7;
            
            // Table collision
            if (position.x > -1.5 && position.x < 1.5 && 
                position.z > -3.5 && position.z < -2.5) {
                if (position.z > -3) {
                    position.z = -2.5;
                } else {
                    position.z = -3.5;
                }
            }
            
            // Sofa collision
            if (position.x > -2 && position.x < 2 && 
                position.z > 3 && position.z < 5) {
                if (position.z > 4) {
                    position.z = 5;
                } else {
                    position.z = 3;
                }
            }
        }
        
        // Keep player above floor
        if (position.y < 1.6) position.y = 1.6;
    }
}