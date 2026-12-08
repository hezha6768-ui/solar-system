
import * as THREE from 'three';

// بررسی محل نمایش منظومه
const container = document.getElementById('solar-system');

if (!container) {
    throw new Error('Solar system container not found!');
}

// صحنه و دوربین
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    2000
);

camera.position.set(0, 115, 245);
camera.lookAt(0, 0, 0);

// رندر
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// نورپردازی
scene.add(new THREE.AmbientLight(0xffffff, 1.1));

const sunLight = new THREE.PointLight(0xffffff, 2200, 1000);
scene.add(sunLight);

// بارگذاری تصاویر سیاره ها
const textureLoader = new THREE.TextureLoader();

const textureFiles = {
    mercury: './textures/mercury.jpg',
    venus: './textures/venus.jpg',
    earth: './textures/earth.jpg',
    mars: './textures/mars.jpg',
    jupiter: './textures/jupiter.jpg',
    saturn: './textures/saturn.jpg',
    uranus: './textures/uranus.jpg',
    neptune: './textures/neptune.jpg'
};

const textures = {};

Object.entries(textureFiles).forEach(([name, path]) => {
    textures[name] = textureLoader.load(
        path,
        () => console.log(name + ' texture loaded'),
        undefined,
        () => console.error(name + ' texture failed to load:', path)
    );

    textures[name].colorSpace = THREE.SRGBColorSpace;
});

// پس زمینه ستاره ای
const starGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 1800; i++) {
    starPositions.push(
        (Math.random() - 0.5) * 900,
        (Math.random() - 0.5) * 500,
        (Math.random() - 0.5) * 900
    );
}

starGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.8
    })
);

scene.add(stars);

// خورشید
const sun = new THREE.Mesh(
    new THREE.SphereGeometry(12, 64, 64),
    new THREE.MeshBasicMaterial({
        color: 0xffaa22
    })
);

scene.add(sun);

// درخشش خورشید
const glow = new THREE.Mesh(
    new THREE.SphereGeometry(15, 32, 32),
    new THREE.MeshBasicMaterial({
        color: 0xff7700,
        transparent: true,
        opacity: 0.13
    })
);

scene.add(glow);

// اطلاعات سیاره ها
const planetsData = [
    {
        name: 'عطارد',
        texture: 'mercury',
        symbol: '☿',
        color: 0xaaa9a5,
        size: 2,
        orbit: 19,
        speed: 0.85,
        diameter: '4,879 km',
        distance: '57.9 میلیون km',
        year: '88 روز',
        temperature: '167°C',
        description: 'کوچک‌ترین سیاره و نزدیک‌ترین سیاره به خورشید.'
    },
    {
        name: 'زهره',
        texture: 'venus',
        symbol: '♀',
        color: 0xe6b66e,
        size: 3.2,
        orbit: 29,
        speed: 0.62,
        diameter: '12,104 km',
        distance: '108.2 میلیون km',
        year: '225 روز',
        temperature: '464°C',
        description: 'داغ‌ترین سیاره منظومه شمسی.'
    },
    {
        name: 'زمین',
        texture: 'earth',
        symbol: '🌍',
        color: 0x258cff,
        size: 3.5,
        orbit: 40,
        speed: 0.5,
        diameter: '12,742 km',
        distance: '149.6 میلیون km',
        year: '365 روز',
        temperature: '15°C',
        description: 'سیاره آبی و تنها جهان شناخته‌شده دارای حیات.'
    },
    {
        name: 'مریخ',
        texture: 'mars',
        symbol: '🔴',
        color: 0xd65c38,
        size: 2.8,
        orbit: 51,
        speed: 0.4,
        diameter: '6,779 km',
        distance: '227.9 میلیون km',
        year: '687 روز',
        temperature: '-65°C',
        description: 'سیاره سرخ با کوه‌ها و دره‌های عظیم.'
    },
    {
        name: 'مشتری',
        texture: 'jupiter',
        symbol: '♃',
        color: 0xd8ad7b,
        size: 7,
        orbit: 69,
        speed: 0.22,
        diameter: '139,820 km',
        distance: '778.6 میلیون km',
        year: '11.86 سال',
        temperature: '-110°C',
        description: 'بزرگ‌ترین سیاره منظومه شمسی.'
    },
    {
        name: 'زحل',
        texture: 'saturn',
        symbol: '🪐',
        color: 0xd9c08b,
        size: 6,
        orbit: 88,
        speed: 0.16,
        diameter: '116,460 km',
        distance: '1.43 میلیارد km',
        year: '29.4 سال',
        temperature: '-140°C',
        description: 'غول گازی معروف با حلقه‌های زیبا.'
    },
    {
        name: 'اورانوس',
        texture: 'uranus',
        symbol: '♅',
        color: 0x74d9dc,
        size: 4.5,
        orbit: 107,
        speed: 0.11,
        diameter: '50,724 km',
        distance: '2.87 میلیارد km',
        year: '84 سال',
        temperature: '-195°C',
        description: 'غول یخی با محور چرخش بسیار مایل.'
    },
    {
        name: 'نپتون',
        texture: 'neptune',
        symbol: '♆',
        color: 0x355ce8,
        size: 4.4,
        orbit: 126,
        speed: 0.085,
        diameter: '49,244 km',
        distance: '4.50 میلیارد km',
        year: '165 سال',
        temperature: '-200°C',
        description: 'دورترین سیاره منظومه شمسی.'
    }
];

