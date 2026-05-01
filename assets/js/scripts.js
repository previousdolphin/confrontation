document.addEventListener('DOMContentLoaded', () => {
    // 1. Reveal Text Animations via GSAP
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        const revealElements = document.querySelectorAll('.reveal-text');
        revealElements.forEach(el => {
            gsap.to(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse'
                },
                y: 0,
                opacity: 1,
                duration: 1,
                ease: 'power3.out'
            });
        });
    }

    // 2. Three.js Interactive Scenes
    if (typeof THREE !== 'undefined') {
        const containers = document.querySelectorAll('.three-canvas-container');
        
        // Global mouse/touch tracking for parallax tilts
        let globalMouseX = 0;
        let globalMouseY = 0;
        let windowHalfX = window.innerWidth / 2;
        let windowHalfY = window.innerHeight / 2;

        document.addEventListener('mousemove', (event) => {
            globalMouseX = (event.clientX - windowHalfX);
            globalMouseY = (event.clientY - windowHalfY);
        });

        document.addEventListener('touchmove', (event) => {
            if (event.touches.length > 0) {
                globalMouseX = (event.touches[0].clientX - windowHalfX);
                globalMouseY = (event.touches[0].clientY - windowHalfY);
            }
        }, { passive: true });

        window.addEventListener('resize', () => {
            windowHalfX = window.innerWidth / 2;
            windowHalfY = window.innerHeight / 2;
        });

        containers.forEach((container, index) => {
            // Scene Setup
            const scene = new THREE.Scene();
            scene.background = new THREE.Color(0x111111); // Dark grey/near black background

            // Camera Setup
            const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
            camera.position.z = 6;

            // Renderer Setup
            const renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setSize(container.clientWidth, container.clientHeight);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            container.appendChild(renderer.domElement);

            // Assign unique geometric shapes to each block
            let geometry;
            if (index === 0) {
                geometry = new THREE.TorusKnotGeometry(1.2, 0.4, 128, 32);
            } else if (index === 1) {
                geometry = new THREE.IcosahedronGeometry(1.8, 1);
            } else {
                geometry = new THREE.CylinderGeometry(1, 1, 3, 32);
            }

            // Material Setup
            const material = new THREE.MeshPhysicalMaterial({ 
                color: 0xffffff,
                metalness: 0.2,
                roughness: 0.1,
                clearcoat: 1.0,
                clearcoatRoughness: 0.1
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);

            // Stylistic Wireframe overlay
            const wireMat = new THREE.MeshBasicMaterial({ 
                color: 0x000000, 
                wireframe: true, 
                transparent: true, 
                opacity: 0.3 
            });
            const wireMesh = new THREE.Mesh(geometry, wireMat);
            mesh.add(wireMesh);

            // Lighting Setup
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
            scene.add(ambientLight);

            const spotLight = new THREE.SpotLight(0xffffff, 2);
            spotLight.position.set(5, 5, 5);
            spotLight.angle = Math.PI / 6;
            spotLight.penumbra = 0.8;
            scene.add(spotLight);

            const spotLight2 = new THREE.SpotLight(0xffffff, 1.5);
            spotLight2.position.set(-5, -5, 5);
            spotLight2.angle = Math.PI / 4;
            spotLight2.penumbra = 0.5;
            scene.add(spotLight2);

            // Drag interaction state variables
            let isDragging = false;
            let previousMousePosition = { x: 0, y: 0 };

            // Pointer/Touch Events for dragging the model
            container.addEventListener('mousedown', (e) => {
                isDragging = true;
                previousMousePosition = { x: e.clientX, y: e.clientY };
            });
            
            container.addEventListener('touchstart', (e) => {
                if (e.touches.length > 0) {
                    isDragging = true;
                    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                }
            }, { passive: true });

            document.addEventListener('mouseup', () => {
                isDragging = false;
            });
            
            document.addEventListener('touchend', () => {
                isDragging = false;
            });

            document.addEventListener('mousemove', (e) => {
                if(isDragging) {
                    const deltaMove = {
                        x: e.clientX - previousMousePosition.x,
                        y: e.clientY - previousMousePosition.y
                    };
                    mesh.rotation.y += deltaMove.x * 0.005;
                    mesh.rotation.x += deltaMove.y * 0.005;
                    previousMousePosition = { x: e.clientX, y: e.clientY };
                }
            });

            document.addEventListener('touchmove', (e) => {
                if(isDragging && e.touches.length > 0) {
                    const deltaMove = {
                        x: e.touches[0].clientX - previousMousePosition.x,
                        y: e.touches[0].clientY - previousMousePosition.y
                    };
                    mesh.rotation.y += deltaMove.x * 0.005;
                    mesh.rotation.x += deltaMove.y * 0.005;
                    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                }
            }, { passive: true });

            // Window Resize handling
            window.addEventListener('resize', () => {
                camera.aspect = container.clientWidth / container.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(container.clientWidth, container.clientHeight);
            });

            // Scroll Interaction via GSAP tying Z-rotation to scroll position
            if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                gsap.to(mesh.rotation, {
                    scrollTrigger: {
                        trigger: container,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: 1
                    },
                    z: Math.PI * 1.5,
                    ease: "none"
                });
            }

            // Animation Loop
            const clock = new THREE.Clock();
            function animate() {
                requestAnimationFrame(animate);

                const time = clock.getElapsedTime();

                // Idle base rotation if the user isn't dragging
                if (!isDragging) {
                    mesh.rotation.y += 0.0015;
                    mesh.rotation.x += 0.001;
                }

                // Global scene tilt based on global cursor position
                const targetX = globalMouseX * 0.0005;
                const targetY = globalMouseY * 0.0005;

                scene.rotation.y += (targetX - scene.rotation.y) * 0.05;
                scene.rotation.x += (targetY - scene.rotation.x) * 0.05;

                // Orbiting spotlights
                spotLight.position.x = Math.sin(time * 0.8) * 5;
                spotLight.position.y = Math.cos(time * 0.5) * 5;

                spotLight2.position.x = Math.sin(time * 0.4 + Math.PI) * 6;
                spotLight2.position.z = Math.cos(time * 0.6) * 4 + 2;

                renderer.render(scene, camera);
            }
            animate();
        });
    }
});
