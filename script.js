import * as THREE from 'three';

// ==========================================
// 1. تنظیمات اصلی منظومه شمسی
// ==========================================

const container = document.getElementById('solar-system');

if (!container) {
    throw new Error('Solar system container not found!');
}

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    2000
);

camera.position.set(0, 115, 245);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

container.appendChild(renderer.domElement);

// ==========================================
// 2. نورپردازی
// ==========================================

scene.add(new THREE.AmbientLight(0xffffff, 0.35));

const sunLight = new THREE.PointLight(0xffffff, 500, 1000);

sunLight.position.set(0, 0, 0);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);

scene.add(sunLight);

// ==========================================
// 3. بارگذاری تصاویر اجرام آسمانی
// ==========================================

const textureLoader = new THREE.TextureLoader();

const textureFiles = {
    mercury: './textures/mercury.jpg',
    venus: './textures/venus.jpg',
    earth: './textures/earth.jpg',
    mars: './textures/mars.jpg',
    jupiter: './textures/jupiter.jpg',
    saturn: './textures/saturn.jpg',
    uranus: './textures/uranus.jpg',
    neptune: './textures/neptune.jpg',
    moon: './textures/moon.jpg'
};

const textures = {};

Object.entries(textureFiles).forEach(([name, path]) => {
    textures[name] = textureLoader.load(
        path,
        () => console.log(name + ' texture loaded'),
        undefined,
        () => console.error('Texture failed to load:', path)
    );

    textures[name].colorSpace = THREE.SRGBColorSpace;
});

// ==========================================
// 4. پس زمینه ستاره ای
// ==========================================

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

// ==========================================
// 5. خورشید
// ==========================================

const sun = new THREE.Mesh(
    new THREE.SphereGeometry(12, 64, 64),
    new THREE.MeshBasicMaterial({
        color: 0xffaa22
    })
);

sun.userData.isSun = true;
scene.add(sun);

const glow = new THREE.Mesh(
    new THREE.SphereGeometry(15, 32, 32),
    new THREE.MeshBasicMaterial({
        color: 0xff7700,
        transparent: true,
        opacity: 0.13
    })
);

scene.add(glow);

// ==========================================
// 6. کمربند سیارکی
// ==========================================

const asteroidBelt = new THREE.Group();
scene.add(asteroidBelt);

const ASTEROID_COUNT = 2500;
const BELT_INNER_RADIUS = 57;
const BELT_OUTER_RADIUS = 65;

const asteroidGeometry = new THREE.IcosahedronGeometry(1, 0);

const asteroidMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0,
    flatShading: true
});

const asteroidMesh = new THREE.InstancedMesh(
    asteroidGeometry,
    asteroidMaterial,
    ASTEROID_COUNT
);

asteroidMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);

const asteroidColors = [
    new THREE.Color(0x77736d),
    new THREE.Color(0x938577),
    new THREE.Color(0x5e5c5a),
    new THREE.Color(0xa18b72),
    new THREE.Color(0x70665d),
    new THREE.Color(0x897d70),
    new THREE.Color(0x655b52)
];

const asteroidDummy = new THREE.Object3D();

for (let i = 0; i < ASTEROID_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2;

    const radius =
        BELT_INNER_RADIUS +
        Math.random() * (BELT_OUTER_RADIUS - BELT_INNER_RADIUS);

    const height = (Math.random() - 0.5) * 3.2;
    const size = 0.12 + Math.random() * 0.34;

    asteroidDummy.position.set(
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius
    );

    asteroidDummy.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
    );

    asteroidDummy.scale.set(
        size * (0.7 + Math.random() * 0.8),
        size * (0.6 + Math.random() * 0.7),
        size * (0.7 + Math.random() * 0.8)
    );

    asteroidDummy.updateMatrix();
    asteroidMesh.setMatrixAt(i, asteroidDummy.matrix);

    const color = asteroidColors[
        Math.floor(Math.random() * asteroidColors.length)
    ];

    asteroidMesh.setColorAt(i, color);
}

asteroidMesh.instanceMatrix.needsUpdate = true;

if (asteroidMesh.instanceColor) {
    asteroidMesh.instanceColor.needsUpdate = true;
}

asteroidMesh.castShadow = false;
asteroidMesh.receiveShadow = false;

asteroidBelt.add(asteroidMesh);

const beltGuideGeometry = new THREE.RingGeometry(
    BELT_INNER_RADIUS,
    BELT_OUTER_RADIUS,
    180
);

const beltGuideMaterial = new THREE.MeshBasicMaterial({
    color: 0x9b866f,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false
});

const beltGuide = new THREE.Mesh(
    beltGuideGeometry,
    beltGuideMaterial
);

beltGuide.rotation.x = -Math.PI / 2;
asteroidBelt.add(beltGuide);

console.log('🪨 Asteroid Belt created:', ASTEROID_COUNT);

// ==========================================
// 7. بانک اطلاعاتی علمی سیاره ها
// ==========================================