// ساخت سیاره ها
const planets = [];

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

planetsData.forEach((data, index) => {

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    // مدار سیاره
    const orbitGeometry = new THREE.BufferGeometry();
    const points = [];

    for (let i = 0; i <= 160; i++) {
        const angle = (i / 160) * Math.PI * 2;

        points.push(
            Math.cos(angle) * data.orbit,
            0,
            Math.sin(angle) * data.orbit
        );
    }

    orbitGeometry.setFromPoints(points);

    const orbitLine = new THREE.LineLoop(
        orbitGeometry,
        new THREE.LineBasicMaterial({
            color: 0x52658e,
            transparent: true,
            opacity: 0.4
        })
    );

    scene.add(orbitLine);

    // هندسه سیاره
    const geometry = new THREE.SphereGeometry(
        data.size,
        64,
        64
    );

    // متریال با تصویر واقعی
    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures[data.texture],
        roughness: 0.85,
        metalness: 0.02
    });

    const planet = new THREE.Mesh(geometry, material);

    planet.position.x = data.orbit;
    planet.userData.index = index;

    orbitGroup.add(planet);

    // حلقه زحل
    if (data.name === 'زحل') {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(7.5, 11, 96),
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: textures.saturn,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.85
            })
        );

        ring.rotation.x = Math.PI / 2.4;
        planet.add(ring);
    }

    planets.push({
        mesh: planet,
        group: orbitGroup,
        data: data
    });

});

// نمایش اطلاعات سیاره
function selectPlanet(data) {

    document.getElementById('planet-name').textContent = data.name;
    document.getElementById('planet-symbol').textContent = data.symbol;
    document.getElementById('planet-description').textContent = data.description;
    document.getElementById('planet-diameter').textContent = data.diameter;
    document.getElementById('planet-distance').textContent = data.distance;
    document.getElementById('planet-year').textContent = data.year;
    document.getElementById('planet-temperature').textContent = data.temperature;
}

// انتخاب سیاره با کلیک
renderer.domElement.addEventListener('pointerdown', (event) => {

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const objects = planets.map(p => p.mesh);
    const hits = raycaster.intersectObjects(objects);

    if (hits.length > 0) {
        const index = hits[0].object.userData.index;
        selectPlanet(planetsData[index]);
    }
});

// کنترل سرعت
let speedMultiplier = 1;
let paused = false;

const speedInput = document.getElementById('speed');
const speedValue = document.getElementById('speed-value');

speedInput.addEventListener('input', () => {
    speedMultiplier = Number(speedInput.value);
    speedValue.textContent = speedMultiplier.toFixed(1) + 'x';
});

// توقف و ادامه حرکت
const pauseButton = document.getElementById('pause-btn');

pauseButton.addEventListener('click', () => {

    paused = !paused;

    pauseButton.textContent = paused
        ? '▶ ادامه حرکت'
        : '⏸ توقف حرکت';

});

// بازنشانی
document.getElementById('reset-btn').addEventListener('click', () => {

    speedMultiplier = 1;
    speedInput.value = 1;
    speedValue.textContent = '1x';

    paused = false;
    pauseButton.textContent = '⏸ توقف حرکت';

    selectPlanet({
        name: 'خورشید',
        symbol: '☀',
        description: 'مرکز منظومه شمسی و منبع اصلی نور و انرژی آن',
        diameter: '1,392,700 km',
        distance: '0 km',
        year: '-',
        temperature: '5,500°C'
    });

});

// انیمیشن
const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (!paused) {

        sun.rotation.y += delta * 0.1;

        planets.forEach(item => {

            item.group.rotation.y +=
                delta * item.data.speed * speedMultiplier;

            item.mesh.rotation.y += delta * 0.5;

        });

    }

    renderer.render(scene, camera);
}

animate();

// تغییر اندازه صفحه
window.addEventListener('resize', () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

});
