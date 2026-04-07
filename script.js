// Preloader Logic
(function () {
    const preloader = document.getElementById('preloader');
    const progressBar = document.querySelector('.loading-progress');

    let loadedResources = 0;
    let totalResources = 0;

    // Get all images and videos
    const images = Array.from(document.querySelectorAll('img'));
    const videos = Array.from(document.querySelectorAll('video'));
    totalResources = images.length + videos.length;

    // If no resources, just wait for DOM and scripts
    if (totalResources === 0) {
        totalResources = 1;
        setTimeout(() => {
            updateProgress();
            hidePreloader();
        }, 500);
        return;
    }

    function updateProgress() {
        const progress = (loadedResources / totalResources) * 100;
        progressBar.style.width = progress + '%';

        if (loadedResources >= totalResources) {
            setTimeout(hidePreloader, 300);
        }
    }

    function hidePreloader() {
        preloader.classList.add('fade-out');
        setTimeout(() => {
            preloader.style.display = 'none';
        }, 500);
    }

    // Track image loading
    images.forEach(img => {
        if (img.complete) {
            loadedResources++;
            updateProgress();
        } else {
            img.addEventListener('load', () => {
                loadedResources++;
                updateProgress();
            });
            img.addEventListener('error', () => {
                loadedResources++;
                updateProgress();
            });
        }
    });

    // Track video loading
    videos.forEach(video => {
        if (video.readyState >= 3) { // HAVE_FUTURE_DATA
            loadedResources++;
            updateProgress();
        } else {
            video.addEventListener('canplaythrough', () => {
                loadedResources++;
                updateProgress();
            }, { once: true });
            video.addEventListener('error', () => {
                loadedResources++;
                updateProgress();
            }, { once: true });
        }
    });

    // Fallback: hide preloader after 5 seconds max
    setTimeout(() => {
        if (!preloader.classList.contains('fade-out')) {
            hidePreloader();
        }
    }, 5000);
})();

// Initialize GSAP ScrollTrigger and ScrollToPlugin
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

function initSmoothScrolling() {
    // Navigation Links (and Logo)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                gsap.to(window, {
                    duration: 1.5,
                    scrollTo: {
                        y: targetSection,
                        autoKill: false
                    },
                    ease: "power2.inOut"
                });
            }
        });
    });

    // Skip Video Button
    const skipBtn = document.getElementById('skip-video-btn');
    if (skipBtn) {
        skipBtn.addEventListener('click', () => {
            window.isSkippingAnimation = true;

            gsap.to(window, {
                duration: 1.2,
                scrollTo: {
                    y: "#photography",
                    autoKill: false
                },
                ease: "power2.inOut",
                onComplete: () => {
                    window.isSkippingAnimation = false;
                }
            });
        });
    }
}

// Spotlight Hover Effect
function initSpotlightHover() {
    const targets = document.querySelectorAll('nav a, .logo, .landing-content h1, .about-text p, .intro-text, .dev-text p, .ai-text p, .video-overlay-title, .prog-title');

    targets.forEach(target => {
        target.addEventListener('mousemove', (e) => {
            const rect = target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            target.style.setProperty('--x', `${x}px`);
            target.style.setProperty('--y', `${y}px`);
        });

        target.addEventListener('mouseleave', () => {
            // Move highlight off-screen on exit
            target.style.setProperty('--x', `-1000px`);
            target.style.setProperty('--y', `-1000px`);
        });
    });
}

function initNavTagline() {
    ScrollTrigger.create({
        trigger: "#landing",
        start: "bottom top+=80px", // Just after hero leaves top
        onEnter: () => document.querySelector('.nav-tagline').classList.add('active'),
        onLeaveBack: () => document.querySelector('.nav-tagline').classList.remove('active'),
        // Ensure it handles refresh/resizing correctly
        markers: false
    });
}

