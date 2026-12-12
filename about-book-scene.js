import * as THREE from './assets/vendor/three.module.js';

// Spine colors and thicknesses are visual approximations for these editions.
const bindings = {
  'everyday-things.webp': ['#e3b517', '#25221b', .24],
  'this-means-this.webp': ['#dfdedb', '#3c3b3b', .20],
  'pattern-language.webp': ['#cdb277', '#3c3223', .36],
  'miyazakiworld.webp': ['#43a5c3', '#101e22', .28],
  'emotional-design.webp': ['#292c29', '#f5f3e7', .24],
  'microinteractions.webp': ['#706694', '#fff9f0', .20],
};

const offsets = [0, 2.17, 3.65, 5.66, 7.45];
const angles = [0, 38, 40, 36, 33];
const scales = [1, 1.09, 1.05, .99, .96];
const { lerp, degToRad } = THREE.MathUtils;

export async function createBookScene(books) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfffaf3, 0x867e72, 2.4));
  const light = new THREE.DirectionalLight(0xfff5e7, 1.65);
  light.position.set(-4, 6, 5);
  scene.add(light);
  const bounce = new THREE.DirectionalLight(0xf2f4ff, .55);
  bounce.position.set(6, 1, 3);
  scene.add(bounce);

  const camera = new THREE.PerspectiveCamera(19, 1, .1, 60);
  camera.position.set(0, .24, 11.6);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();

  function makeTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  function paperTexture() {
    return makeTexture(192, 1024, (ctx, w, h) => {
      ctx.fillStyle = '#e6e0d2';
      ctx.fillRect(0, 0, w, h);
      for (let x = 1; x < w; x += 2) {
        const shade = 154 + Math.floor(75 * ((Math.sin(x * 13.13) + 1) / 2));
        ctx.fillStyle = 'rgba(' + shade + ',' + (shade - 7) + ',' + (shade - 17) + ',.38)';
        ctx.fillRect(x, 0, .65, h);
      }
      const bevel = ctx.createLinearGradient(0, 0, w, 0);
      bevel.addColorStop(0, '#75624c72');
      bevel.addColorStop(.12, '#ffffff00');
      bevel.addColorStop(.76, '#ffffff00');
      bevel.addColorStop(1, '#5c554e55');
      ctx.fillStyle = bevel;
      ctx.fillRect(0, 0, w, h);
    });
  }

  function spineTexture(label, author, color, ink) {
    return makeTexture(144, 1080, (ctx, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, w, h);
      ctx.translate(w / 2, 67);
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = ink;
      ctx.textBaseline = 'middle';
      ctx.font = '600 31px Arial';
      ctx.fillText(label, 0, 0, 730);
      ctx.font = '600 24px Arial';
      ctx.fillText(author, 758, 0, 185);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const hinge = ctx.createLinearGradient(0, 0, w, 0);
      hinge.addColorStop(0, '#332a2d57');
      hinge.addColorStop(.13, '#fff6');
      hinge.addColorStop(.29, '#ffffff00');
      hinge.addColorStop(.86, '#ffffff00');
      hinge.addColorStop(1, '#30251c77');
      ctx.fillStyle = hinge;
      ctx.fillRect(0, 0, w, h);
    });
  }

  function coverTexture(image) {
    return makeTexture(image.width, image.height, (ctx, w, h) => {
      ctx.drawImage(image, 0, 0);
      const fold = ctx.createLinearGradient(0, 0, w * .06, 0);
      fold.addColorStop(0, '#17161c48');
      fold.addColorStop(.23, '#ffffff33');
      fold.addColorStop(.42, '#22202320');
      fold.addColorStop(1, '#22202300');
      ctx.fillStyle = fold;
      ctx.fillRect(0, 0, w, h);
    });
  }

  const paper = new THREE.MeshBasicMaterial({map: paperTexture(), color: 0xe9e6df});
  const topPaperMap = paper.map.clone();
  topPaperMap.center.set(.5, .5);
  topPaperMap.rotation = Math.PI / 2;
  topPaperMap.needsUpdate = true;
  const topPaper = new THREE.MeshBasicMaterial({map: topPaperMap});
  const shadowMap = makeTexture(256, 96, (ctx, w, h) => {
    ctx.scale(1, h / w);
    const glow = ctx.createRadialGradient(w / 2, w / 2, 5, w / 2, w / 2, w / 2);
    glow.addColorStop(0, '#31282276');
    glow.addColorStop(.42, '#31282243');
    glow.addColorStop(1, '#31282200');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, w);
  });
  const shadowMat = new THREE.MeshBasicMaterial({map: shadowMap, transparent: true, depthWrite: false});
  const materials = await Promise.all(books.map(async book => {
    const { title, author, cover } = book;
    const [color, ink, depth] = bindings[cover.split('/').pop()] ?? [book.color ?? '#ded8ca', '#25221b', .24];
    const image = new Image();
    image.src = cover;
    await image.decode();
    const front = new THREE.MeshBasicMaterial({map: coverTexture(image)});
    const spine = new THREE.MeshBasicMaterial({map: spineTexture(title.toUpperCase(), author.toUpperCase(), color, ink)});
    const board = new THREE.MeshStandardMaterial({color, roughness: .8});
    const width = 2.5 * image.width / image.height;
    return {front, spine, board, width, depth};
  }));

  function bookMesh(material) {
    const {front, spine, board, width, depth} = material;
    const group = new THREE.Group();
    const hardcover = depth >= .28;
    const panel = hardcover ? .025 : .013;
    const margin = hardcover ? .038 : .015;
    const addBox = (size, placement, sides) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(...size), sides);
      box.position.set(...placement);
      group.add(box);
    };
    addBox([width - margin, 2.5 - margin * 2, depth], [-margin / 2, 0, 0], [paper, board, topPaper, topPaper, board, board]);
    addBox([width, 2.5, panel], [0, 0, depth / 2 + panel / 2], [board, board, board, board, front, board]);
    addBox([width, 2.5, panel], [0, 0, -depth / 2 - panel / 2], board);
    addBox([panel * 1.3, 2.5, depth + panel * 2], [-width / 2 + panel / 3, 0, 0], [board, spine, board, board, board, board]);
    scene.add(group);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.47, .30), shadowMat);
    scene.add(shadow);
    return {group, shadow, width, depth};
  }

  const instances = Array.from({ length: books.length * 3 }, (_, index) =>
    bookMesh(materials[index % books.length]));
  const point = new THREE.Vector3();

  function resize(width, height) {
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function render(focus, measure = false) {
    const nearest = new Map();
    for (const [index, book] of instances.entries()) {
      const slot = index - focus;
      const distance = Math.abs(slot);
      const visible = distance < 4;
      book.group.visible = book.shadow.visible = visible;
      if (!visible) continue;
      const band = Math.floor(distance);
      const fraction = distance - band;
      const side = Math.sign(slot);
      const scale = lerp(scales[band], scales[band + 1], fraction);
      const x = side * lerp(offsets[band], offsets[band + 1], fraction);
      const y = -.03 - Math.min(distance, 1) * .015;
      const z = -.22 * distance;
      book.group.position.set(x, y, z);
      book.group.rotation.y = degToRad(-side * lerp(angles[band], angles[band + 1], fraction));
      book.group.scale.setScalar(scale);
      book.shadow.position.set(x + .045, y - 1.25 * scale - .035, z - .24);
      book.shadow.scale.x = 1.04 - Math.min(distance, 3) * .12;

      if (measure) {
        const id = index % books.length;
        if (!nearest.has(id) || distance < nearest.get(id).distance) {
          book.group.updateMatrixWorld();
          const corners = [
            [-book.width / 2, -1.25], [-book.width / 2, 1.25],
            [book.width / 2, -1.25], [book.width / 2, 1.25],
          ].map(([left, top]) => {
            point.set(left, top, book.depth / 2).applyMatrix4(book.group.matrixWorld).project(camera);
            return [(point.x + 1) * 50, (1 - point.y) * 50];
          });
          nearest.set(id, {
            slot,
            distance,
            left: Math.max(0, Math.min(...corners.map(p => p[0]))),
            right: Math.min(100, Math.max(...corners.map(p => p[0]))),
            top: Math.max(0, Math.min(...corners.map(p => p[1]))),
            bottom: Math.min(100, Math.max(...corners.map(p => p[1]))),
          });
        }
      }
    }
    renderer.render(scene, camera);
    return nearest;
  }

  return { canvas: renderer.domElement, resize, render };
}
