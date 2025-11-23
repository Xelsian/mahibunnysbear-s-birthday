class Game {
    constructor() {
        this.scene = null;
        this.player = null;
        this.currentState = 'start';
        this.isInitialized = false;
        
        this.init();
    }

    init() {
        console.log('Initializing game...');
        
        // Create scene first
        this.scene = new GameScene();
        
        // Create player
        this.player = new Player(this.scene);
        
        this.isInitialized = true;
        console.log('Game initialized successfully');
        
        // Start animation loop
        this.animate();
    }

    startGame() {
        console.log('Starting game...');
        document.getElementById('startScreen').style.display = 'none';
        document.getElementById('cakeCounter').style.display = 'block';
        this.currentState = 'hallway';
        this.scene.startHallway();
        this.player.enableControls();
    }

    showMessage(message, duration = 3000) {
        const messageEl = document.getElementById('interactionMessage');
        messageEl.textContent = message;
        messageEl.style.display = 'block';
        
        setTimeout(() => {
            messageEl.style.display = 'none';
        }, duration);
    }

    updateCakeCounter(slicesLeft) {
        document.getElementById('sliceCount').textContent = slicesLeft;
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.scene) {
            this.scene.render();
        }
        
        if (this.player) {
            this.player.update();
        }
    }
}