const planetsData = [
    {
        name: 'عطارد',
        texture: 'mercury',
        symbol: '☿',
        color: 0xaaa9a5,
        size: 2,
        orbit: 19,
        speed: 0.85,
        diameter: '4,879 کیلومتر',
        diameterValue: 4879,
        distance: '57.9 میلیون کیلومتر',
        distanceValue: 57.9,
        year: '88 روز زمینی',
        temperature: 'حدود 167 درجه سانتی‌گراد',
        gravity: '3.7 m/s²',
        moons: 'بدون قمر طبیعی',
        rotation: '58.6 روز زمینی',
        atmosphere: 'جو بسیار رقیق از اکسیژن، سدیم، هیدروژن و هلیوم',
        composition: 'هسته فلزی بزرگ و لایه‌های سنگی',
        type: 'سیاره سنگی',
        description: 'کوچک‌ترین سیاره منظومه شمسی و نزدیک‌ترین سیاره به خورشید است.',
        fact: 'یک سال عطارد فقط 88 روز زمینی طول می‌کشد.'
    },
    {
        name: 'زهره',
        texture: 'venus',
        symbol: '♀',
        color: 0xe6b66e,
        size: 3.2,
        orbit: 29,
        speed: 0.62,
        diameter: '12,104 کیلومتر',
        diameterValue: 12104,
        distance: '108.2 میلیون کیلومتر',
        distanceValue: 108.2,
        year: '225 روز زمینی',
        temperature: 'حدود 464 درجه سانتی‌گراد',
        gravity: '8.87 m/s²',
        moons: 'بدون قمر طبیعی',
        rotation: '243 روز زمینی',
        atmosphere: 'جو بسیار غلیظ و عمدتاً متشکل از دی‌اکسید کربن',
        composition: 'ساختار سنگی و فلزی',
        type: 'سیاره سنگی',
        description: 'داغ‌ترین سیاره منظومه شمسی است.',
        fact: 'زهره به دلیل اثر گلخانه‌ای شدید، حتی از عطارد هم گرم‌تر است!'
    },
    {
        name: 'زمین',
        texture: 'earth',
        symbol: '🌍',
        color: 0x258cff,
        size: 3.5,
        orbit: 40,
        speed: 0.5,
        diameter: '12,742 کیلومتر',
        diameterValue: 12742,
        distance: '149.6 میلیون کیلومتر',
        distanceValue: 149.6,
        year: '365.25 روز',
        temperature: 'میانگین حدود 15 درجه سانتی‌گراد',
        gravity: '9.81 m/s²',
        moons: 'یک قمر طبیعی به نام ماه',
        rotation: 'حدود 24 ساعت',
        atmosphere: 'حدود 78 درصد نیتروژن و 21 درصد اکسیژن',
        composition: 'پوسته سنگی، گوشته و هسته فلزی',
        type: 'سیاره سنگی',
        description: 'سیاره آبی و تنها جهان شناخته‌شده دارای حیات است.',
        fact: 'حدود 71 درصد سطح زمین با آب پوشیده شده است.'
    },
    {
        name: 'مریخ',
        texture: 'mars',
        symbol: '🔴',
        color: 0xd65c38,
        size: 2.8,
        orbit: 51,
        speed: 0.4,
        diameter: '6,779 کیلومتر',
        diameterValue: 6779,
        distance: '227.9 میلیون کیلومتر',
        distanceValue: 227.9,
        year: '687 روز زمینی',
        temperature: 'میانگین حدود منفی 65 درجه سانتی‌گراد',
        gravity: '3.71 m/s²',
        moons: 'دو قمر به نام‌های فوبوس و دیموس',
        rotation: 'حدود 24 ساعت و 37 دقیقه',
        atmosphere: 'جو رقیق و عمدتاً دی‌اکسید کربنی',
        composition: 'سنگ‌ها، مواد معدنی و اکسید آهن',
        type: 'سیاره سنگی',
        description: 'سیاره سرخ با کوه‌ها، دره‌ها و آثار رودخانه‌های باستانی.',
        fact: 'کوه المپوس در مریخ یکی از بزرگ‌ترین آتشفشان‌های شناخته‌شده منظومه شمسی است.'
    },
    {
        name: 'مشتری',
        texture: 'jupiter',
        symbol: '♃',
        color: 0xd8ad7b,
        size: 7,
        orbit: 69,
        speed: 0.22,
        diameter: '139,820 کیلومتر',
        diameterValue: 139820,
        distance: '778.6 میلیون کیلومتر',
        distanceValue: 778.6,
        year: '11.86 سال زمینی',
        temperature: 'حدود منفی 110 درجه سانتی‌گراد در بخش بالایی ابرها',
        gravity: '24.79 m/s²',
        moons: 'بیش از 90 قمر شناخته‌شده',
        rotation: 'حدود 9 ساعت و 56 دقیقه',
        atmosphere: 'هیدروژن و هلیوم',
        composition: 'عمدتاً هیدروژن و هلیوم با بخش داخلی متراکم',
        type: 'غول گازی',
        description: 'بزرگ‌ترین سیاره منظومه شمسی است.',
        fact: 'لکه سرخ بزرگ مشتری یک توفان عظیم است که قرن‌ها مشاهده شده است.'
    },
    {
        name: 'زحل',
        texture: 'saturn',
        symbol: '🪐',
        color: 0xd9c08b,
        size: 6,
        orbit: 88,
        speed: 0.16,
        diameter: '116,460 کیلومتر',
        diameterValue: 116460,
        distance: '1.43 میلیارد کیلومتر',
        distanceValue: 1430,
        year: '29.4 سال زمینی',
        temperature: 'حدود منفی 140 درجه سانتی‌گراد در بخش بالایی ابرها',
        gravity: '10.44 m/s²',
        moons: 'بیش از 140 قمر شناخته‌شده',
        rotation: 'حدود 10.7 ساعت',
        atmosphere: 'هیدروژن و هلیوم',
        composition: 'عمدتاً گازهای هیدروژن و هلیوم',
        type: 'غول گازی',
        description: 'غول گازی معروف با حلقه‌های بسیار زیبا.',
        fact: 'چگالی متوسط زحل از چگالی آب کمتر است.'
    },
    {
        name: 'اورانوس',
        texture: 'uranus',
        symbol: '♅',
        color: 0x74d9dc,
        size: 4.5,
        orbit: 107,
        speed: 0.11,
        diameter: '50,724 کیلومتر',
        diameterValue: 50724,
        distance: '2.87 میلیارد کیلومتر',
        distanceValue: 2870,
        year: '84 سال زمینی',
        temperature: 'حدود منفی 195 درجه سانتی‌گراد',
        gravity: '8.69 m/s²',
        moons: '28 قمر شناخته‌شده',
        rotation: 'حدود 17 ساعت و 14 دقیقه',
        atmosphere: 'هیدروژن، هلیوم و مقداری متان',
        composition: 'آب، آمونیاک، متان و مواد سنگی',
        type: 'غول یخی',
        description: 'غول یخی با محور چرخش بسیار مایل.',
        fact: 'اورانوس تقریباً به پهلو می‌چرخد و فصل‌های بسیار طولانی دارد.'
    },
    {
        name: 'نپتون',
        texture: 'neptune',
        symbol: '♆',
        color: 0x355ce8,
        size: 4.4,
        orbit: 126,
        speed: 0.085,
        diameter: '49,244 کیلومتر',
        diameterValue: 49244,
        distance: '4.50 میلیارد کیلومتر',
        distanceValue: 4500,
        year: '165 سال زمینی',
        temperature: 'حدود منفی 200 درجه سانتی‌گراد',
        gravity: '11.15 m/s²',
        moons: '16 قمر شناخته‌شده',
        rotation: 'حدود 16 ساعت',
        atmosphere: 'هیدروژن، هلیوم و متان',
        composition: 'مواد یخی مانند آب، آمونیاک و متان',
        type: 'غول یخی',
        description: 'دورترین سیاره منظومه شمسی از خورشید.',
        fact: 'نپتون بادهایی با سرعت بسیار زیاد دارد.'
    }
];