// Programming Particles Animation (Gravity + Interactive)
function initProgrammingParticles() {
    const container = document.getElementById('prog-canvas-container');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    camera.position.z = 5;

    // Particles Setup
    const particlesCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);
    const velocities = [];

    const colorWhite = new THREE.Color(0xffffff);
    const colorOrange = new THREE.Color(0xff4500);

    for (let i = 0; i < particlesCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 15; // X
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10; // Y
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5; // Z

        colors[i * 3] = colorOrange.r;
        colors[i * 3 + 1] = colorOrange.g;
        colors[i * 3 + 2] = colorOrange.b;

        velocities.push({
            y: -0.01 - Math.random() * 0.04, // Falling speed
            x: (Math.random() - 0.5) * 0.01
        });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Mouse Interaction
    const mouse = new THREE.Vector2(-100, -100); // Start off-screen
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); // Z=0 plane

    container.addEventListener('mousemove', (e) => {
        // Normalize mouse coordinates
        const rect = container.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;
    });

    container.addEventListener('mouseleave', () => {
        mouse.x = -100;
        mouse.y = -100;
    });

    function animate() {
        requestAnimationFrame(animate);

        const positionsAttribute = geometry.attributes.position;
        const colorsAttribute = geometry.attributes.color;

        // Get mouse position in world space
        raycaster.setFromCamera(mouse, camera);
        const target = new THREE.Vector3();
        raycaster.ray.intersectPlane(plane, target);

        for (let i = 0; i < particlesCount; i++) {
            // Update Position (Gravity)
            let y = positionsAttribute.getY(i);
            let x = positionsAttribute.getX(i);

            y += velocities[i].y;
            x += velocities[i].x;

            // Reset if out of bounds (bottom)
            if (y < -5) {
                y = 5;
                x = (Math.random() - 0.5) * 15;
            }

            positionsAttribute.setY(i, y);
            positionsAttribute.setX(i, x);

            // Interaction: Color Change
            if (target) {
                const particlePos = new THREE.Vector3(x, y, positionsAttribute.getZ(i));
                const dist = particlePos.distanceTo(target);

                if (dist < 1.5) {
                    // Turn White (Hover)
                    colorsAttribute.setXYZ(i, colorWhite.r, colorWhite.g, colorWhite.b);
                } else {
                    // Turn Orange (Default)
                    colorsAttribute.setXYZ(i, colorOrange.r, colorOrange.g, colorOrange.b);
                }
            }
        }

        positionsAttribute.needsUpdate = true;
        colorsAttribute.needsUpdate = true;
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        if (!container.clientWidth) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// Lightbox Functionality
function initLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const modalImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.close-lightbox');
    const galleryImages = document.querySelectorAll('.gallery-item img');

    if (!modal || !modalImg) return;

    galleryImages.forEach(img => {
        img.addEventListener('click', () => {
            modal.style.display = "flex"; // Changed to flex for easy centering
            modal.style.justifyContent = "center";
            modal.style.alignItems = "center";
            modalImg.src = img.src;
            // Disable scroll when modal is open
            document.body.style.overflow = 'hidden';
        });
    });

    const closeModal = () => {
        modal.style.display = "none";
        document.body.style.overflow = 'auto'; // Re-enable scroll
    };

    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Close on click outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === "Escape" && modal.style.display === "flex") {
            closeModal();
        }
    });
}