// ==========================================
// 8. اطلاعات خورشید، ماه و کمربند سیارکی
// ==========================================

const sunData = {
    name: 'خورشید',
    symbol: '☀',
    diameter: '1,392,700 کیلومتر',
    distance: 'مرکز منظومه شمسی',
    year: '-',
    temperature: 'حدود 5,500 درجه سانتی‌گراد در سطح مرئی',
    gravity: '274 m/s²',
    moons: 'قمر ندارد',
    rotation: 'حدود 25 تا 35 روز',
    atmosphere: 'لایه‌های گازی بسیار داغ',
    composition: 'عمدتاً هیدروژن و هلیوم',
    type: 'ستاره',
    description: 'ستاره مرکزی منظومه شمسی و منبع اصلی نور و انرژی آن.',
    fact: 'نور خورشید تقریباً 8 دقیقه و 20 ثانیه طول می‌کشد تا به زمین برسد.'
};

const moonData = {
    name: 'ماه',
    symbol: '🌕',
    diameter: '3,474 کیلومتر',
    distance: '384,400 کیلومتر از زمین',
    year: 'حدود 27.3 روز برای گردش به دور زمین',
    temperature: 'تقریباً از منفی 173 تا مثبت 127 درجه سانتی‌گراد',
    gravity: '1.62 m/s²',
    moons: 'قمر طبیعی زمین',
    rotation: 'حدود 27.3 روز',
    atmosphere: 'لایه‌ای بسیار رقیق به نام اگزوسفر',
    composition: 'سنگ‌ها، مواد معدنی و هسته‌ای کوچک',
    type: 'قمر طبیعی',
    description: 'ماه تنها قمر طبیعی زمین است و در آسمان شب ما دیده می‌شود.',
    fact: 'ماه تقریباً همیشه یک سمت خود را به زمین نشان می‌دهد؛ چون زمان چرخش محوری و گردش مداری آن تقریباً برابر است.'
};

const asteroidBeltData = {
    name: 'کمربند سیارکی',
    symbol: '🪨',
    diameter: 'اندازه سیارک‌ها بسیار متفاوت است',
    distance: 'حدود 2.1 تا 3.3 واحد نجومی از خورشید',
    year: 'متغیر؛ بسته به مدار هر سیارک',
    temperature: 'بسیار سرد و وابسته به فاصله از خورشید',
    gravity: 'بسیار ضعیف و وابسته به جرم هر سیارک',
    moons: 'قمر طبیعی ندارد',
    rotation: 'هر سیارک چرخش مخصوص خود را دارد',
    atmosphere: 'فاقد جو یکپارچه',
    composition: 'سنگ، فلز و مواد کربنی',
    type: 'ناحیه‌ای از اجرام کوچک منظومه شمسی',
    description: 'کمربند سیارکی ناحیه‌ای میان مدار مریخ و مشتری است که تعداد زیادی سیارک در آن به دور خورشید می‌گردند.',
    fact: 'سرس، بزرگ‌ترین جرم شناخته‌شده کمربند سیارکی، در دسته سیاره‌های کوتوله قرار دارد.'
};

// ==========================================
// 9. ساخت سیاره ها
// ==========================================

const planets = [];