// Interactive Particle Sphere Animation (Morphing)
function initSphereAnimation() {
    const container = document.getElementById('sphere-container');
    if (!container) return;

    // Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Camera closer for bigger effect
    camera.position.z = 3.5;

    // particle count
    const particlesCount = 1500; // Dense for better shape definition

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);

    // Morph Targets
    const spherePositions = new Float32Array(particlesCount * 3);
    const cubePositions = new Float32Array(particlesCount * 3);

    const colorWhite = new THREE.Color(0xffffff);
    const colorOrange = new THREE.Color(0xff4500);

    // Initialize Positions
    const r = 2.0; // Radius
    for (let i = 0; i < particlesCount; i++) {
        // Sphere (Random reflection style distribution)
        const phi = Math.acos(-1 + (2 * i) / particlesCount);
        const theta = Math.sqrt(particlesCount * Math.PI) * phi;

        spherePositions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
        spherePositions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        spherePositions[i * 3 + 2] = r * Math.cos(phi);

        // Cube (Programming box shape)
        const cubeSize = 2.5;
        // Random point on cube surface
        const face = Math.floor(Math.random() * 6);
        let cx, cy, cz;
        const u = (Math.random() - 0.5) * cubeSize;
        const v = (Math.random() - 0.5) * cubeSize;
        const half = cubeSize / 2;

        switch (face) {
            case 0: cx = half; cy = u; cz = v; break;
            case 1: cx = -half; cy = u; cz = v; break;
            case 2: cx = u; cy = half; cz = v; break;
            case 3: cx = u; cy = -half; cz = v; break;
            case 4: cx = u; cy = v; cz = half; break;
            case 5: cx = u; cy = v; cz = -half; break;
        }
        cubePositions[i * 3] = cx;
        cubePositions[i * 3 + 1] = cy;
        cubePositions[i * 3 + 2] = cz;

        // Start at Sphere
        positions[i * 3] = spherePositions[i * 3];
        positions[i * 3 + 1] = spherePositions[i * 3 + 1];
        positions[i * 3 + 2] = spherePositions[i * 3 + 2];

        colors[i * 3] = colorWhite.r;
        colors[i * 3 + 1] = colorWhite.g;
        colors[i * 3 + 2] = colorWhite.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.05, // Slightly bigger particles
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending // Mirror/Light effect
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Interaction Raycaster
    const raycaster = new THREE.Raycaster();
    // Hit mesh slightly larger than max shape
    const hitGeometry = new THREE.SphereGeometry(2.5, 16, 16);
    const hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeometry, hitMaterial);
    scene.add(hitMesh);

    const mouse = new THREE.Vector2(-100, -100);

    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;
    });

    container.addEventListener('mouseleave', () => {
        mouse.x = -100;
        mouse.y = -100;
    });

    // Animate
    function animate() {
        requestAnimationFrame(animate);

        particles.rotation.y += 0.01; // Faster spin
        particles.rotation.z += 0.003;
        hitMesh.rotation.copy(particles.rotation);

        // Interaction
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(hitMesh);
        const isHovered = intersects.length > 0;

        const posAttr = geometry.attributes.position;
        const colAttr = geometry.attributes.color;

        const targetColor = isHovered ? colorOrange : colorWhite;

        // Get intersection point for cutting effect
        let intersectionPoint = null;
        if (isHovered && intersects.length > 0) {
            intersectionPoint = intersects[0].point;
        }

        // Morph Logic
        for (let i = 0; i < particlesCount; i++) {
            let tx, ty, tz;

            if (isHovered) {
                // Morph to Cube
                tx = cubePositions[i * 3];
                ty = cubePositions[i * 3 + 1];
                tz = cubePositions[i * 3 + 2];

                // Add "cutting through" spread effect
                if (intersectionPoint) {
                    const particleWorldPos = new THREE.Vector3(tx, ty, tz);
                    particleWorldPos.applyMatrix4(particles.matrixWorld);

                    const distToIntersection = particleWorldPos.distanceTo(intersectionPoint);
                    const spreadRadius = 1.5; // Balanced radius

                    if (distToIntersection < spreadRadius) {
                        // Push particles away from intersection point
                        const spreadFactor = (1 - distToIntersection / spreadRadius) * 1.1; // Moderate push
                        const direction = new THREE.Vector3(tx, ty, tz).sub(
                            new THREE.Vector3(
                                intersectionPoint.x,
                                intersectionPoint.y,
                                intersectionPoint.z
                            )
                        ).normalize();

                        tx += direction.x * spreadFactor;
                        ty += direction.y * spreadFactor;
                        tz += direction.z * spreadFactor;
                    }
                }
            } else {
                // Morph to Sphere
                tx = spherePositions[i * 3];
                ty = spherePositions[i * 3 + 1];
                tz = spherePositions[i * 3 + 2];
            }

            // Lerp Position (Smooth transition)
            posAttr.setX(i, THREE.MathUtils.lerp(posAttr.getX(i), tx, 0.08));
            posAttr.setY(i, THREE.MathUtils.lerp(posAttr.getY(i), ty, 0.08));
            posAttr.setZ(i, THREE.MathUtils.lerp(posAttr.getZ(i), tz, 0.08));

            // Lerp Color
            colAttr.setXYZ(i,
                THREE.MathUtils.lerp(colAttr.getX(i), targetColor.r, 0.1),
                THREE.MathUtils.lerp(colAttr.getY(i), targetColor.g, 0.1),
                THREE.MathUtils.lerp(colAttr.getZ(i), targetColor.b, 0.1)
            );
        }

        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        if (!container.clientWidth) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// AI Creation - From Chaos to Everything
function initBrainAnimation() {
    const container = document.getElementById('brain-container');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    camera.position.set(0, 0, 5);

    // Optimized particle count for smooth performance
    const particleCount = 2000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    // Morph targets for different shapes
    const chaosPos = new Float32Array(particleCount * 3);
    const shapePositions = [];

    const colorCyan = new THREE.Color(0x00ffff);
    const colorMagenta = new THREE.Color(0xff00ff);
    const colorYellow = new THREE.Color(0xffff00);
    const colorWhite = new THREE.Color(0xffffff);

    // Initialize chaos (scattered particles)
    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1 + Math.random() * 3;
        const height = (Math.random() - 0.5) * 6;

        chaosPos[i * 3] = Math.cos(angle) * radius;
        chaosPos[i * 3 + 1] = height;
        chaosPos[i * 3 + 2] = Math.sin(angle) * radius;

        positions[i * 3] = chaosPos[i * 3];
        positions[i * 3 + 1] = chaosPos[i * 3 + 1];
        positions[i * 3 + 2] = chaosPos[i * 3 + 2];

        colors[i * 3] = 1;
        colors[i * 3 + 1] = 1;
        colors[i * 3 + 2] = 1;
    }

    // Create multiple shape targets
    // Shape 1: Sphere
    const spherePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / particleCount);
        const theta = Math.sqrt(particleCount * Math.PI) * phi;
        const r = 1.5;
        spherePos[i * 3] = r * Math.cos(theta) * Math.sin(phi);
        spherePos[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        spherePos[i * 3 + 2] = r * Math.cos(phi);
    }
    shapePositions.push(spherePos);

    // Shape 2: Cube
    const cubePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const side = i % 6;
        const t = (i / particleCount) * 6 - side;
        const u = t % 1;
        const v = Math.floor(t * 20) / 20;
        const size = 1.5;

        if (side === 0) { cubePos[i * 3] = size; cubePos[i * 3 + 1] = (u - 0.5) * 2 * size; cubePos[i * 3 + 2] = (v - 0.5) * 2 * size; }
        else if (side === 1) { cubePos[i * 3] = -size; cubePos[i * 3 + 1] = (u - 0.5) * 2 * size; cubePos[i * 3 + 2] = (v - 0.5) * 2 * size; }
        else if (side === 2) { cubePos[i * 3] = (u - 0.5) * 2 * size; cubePos[i * 3 + 1] = size; cubePos[i * 3 + 2] = (v - 0.5) * 2 * size; }
        else if (side === 3) { cubePos[i * 3] = (u - 0.5) * 2 * size; cubePos[i * 3 + 1] = -size; cubePos[i * 3 + 2] = (v - 0.5) * 2 * size; }
        else if (side === 4) { cubePos[i * 3] = (u - 0.5) * 2 * size; cubePos[i * 3 + 1] = (v - 0.5) * 2 * size; cubePos[i * 3 + 2] = size; }
        else { cubePos[i * 3] = (u - 0.5) * 2 * size; cubePos[i * 3 + 1] = (v - 0.5) * 2 * size; cubePos[i * 3 + 2] = -size; }
    }
    shapePositions.push(cubePos);

    // Shape 3: Torus
    const torusPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const u = (i / particleCount) * Math.PI * 2;
        const v = ((i * 7) % particleCount) / particleCount * Math.PI * 2;
        const R = 1.2;
        const r = 0.5;
        torusPos[i * 3] = (R + r * Math.cos(v)) * Math.cos(u);
        torusPos[i * 3 + 1] = (R + r * Math.cos(v)) * Math.sin(u);
        torusPos[i * 3 + 2] = r * Math.sin(v);
    }
    shapePositions.push(torusPos);

    // Shape 4: DNA Helix
    const helixPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const t = (i / particleCount) * Math.PI * 8;
        const strand = i % 2;
        const r = 0.8;
        helixPos[i * 3] = r * Math.cos(t + strand * Math.PI);
        helixPos[i * 3 + 1] = (i / particleCount - 0.5) * 4;
        helixPos[i * 3 + 2] = r * Math.sin(t + strand * Math.PI);
    }
    shapePositions.push(helixPos);

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 0.06,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);



    // Interaction
    const raycaster = new THREE.Raycaster();
    const hitGeo = new THREE.SphereGeometry(4, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    scene.add(hitMesh);

    const mouse = new THREE.Vector2(-100, -100);
    container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;
    });

    container.addEventListener('mouseleave', () => {
        mouse.x = -100;
        mouse.y = -100;
    });

    let time = 0;
    let currentShape = 0;
    let shapeTimer = 0;

    function animate() {
        requestAnimationFrame(animate);
        time += 0.016;

        particles.rotation.y += 0.005;
        hitMesh.rotation.copy(particles.rotation);

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(hitMesh);
        const isHovered = intersects.length > 0;

        const posAttr = geometry.attributes.position;
        const colAttr = geometry.attributes.color;


        // Cycle through shapes when hovered
        if (isHovered) {
            shapeTimer += 0.016;
            if (shapeTimer > 3) { // Change shape every 3 seconds
                currentShape = (currentShape + 1) % shapePositions.length;
                shapeTimer = 0;
            }
        }

        const targetPos = isHovered ? shapePositions[currentShape] : chaosPos;
        const morphSpeed = 0.08;

        // Color based on shape
        let targetColor = colorWhite;
        if (isHovered) {
            if (currentShape === 0) targetColor = colorCyan;
            else if (currentShape === 1) targetColor = colorMagenta;
            else if (currentShape === 2) targetColor = colorYellow;
            else targetColor = new THREE.Color(0x00ff88);
        }

        for (let i = 0; i < particleCount; i++) {
            const tx = targetPos[i * 3];
            const ty = targetPos[i * 3 + 1];
            const tz = targetPos[i * 3 + 2];

            // Get current particle position
            let finalX = tx;
            let finalY = ty;
            let finalZ = tz;

            // Mouse disturbance effect
            if (isHovered) {
                // Convert mouse to 3D space
                const mouseX = mouse.x * 2.5;
                const mouseY = -mouse.y * 2.5;

                // Calculate distance from particle to mouse cursor
                const dx = posAttr.getX(i) - mouseX;
                const dy = posAttr.getY(i) - mouseY;
                const dz = posAttr.getZ(i);
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

                // Disturb particles within radius (increased for more noticeable effect)
                const disturbRadius = 2.0;
                if (distance < disturbRadius) {
                    const force = (1 - distance / disturbRadius) * 0.8;
                    finalX += (dx / distance) * force;
                    finalY += (dy / distance) * force;
                    finalZ += (dz / distance) * force * 0.5;
                }
            }

            posAttr.setX(i, THREE.MathUtils.lerp(posAttr.getX(i), finalX, morphSpeed));
            posAttr.setY(i, THREE.MathUtils.lerp(posAttr.getY(i), finalY, morphSpeed));
            posAttr.setZ(i, THREE.MathUtils.lerp(posAttr.getZ(i), finalZ, morphSpeed));

            colAttr.setXYZ(i,
                THREE.MathUtils.lerp(colAttr.getX(i), targetColor.r, 0.05),
                THREE.MathUtils.lerp(colAttr.getY(i), targetColor.g, 0.05),
                THREE.MathUtils.lerp(colAttr.getZ(i), targetColor.b, 0.05)
            );
        }

        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        if (!container.clientWidth) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// Scroll-Driven Video Logic (Optimized)
function initVideoScroll() {
    const videoObj = document.querySelector('.scroll-video');
    const videoSection = document.querySelector('#video-section');

    if (!videoObj || !videoSection) return;

    // Ensure video is paused so it doesn't fight the scroll
    videoObj.pause();

    // Force GPU acceleration
    videoObj.style.willChange = 'transform';

    let rafId = null;
    let targetTime = 0;

    // Ensure video metadata is loaded to get duration
    const setupScrollTrigger = () => {
        const videoDuration = videoObj.duration;
        if (!isFinite(videoDuration)) return;

        ScrollTrigger.create({
            trigger: "#video-section",
            start: "top top",
            end: "+=500%", // 5x height for scroll distance
            pin: true,
            scrub: true, // No smoothing delay for instant response
            onUpdate: self => {
                // Calculate target time
                targetTime = videoDuration * self.progress;

                // Toggle Overlay Title near end
                const title = document.querySelector('.video-overlay-title');
                if (title) {
                    if (self.progress > 0.9) {
                        title.classList.add('visible');
                    } else {
                        title.classList.remove('visible');
                    }
                }

                // Use RAF to throttle video updates
                if (!rafId && !window.isSkippingAnimation) {
                    rafId = requestAnimationFrame(updateVideoTime);
                }
            }
        });
    };

    function updateVideoTime() {
        rafId = null;

        // Only update if difference is significant (prevents micro-updates)
        const timeDiff = Math.abs(videoObj.currentTime - targetTime);
        if (timeDiff > 0.05 && isFinite(targetTime)) {
            videoObj.currentTime = targetTime;
        }
    }

    if (videoObj.readyState >= 1) {
        setupScrollTrigger();
    } else {
        videoObj.addEventListener('loadedmetadata', setupScrollTrigger);
    }
}

// Particle-Based Social Media Icons
function initParticleIcons() {
    const icons = {
        'instagram-icon': createInstagramPath(),
        'spotify-icon': createSpotifyPath(),
        'phone-icon': createPhonePath(),
        'email-icon': createEmailPath(),
        'team-icon-1': createTeamLogoPath(),
        'team-icon-2': createTeamLogoPath()
    };

    Object.keys(icons).forEach(iconId => {
        const container = document.getElementById(iconId);
        if (!container) return;

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '80');
        svg.setAttribute('height', '80');
        svg.setAttribute('viewBox', '0 0 80 80');
        svg.style.overflow = 'visible';

        const particles = [];
        const pathData = icons[iconId];
        const points = samplePathPoints(pathData, 200); // Increased density for sharper look

        points.forEach((point, i) => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', point.x);
            circle.setAttribute('cy', point.y);
            circle.setAttribute('r', '1.2');
            circle.setAttribute('fill', '#ffffff');
            circle.style.transition = 'fill 0.3s ease';
            svg.appendChild(circle);
            particles.push(circle);
        });

        container.appendChild(svg);

        // Hover effect
        container.addEventListener('mouseenter', () => {
            particles.forEach(circle => {
                circle.setAttribute('fill', '#ffaa00'); // Yellow-orange
            });
        });

        container.addEventListener('mouseleave', () => {
            particles.forEach(circle => {
                circle.setAttribute('fill', '#ffffff');
            });
        });

        // Click events for icons
        if (iconId === 'email-icon') {
            container.style.cursor = 'pointer';
            container.addEventListener('click', (e) => {
                e.preventDefault();
                openEmailModal();
            });
        }
        if (iconId === 'phone-icon') {
            container.style.cursor = 'pointer';
            container.addEventListener('click', (e) => {
                e.preventDefault();
                openPhoneModal();
            });
        }
    });
}