planetsData.forEach((data, index) => {
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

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

    const geometry = new THREE.SphereGeometry(
        data.size,
        64,
        64
    );

    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures[data.texture],
        roughness: 0.85,
        metalness: 0.02
    });

    const planet = new THREE.Mesh(geometry, material);

    planet.castShadow = true;
    planet.receiveShadow = true;

    planet.position.x = data.orbit;
    planet.userData.index = index;

    orbitGroup.add(planet);

    if (data.name === 'زحل') {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(7.5, 11, 96),
            new THREE.MeshStandardMaterial({
                color: 0xd9c08b,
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

// ==========================================
// 10. اضافه کردن ماه به زمین
// ==========================================

const earthObject = planets.find(
    item => item.data.name === 'زمین'
);

let moon = null;
let moonGroup = null;

if (earthObject) {
    moonGroup = new THREE.Group();

    earthObject.group.add(moonGroup);
    moonGroup.position.copy(earthObject.mesh.position);

    const moonOrbitGeometry = new THREE.BufferGeometry();
    const moonOrbitPoints = [];

    const moonOrbitRadius = 9;

    for (let i = 0; i <= 120; i++) {
        const angle = (i / 120) * Math.PI * 2;

        moonOrbitPoints.push(
            Math.cos(angle) * moonOrbitRadius,
            0,
            Math.sin(angle) * moonOrbitRadius
        );
    }

    moonOrbitGeometry.setFromPoints(moonOrbitPoints);

    const moonOrbitLine = new THREE.LineLoop(
        moonOrbitGeometry,
        new THREE.LineBasicMaterial({
            color: 0xaabbdc,
            transparent: true,
            opacity: 0.55
        })
    );

    moonGroup.add(moonOrbitLine);

    const moonGeometry = new THREE.SphereGeometry(
        0.95,
        48,
        48
    );

    const moonMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.moon,
        roughness: 1,
        metalness: 0
    });

    moon = new THREE.Mesh(moonGeometry, moonMaterial);

    moon.position.set(moonOrbitRadius, 0, 0);
    moon.userData.isMoon = true;

    moon.castShadow = true;
    moon.receiveShadow = true;

    moonGroup.add(moon);
}
// ==========================================
// 11. انتخاب و نمایش اطلاعات اجرام آسمانی
// ==========================================

let selectedCelestial = sunData;

const aiChat = document.getElementById('ai-chat');
const aiInput = document.getElementById('ai-input');
const aiSend = document.getElementById('ai-send');

function selectPlanet(data) {
    selectedCelestial = data;

    const fields = {
        'planet-name': data.name,
        'planet-symbol': data.symbol,
        'planet-description': data.description,
        'planet-diameter': data.diameter,
        'planet-distance': data.distance,
        'planet-year': data.year,
        'planet-temperature': data.temperature,
        'planet-gravity': data.gravity,
        'planet-moons': data.moons,
        'planet-rotation': data.rotation,
        'planet-type': data.type,
        'planet-atmosphere': data.atmosphere,
        'planet-composition': data.composition,
        'planet-fact': data.fact
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value || '-';
        }
    });

    if (aiChat) {
        addAiMessage(
            `${data.symbol} ${data.name} انتخاب شد!\n\n${data.description}\n\nمی‌توانی درباره ویژگی‌های این جرم آسمانی از من سؤال کنی.`
        );
    }
}

// ==========================================
// 12. سیستم پرواز اول شخص فضاپیما
// ==========================================

let flightMode = false;
let pointerLocked = false;

let flightYaw = 0;
let flightPitch = 0;

let flightSpeed = 35;
let currentFlightSpeed = 0;

const flightKeys = {};

const flightDirection = new THREE.Vector3();
const flightRight = new THREE.Vector3();
const flightMove = new THREE.Vector3();

const savedCameraPosition = new THREE.Vector3();
const savedCameraQuaternion = new THREE.Quaternion();

const flightButton = document.createElement('button');

flightButton.id = 'flight-mode-button';
flightButton.textContent = '🚀 ورود به حالت پرواز';

Object.assign(flightButton.style, {
    position: 'fixed',
    top: '18px',
    right: '18px',
    zIndex: '9999',
    padding: '13px 20px',
    border: '1px solid rgba(75, 190, 255, 0.6)',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #075985, #123b80)',
    color: 'white',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 0 20px rgba(0, 170, 255, 0.25)',
    fontFamily: 'inherit'
});

document.body.appendChild(flightButton);

// پنل اطلاعات پرواز
const flightHUD = document.createElement('div');

flightHUD.id = 'flight-hud';

Object.assign(flightHUD.style, {
    display: 'none',
    position: 'fixed',
    inset: '0',
    zIndex: '9998',
    pointerEvents: 'none',
    color: '#bdeeff',
    fontFamily: 'Arial, sans-serif'
});

// اطلاعات بالای صفحه
const flightInfo = document.createElement('div');

Object.assign(flightInfo.style, {
    position: 'absolute',
    top: '22px',
    left: '22px',
    padding: '14px 18px',
    background: 'rgba(2, 12, 32, 0.78)',
    border: '1px solid rgba(70, 190, 255, 0.35)',
    borderRadius: '12px',
    lineHeight: '2',
    fontSize: '13px',
    backdropFilter: 'blur(10px)'
});

flightInfo.innerHTML = `
    <div style="font-size:15px;font-weight:bold;color:#6ee7ff">
        SPACE EXPLORER
    </div>
    <div id="flight-speed">سرعت: 0</div>
    <div id="flight-altitude">ارتفاع: 0</div>
    <div id="flight-position">موقعیت: 0, 0, 0</div>
`;

// نشانه وسط صفحه
const flightCrosshair = document.createElement('div');

Object.assign(flightCrosshair.style, {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '24px',
    height: '24px',
    border: '1px solid rgba(100, 230, 255, 0.8)',
    borderRadius: '50%',
    boxShadow: '0 0 12px rgba(0, 200, 255, 0.5)'
});

flightCrosshair.innerHTML = `
    <div style="
        position:absolute;
        width:4px;
        height:4px;
        background:#8beaff;
        border-radius:50%;
        top:9px;
        left:9px;
    "></div>
`;

// راهنمای کنترل ها
const flightHelp = document.createElement('div');

Object.assign(flightHelp.style, {
    position: 'absolute',
    bottom: '22px',
    left: '22px',
    padding: '13px 17px',
    background: 'rgba(2, 12, 32, 0.78)',
    border: '1px solid rgba(70, 190, 255, 0.35)',
    borderRadius: '12px',
    fontSize: '12px',
    lineHeight: '2',
    backdropFilter: 'blur(10px)'
});

flightHelp.innerHTML = `
    <strong style="color:#6ee7ff">کنترل فضاپیما</strong><br>
    W / S : حرکت جلو و عقب<br>
    A / D : حرکت چپ و راست<br>
    SPACE / SHIFT : بالا و پایین<br>
    حرکت ماوس : تغییر جهت دید<br>
    ESC : خروج از پرواز
`;

// دکمه خروج
const exitFlightButton = document.createElement('button');

exitFlightButton.textContent = '✕ خروج از پرواز';

Object.assign(exitFlightButton.style, {
    position: 'absolute',
    bottom: '22px',
    right: '22px',
    padding: '12px 18px',
    background: '#7f1d1d',
    color: 'white',
    border: '1px solid #ef4444',
    borderRadius: '10px',
    cursor: 'pointer',
    pointerEvents: 'auto',
    fontWeight: 'bold'
});

flightHUD.append(
    flightInfo,
    flightCrosshair,
    flightHelp,
    exitFlightButton
);

document.body.appendChild(flightHUD);

// ==========================================
// 13. ورود به حالت پرواز
// ==========================================

function enterFlightMode() {
    if (flightMode) return;

    flightMode = true;

    savedCameraPosition.copy(camera.position);
    savedCameraQuaternion.copy(camera.quaternion);

    // شروع پرواز از نزدیکی منظومه
    camera.position.set(0, 15, 190);

    flightYaw = 0;
    flightPitch = 0;

    camera.rotation.set(0, 0, 0);
    camera.lookAt(0, 0, 0);

    flightButton.style.display = 'none';
    flightHUD.style.display = 'block';

    renderer.domElement.style.cursor = 'none';

    renderer.domElement.requestPointerLock();
}

// ==========================================
// 14. خروج از حالت پرواز
// ==========================================

function exitFlightMode() {
    if (!flightMode) return;

    flightMode = false;
    pointerLocked = false;

    camera.position.copy(savedCameraPosition);
    camera.quaternion.copy(savedCameraQuaternion);

    flightHUD.style.display = 'none';
    flightButton.style.display = 'block';

    renderer.domElement.style.cursor = 'default';

    Object.keys(flightKeys).forEach(key => {
        flightKeys[key] = false;
    });

    if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
    }
}

flightButton.addEventListener('click', enterFlightMode);
exitFlightButton.addEventListener('click', exitFlightMode);

// ==========================================
// 15. کنترل ماوس
// ==========================================

document.addEventListener('pointerlockchange', () => {
    pointerLocked =
        document.pointerLockElement === renderer.domElement;

    if (!pointerLocked && flightMode) {
        exitFlightMode();
    }
});

document.addEventListener('mousemove', event => {
    if (!flightMode || !pointerLocked) return;

    const sensitivity = 0.002;

    flightYaw -= event.movementX * sensitivity;
    flightPitch -= event.movementY * sensitivity;

    const limit = Math.PI / 2 - 0.05;

    flightPitch = Math.max(
        -limit,
        Math.min(limit, flightPitch)
    );
});

// ==========================================
// 16. کنترل صفحه کلید
// ==========================================

document.addEventListener('keydown', event => {
    if (!flightMode) return;

    const key = event.key.toLowerCase();

    if (
        key === ' ' ||
        key === 'shift' ||
        key === 'w' ||
        key === 'a' ||
        key === 's' ||
        key === 'd'
    ) {
        event.preventDefault();
    }

    flightKeys[key] = true;
});

document.addEventListener('keyup', event => {
    flightKeys[event.key.toLowerCase()] = false;
});

// ==========================================
// 17. حرکت فضاپیما
// ==========================================


function updateSpacecraft(delta) {
    if (!flightMode) return;

    // جهت دید دوربین
    flightDirection.set(
        -Math.sin(flightYaw) * Math.cos(flightPitch),
        Math.sin(flightPitch),
        -Math.cos(flightYaw) * Math.cos(flightPitch)
    ).normalize();

    camera.lookAt(
        camera.position.clone().add(flightDirection)
    );

    // جهت راست
    flightRight.crossVectors(
        flightDirection,
        camera.up
    ).normalize();

    flightMove.set(0, 0, 0);

    // جلو و عقب
    if (flightKeys['w'] || flightKeys['arrowup']) {
        flightMove.add(flightDirection);
    }

    if (flightKeys['s'] || flightKeys['arrowdown']) {
        flightMove.sub(flightDirection);
    }

    // چپ و راست
    if (flightKeys['d'] || flightKeys['arrowright']) {
        flightMove.add(flightRight);
    }

    if (flightKeys['a'] || flightKeys['arrowleft']) {
        flightMove.sub(flightRight);
    }

    // بالا و پایین
    if (flightKeys[' '] || flightKeys['space']) {
        flightMove.y += 1;
    }

    if (flightKeys['shift']) {
        flightMove.y -= 1;
    }

    if (flightMove.lengthSq() > 0) {
        flightMove.normalize();

        currentFlightSpeed = THREE.MathUtils.lerp(
            currentFlightSpeed,
            flightSpeed,
            Math.min(delta * 5, 1)
        );

        camera.position.addScaledVector(
            flightMove,
            currentFlightSpeed * delta
        );
    } else {
        currentFlightSpeed = THREE.MathUtils.lerp(
            currentFlightSpeed,
            0,
            Math.min(delta * 3, 1)
        );
    }

    // نمایش اطلاعات پرواز
    const speedElement = document.getElementById('flight-speed');
    const altitudeElement = document.getElementById('flight-altitude');
    const positionElement = document.getElementById('flight-position');

    if (speedElement) {
        speedElement.textContent =
            `سرعت: ${currentFlightSpeed.toFixed(1)} واحد بر ثانیه`;
    }

    if (altitudeElement) {
        altitudeElement.textContent =
            `ارتفاع: ${camera.position.y.toFixed(1)}`;
    }

    if (positionElement) {
        positionElement.textContent =
            `موقعیت: ${camera.position.x.toFixed(1)}, ${camera.position.y.toFixed(1)}, ${camera.position.z.toFixed(1)}`;
    }
}


// ==========================================
// 18. انتخاب اجرام آسمانی با کلیک
// ==========================================

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('pointerdown', event => {
    if (flightMode) return;

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const objects = [
        sun,
        ...planets.map(p => p.mesh)
    ];

    if (moon) {
        objects.push(moon);
    }

    const hits = raycaster.intersectObjects(objects);

    if (hits.length > 0) {
        const selectedObject = hits[0].object;

        if (selectedObject.userData.isMoon) {
            selectPlanet(moonData);
        } else if (selectedObject.userData.isSun) {
            selectPlanet(sunData);
        } else {
            const index = selectedObject.userData.index;
            selectPlanet(planetsData[index]);
        }
    }
});

// ==========================================
// 19. ASTRO AI 2.1
// ==========================================