// Helper function to sample points along an SVG path
function samplePathPoints(pathData, numPoints) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    svg.appendChild(path);
    document.body.appendChild(svg);

    const points = [];
    const length = path.getTotalLength();

    for (let i = 0; i < numPoints; i++) {
        const point = path.getPointAtLength((length * i) / numPoints);
        points.push({ x: point.x, y: point.y });
    }

    document.body.removeChild(svg);
    return points;
}

// Icon Path Generators
function createInstagramPath() {
    // Instagram camera icon
    return `M 25 15 
            L 55 15 
            Q 65 15 65 25 
            L 65 55 
            Q 65 65 55 65 
            L 25 65 
            Q 15 65 15 55 
            L 15 25 
            Q 15 15 25 15 
            M 40 30 
            A 10 10 0 1 1 40 50 
            A 10 10 0 1 1 40 30 
            M 56 24 
            A 2 2 0 1 1 56 28 
            A 2 2 0 1 1 56 24`;
}

function createSpotifyPath() {
    // Spotify icon (straight orientation matching official logo)
    return `M 40 10 
            A 30 30 0 1 1 40 70 
            A 30 30 0 1 1 40 10 
            M 22 35 
            Q 40 28 58 35 
            M 25 45 
            Q 40 38 55 45 
            M 28 55 
            Q 40 48 52 55`;
}