function addAiMessage(message, type = 'ai') {
    if (!aiChat) return;

    const element = document.createElement('div');

    element.className =
        type === 'user' ? 'user-message' : 'ai-message';

    element.textContent = message;

    aiChat.appendChild(element);
    aiChat.scrollTop = aiChat.scrollHeight;
}

function addSuggestions() {
    if (!aiChat) return;

    const oldSuggestions = aiChat.querySelector('.ai-suggestions');

    if (oldSuggestions) {
        oldSuggestions.remove();
    }

    const suggestions = [
        'بزرگ‌ترین سیاره کدام است؟',
        'چرا زهره داغ‌ترین سیاره است؟',
        'ماه چند روز طول می‌کشد دور زمین بچرخد؟',
        'کمربند سیارکی چیست؟',
        'تفاوت زمین و نپتون چیست؟'
    ];

    const wrapper = document.createElement('div');
    wrapper.className = 'ai-suggestions';

    suggestions.forEach(question => {
        const button = document.createElement('button');

        button.textContent = question;
        button.className = 'suggestion-button';

        button.addEventListener('click', () => {
            if (!aiInput) return;

            aiInput.value = question;
            processAiQuestion();
        });

        wrapper.appendChild(button);
    });

    aiChat.appendChild(wrapper);
    aiChat.scrollTop = aiChat.scrollHeight;
}

function normalizeText(text) {
    return text
        .toLowerCase()
        .replace(/[يى]/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/ۀ/g, 'ه')
        .replace(/\u200c/g, ' ')
        .replace(/[؟?!.,،؛:]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function findPlanetInQuestion(question) {
    const q = normalizeText(question);

    const aliases = {
        'عطارد': ['عطارد', 'تیر'],
        'زهره': ['زهره', 'ناهید'],
        'زمین': ['زمین', 'کره زمین'],
        'مریخ': ['مریخ', 'بهرام'],
        'مشتری': ['مشتری', 'برجیس'],
        'زحل': ['زحل', 'کیوان'],
        'اورانوس': ['اورانوس'],
        'نپتون': ['نپتون'],
        'ماه': ['ماه', 'قمر زمین'],
        'خورشید': ['خورشید', 'آفتاب']
    };

    if (
        q.includes('ماه') &&
        (q.includes('زمین') || q.includes('قمر') || q.includes('ماه چیست'))
    ) {
        return moonData;
    }

    for (const planet of planetsData) {
        const words = aliases[planet.name] || [planet.name];

        if (words.some(word => q.includes(normalizeText(word)))) {
            return planet;
        }
    }

    if (
        q.includes('کمربند سیارکی') ||
        q.includes('سیارک') ||
        q.includes('سرس')
    ) {
        return asteroidBeltData;
    }

    if (q.includes('خورشید') || q.includes('آفتاب')) {
        return sunData;
    }

    if (
        q.includes('ماه') &&
        !q.includes('ماهانه') &&
        !q.includes('ماهیت')
    ) {
        return moonData;
    }

    return null;
}

function detectIntent(question) {
    const q = normalizeText(question);

    if (q.includes('قطر') || q.includes('اندازه') || q.includes('بزرگی')) {
        return 'diameter';
    }

    if (q.includes('فاصله') || q.includes('دورتر') || q.includes('نزدیکتر')) {
        return 'distance';
    }

    if (
        q.includes('دما') ||
        q.includes('گرما') ||
        q.includes('سرد') ||
        q.includes('حرارت') ||
        q.includes('داغ')
    ) {
        return 'temperature';
    }

    if (q.includes('قمر') || q.includes('ماه') || q.includes('اقمار')) {
        return 'moons';
    }

    if (q.includes('گرانش') || q.includes('جاذبه') || q.includes('وزن')) {
        return 'gravity';
    }

    if (q.includes('جو') || q.includes('اتمسفر') || q.includes('هوا')) {
        return 'atmosphere';
    }

    if (q.includes('ترکیب') || q.includes('ساختار') || q.includes('جنس')) {
        return 'composition';
    }

    if (q.includes('سال') || q.includes('گردش') || q.includes('مدار')) {
        return 'year';
    }

    if (q.includes('چرخش') || q.includes('شبانه روز') || q.includes('شب و روز')) {
        return 'rotation';
    }

    if (q.includes('نوع') || q.includes('سنگی') || q.includes('گازی') || q.includes('یخی')) {
        return 'type';
    }

    if (q.includes('ویژگی') || q.includes('جالب') || q.includes('عجیب') || q.includes('دانستنی')) {
        return 'fact';
    }

    if (
        q.includes('درباره') ||
        q.includes('معرفی') ||
        q.includes('اطلاعات') ||
        q.includes('چیست') ||
        q.includes('کیست')
    ) {
        return 'all';
    }

    return 'general';
}

function answerAboutPlanet(question, planet) {
    const intent = detectIntent(question);

    const answers = {
        diameter: `قطر ${planet.name} حدود ${planet.diameter} است.`,
        distance: `فاصله ${planet.name}: ${planet.distance}.`,
        temperature: `دمای ${planet.name}: ${planet.temperature}.`,
        moons: `${planet.name}: ${planet.moons}.`,
        gravity: `شتاب گرانش ${planet.name} حدود ${planet.gravity} است.`,
        atmosphere: `اتمسفر ${planet.name}: ${planet.atmosphere}.`,
        composition: `ترکیبات ${planet.name}: ${planet.composition}.`,
        year: `مدت گردش ${planet.name}: ${planet.year}.`,
        rotation: `مدت چرخش محوری ${planet.name}: ${planet.rotation}.`,
        type: `${planet.name} در دسته ${planet.type} قرار می‌گیرد.`,
        fact: `🔭 دانستنی جالب درباره ${planet.name}:\n${planet.fact}`,
        all:
`${planet.symbol} معرفی ${planet.name}

${planet.description}

قطر: ${planet.diameter}
فاصله: ${planet.distance}
مدت گردش: ${planet.year}
دما: ${planet.temperature}
گرانش: ${planet.gravity}
قمرها: ${planet.moons}
چرخش محوری: ${planet.rotation}

اتمسفر:
${planet.atmosphere}

ترکیبات:
${planet.composition}

نوع:
${planet.type}

دانستنی:
${planet.fact}`
    };

    return answers[intent] ||
        `درباره ${planet.name}:\n${planet.description}\n\nمی‌توانی درباره قطر، دما، قمرها، گرانش، اتمسفر، ترکیبات و گردش آن سؤال کنی.`;
}

// ==========================================
// 20. مقایسه سیاره ها
// ==========================================

function comparePlanets(question) {
    const q = normalizeText(question);

    const mentioned = planetsData.filter(planet =>
        q.includes(normalizeText(planet.name))
    );

    if (mentioned.length < 2) return null;

    const first = mentioned[0];
    const second = mentioned[1];

    if (q.includes('بزرگ') || q.includes('قطر') || q.includes('اندازه')) {
        const winner =
            first.diameterValue > second.diameterValue
                ? first
                : second;

        return `${winner.name} از نظر قطر بزرگ‌تر است.\n\nقطر ${first.name}: ${first.diameter}\nقطر ${second.name}: ${second.diameter}`;
    }

    if (q.includes('نزدیک') || q.includes('دور') || q.includes('فاصله')) {
        const closer =
            first.distanceValue < second.distanceValue
                ? first
                : second;

        return `${closer.name} به خورشید نزدیک‌تر است.\n\nفاصله ${first.name}: ${first.distance}\nفاصله ${second.name}: ${second.distance}`;
    }

    if (q.includes('سرعت')) {
        const faster =
            first.speed > second.speed
                ? first
                : second;

        return `در مدل نمایشی ما، ${faster.name} سرعت مداری بیشتری دارد.`;
    }

    return `${first.name} و ${second.name} هر دو از سیاره‌های منظومه شمسی هستند.\n\n${first.name}: ${first.description}\n\n${second.name}: ${second.description}`;
}

// ==========================================
// 21. پاسخ به سؤالات عمومی نجومی
// ==========================================

function getGeneralAnswer(question) {
    const q = normalizeText(question);

    if (q.includes('سلام') || q.includes('درود') || q.includes('خوبی')) {
        return 'سلام کاوشگر! 🚀\nمن ASTRO AI هستم. آماده‌ام درباره فضا، سیاره‌ها و کهکشان‌ها با هم کاوش کنیم!';
    }

    if (q.includes('ممنون') || q.includes('مرسی') || q.includes('سپاس')) {
        return 'خواهش می‌کنم کاوشگر! 🌌 هر سؤال نجومی دیگری داشتی بپرس.';
    }

    if (q.includes('کمربند سیارکی') || q.includes('سیارک') || q.includes('asteroid')) {
        return `🪨 کمربند سیارکی چیست؟

کمربند سیارکی منطقه‌ای میان مدار مریخ و مشتری است که تعداد بسیار زیادی سیارک در آن به دور خورشید حرکت می‌کنند.

🔹 موقعیت: بین مریخ و مشتری
🔹 ترکیبات: سنگ، فلز و مواد کربنی
🔹 بزرگ‌ترین جرم: سرس

در مدل سه‌بعدی ما، ${ASTEROID_COUNT} سیارک برای نمایش این منطقه ساخته شده‌اند.

نکته جالب: فاصله بین سیارک‌ها بسیار زیاد است و کمربند مانند یک دیوار سنگی متراکم نیست!`;
    }

    if (q.includes('چند سیاره') || q.includes('تعداد سیاره')) {
        return 'منظومه شمسی ۸ سیاره دارد:\n۱. عطارد\n۲. زهره\n۳. زمین\n۴. مریخ\n۵. مشتری\n۶. زحل\n۷. اورانوس\n۸. نپتون';
    }

    if (q.includes('بزرگترین') || q.includes('بزرگ ترین')) {
        return 'بزرگ‌ترین سیاره منظومه شمسی مشتری است. قطر آن حدود ۱۳۹٬۸۲۰ کیلومتر است.';
    }

    if (q.includes('کوچکترین') || q.includes('کوچک ترین')) {
        return 'کوچک‌ترین سیاره منظومه شمسی عطارد است.';
    }

    if (q.includes('داغترین') || q.includes('داغ ترین')) {
        return 'زهره داغ‌ترین سیاره منظومه شمسی است. جو غلیظ دی‌اکسید کربنی آن باعث اثر گلخانه‌ای شدیدی می‌شود.';
    }

    if (q.includes('سردترین') || q.includes('سرد ترین')) {
        return 'اورانوس از نظر دمای ثبت‌شده در جو، سردترین سیاره منظومه شمسی محسوب می‌شود.';
    }

    if (q.includes('حلقه')) {
        return 'زحل معروف‌ترین و چشمگیرترین حلقه‌های منظومه شمسی را دارد. مشتری، اورانوس و نپتون نیز دارای حلقه هستند.';
    }

    if (q.includes('سیاه چاله') || q.includes('سیاهچاله')) {
        return 'سیاه‌چاله ناحیه‌ای از فضاست که گرانش بسیار قدرتمندی دارد. مرز آن افق رویداد نامیده می‌شود.';
    }

    if (q.includes('راه شیری') || q.includes('کهکشان')) {
        return 'راه شیری کهکشانی مارپیچی است که منظومه شمسی ما در آن قرار دارد. این کهکشان شامل میلیاردها ستاره است.';
    }

    if (q.includes('انفجار بزرگ') || q.includes('بیگ بنگ') || q.includes('مهبانگ')) {
        return 'مدل مهبانگ توضیح می‌دهد که جهان حدود ۱۳.۸ میلیارد سال پیش از حالتی بسیار داغ و چگال شروع به انبساط کرد.';
    }

    if (q.includes('ماه') && (q.includes('زمین') || q.includes('قمر'))) {
        return 'ماه قمر طبیعی زمین است. نور ماه از خودش تولید نمی‌شود؛ بلکه نور خورشید را بازتاب می‌دهد.';
    }

    if (q.includes('خورشید')) {
        return 'خورشید ستاره‌ای در مرکز منظومه شمسی است. انرژی آن از فرایند همجوشی هسته‌ای در هسته خورشید تأمین می‌شود.';
    }

    if (q.includes('فضا') && (q.includes('سیاه') || q.includes('تاریک'))) {
        return 'فضا تقریباً خلأ است و برخلاف جو زمین، نور را به شکل گسترده در همه جهت‌ها پراکنده نمی‌کند. به همین دلیل آسمان فضا سیاه دیده می‌شود.';
    }

    if (q.includes('گرانش')) {
        return 'گرانش نیروی جاذبه میان اجسام دارای جرم است. همین پدیده باعث می‌شود سیاره‌ها در مدار خود به دور خورشید حرکت کنند.';
    }

    if (q.includes('نور') && q.includes('سرعت')) {
        return 'سرعت نور در خلأ تقریباً 299,792 کیلومتر بر ثانیه است. نور خورشید حدود 8 دقیقه و 20 ثانیه طول می‌کشد تا به زمین برسد.';
    }

    if (q.includes('فضاپیما') || q.includes('کاوشگر فضایی')) {
        return 'فضاپیماها برای مطالعه فضا طراحی می‌شوند. برخی به مدار زمین می‌روند و برخی برای بررسی سیاره‌ها و اجرام دوردست فرستاده می‌شوند.';
    }

    if (q.includes('زندگی') || q.includes('حیات')) {
        return 'زمین تنها مکانی است که تاکنون وجود حیات در آن به‌طور قطعی تأیید شده است. دانشمندان در حال بررسی امکان وجود شرایط مناسب برای حیات در مریخ و قمرهایی مانند اروپا هستند.';
    }

    if (q.includes('فضا چیست') || q.includes('فضا یعنی')) {
        return 'فضا گستره بزرگی است که سیاره‌ها، ستاره‌ها، کهکشان‌ها، سحابی‌ها و دیگر اجرام آسمانی در آن قرار دارند.';
    }

    return null;
}

// ==========================================
// 22. پردازش هوشمند سؤال
// ==========================================

function processAiQuestion() {
    if (!aiInput || !aiChat) return;

    const question = aiInput.value.trim();

    if (!question) return;

    addAiMessage(question, 'user');

    aiInput.value = '';

    let answer = comparePlanets(question);

    if (!answer) {
        answer = getGeneralAnswer(question);
    }

    if (!answer) {
        const mentionedPlanet = findPlanetInQuestion(question);

        if (mentionedPlanet) {
            answer = answerAboutPlanet(question, mentionedPlanet);
        } else {
            answer = answerAboutPlanet(question, selectedCelestial);
        }
    }

    setTimeout(() => {
        addAiMessage(answer);
        addSuggestions();
    }, 350);
}

if (aiSend && aiInput) {
    aiSend.addEventListener('click', processAiQuestion);

    aiInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            processAiQuestion();
        }
    });
}