function createTeamLogoPath() {
    // Custom "IJ" Brand Logo (Minimalist within circle)
    return `M 40 10 
            A 30 30 0 1 1 40 70 
            A 30 30 0 1 1 40 10 
            M 30 25 
            L 38 25 
            M 34 25 
            L 34 50 
            Q 34 55 28 55 
            M 45 25 
            L 53 25 
            M 49 25 
            L 49 55`;
}

function createPhonePath() {
    // Phone icon
    return `M 30 15 
            Q 28 15 28 17 
            L 28 63 
            Q 28 65 30 65 
            L 50 65 
            Q 52 65 52 63 
            L 52 17 
            Q 52 15 50 15 
            Z 
            M 35 20 
            L 45 20 
            M 40 58 
            A 2 2 0 1 1 40 62 
            A 2 2 0 1 1 40 58`;
}

function createEmailPath() {
    // Email envelope
    return `M 15 25 
            L 65 25 
            L 65 55 
            L 15 55 
            Z 
            M 15 25 
            L 40 45 
            L 65 25`;
}

// Email Modal Logic
function initEmailModal() {
    const modal = document.getElementById('email-modal');
    const closeBtn = modal.querySelector('.close-modal');
    const sendBtn = document.getElementById('send-email-btn');

    // Make openEmailModal global so the icon click can find it
    window.openEmailModal = () => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    };

    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    sendBtn.addEventListener('click', () => {
        const name = document.getElementById('sender-name').value;
        const reason = document.getElementById('contact-reason').value;
        const senderEmail = document.getElementById('sender-email').value;

        if (!name || !reason || !senderEmail) {
            alert('Please fill in all fields.');
            return;
        }

        // Construct Mailto Link
        const recipient = 'isajahanzaib@gmail.com';
        const subject = `Inquiry from ${name}`;
        const body = `Hello Isa,\n\nMy name is ${name}. I would like to work with you regarding ${reason}.\n\nBest regards,\n${name}\nEmail: ${senderEmail}`;

        window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        // Feedback
        sendBtn.textContent = 'Opening Mail App...';
        setTimeout(() => {
            sendBtn.textContent = 'Message Sent!';
            setTimeout(() => {
                closeModal();
                sendBtn.textContent = 'Send Message';
                // Clear fields
                document.getElementById('sender-name').value = '';
                document.getElementById('contact-reason').value = '';
                document.getElementById('sender-email').value = '';
            }, 2000);
        }, 1000);
    });
}