// ==========================================
// 23. کنترل سرعت
// ==========================================

let speedMultiplier = 1;
let paused = false;

const speedInput = document.getElementById('speed');
const speedValue = document.getElementById('speed-value');

if (speedInput && speedValue) {
    speedInput.addEventListener('input', () => {
        speedMultiplier = Number(speedInput.value);
        speedValue.textContent = speedMultiplier.toFixed(1) + 'x';
    });
}

// ==========================================
// 24. توقف و ادامه حرکت
// ==========================================

const pauseButton = document.getElementById('pause-btn');

if (pauseButton) {
    pauseButton.addEventListener('click', () => {
        paused = !paused;

        pauseButton.textContent = paused
            ? '▶ ادامه حرکت'
            : '⏸ توقف حرکت';
    });
}

// ==========================================
// 25. بازنشانی منظومه
// ==========================================

const resetButton = document.getElementById('reset-btn');

if (resetButton) {
    resetButton.addEventListener('click', () => {
        speedMultiplier = 1;

        if (speedInput) {
            speedInput.value = 1;
        }

        if (speedValue) {
            speedValue.textContent = '1.0x';
        }

        paused = false;

        if (pauseButton) {
            pauseButton.textContent = '⏸ توقف حرکت';
        }

        planets.forEach(item => {
            item.group.rotation.y = 0;
            item.mesh.rotation.y = 0;
        });

        if (moonGroup) {
            moonGroup.rotation.y = 0;
        }

        if (moon) {
            moon.rotation.y = 0;
        }

        asteroidBelt.rotation.y = 0;
        sun.rotation.y = 0;
        stars.rotation.y = 0;

        selectPlanet(sunData);
    });
}

// ==========================================
// 26. انیمیشن منظومه شمسی و فضاپیما
// ==========================================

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

        if (moonGroup) {
            moonGroup.rotation.y +=
                delta * 0.8 * speedMultiplier;
        }

        if (moon) {
            moon.rotation.y += delta * 0.15;
        }

        asteroidBelt.rotation.y +=
            delta * 0.025 * speedMultiplier;

        stars.rotation.y += delta * 0.002;
    }

    // به روزرسانی پرواز مستقل از توقف انیمیشن منظومه
    updateSpacecraft(delta);

    renderer.render(scene, camera);
}

animate();

// ==========================================
// 27. تغییر اندازه صفحه
// ==========================================

window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );
});

// ==========================================
// 28. پیام آغازین
// ==========================================

selectPlanet(sunData);

console.log('🚀 ASTRO AI 2.1 initialized successfully!');
console.log('🌌 Solar System initialized successfully!');
console.log('🌕 Moon added to Earth successfully!');
console.log('🪨 Asteroid Belt initialized successfully!');
console.log('🛸 First Person Flight System initialized!');