// Phone Modal Logic
function initPhoneModal() {
    const modal = document.getElementById('phone-modal');
    const closeBtn = modal.querySelector('.close-modal');
    const copyBtn = document.getElementById('copy-phone-btn');
    const callBtn = document.getElementById('call-phone-btn');
    const feedback = document.getElementById('copy-feedback');
    const phoneNumber = '+xx (xxx) xxx-xxxx'; // Replace with your actual number

    window.openPhoneModal = () => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        feedback.classList.remove('show');
    };

    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(phoneNumber).then(() => {
            feedback.classList.add('show');
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
                feedback.classList.remove('show');
                copyBtn.textContent = 'Copy Number';
            }, 2000);
        });
    });

    callBtn.addEventListener('click', () => {
        window.location.href = `tel:${phoneNumber.replace(/\D/g, '')}`;
    });
}

// Initialize Everything
document.addEventListener('DOMContentLoaded', () => {
    // Define global flag for skipping animation
    window.isSkippingAnimation = false;

    initBrainAnimation();
    initVideoScroll();
    initSmoothScrolling();
    initNavTagline();
    initSpotlightHover();
    initLightbox();
    initProgrammingParticles();
    initSphereAnimation();
    initParticleIcons(); // Add particle icons
    initEmailModal(); // Initialize email modal
    initPhoneModal(); // Initialize phone modal
    initScrollToTop(); // Initialize scroll to top button
});

// Scroll to Top Logic
function initScrollToTop() {
    const btn = document.getElementById('scroll-top-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

