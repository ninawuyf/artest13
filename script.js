document.addEventListener("DOMContentLoaded", async () => {

  const mindarContainer = document.querySelector(".mindar-container");
  const mindarThree = new window.MINDAR.IMAGE.MindARThree({
      container: mindarContainer,
      imageTargetSrc: "targets.mind",
  });

  const { renderer, scene, camera } = mindarThree;
  const anchor = mindarThree.addAnchor(0);

  // ----------------------------
  // 载入 sprite 图
  // ----------------------------
  const loader = new THREE.TextureLoader();
  const sprite1 = loader.load("sprite_part_1.png");
  const sprite2 = loader.load("sprite_part_2.png");

  // sprite 图参数
  const framesPerSprite = 75;       // 每张 sprite 有 75 帧
  const totalFrames = 150;          // 你总共有 150 帧
  const fps = 30;                   // 动画播放速度

  let currentFrame = 0;
  let currentTexture = sprite1;

  // sprite 的列数（横向帧数）
  const columns = 75;

  // 每帧的 UV 宽度（从整张图裁切）
  const frameWidth = 1 / columns;

  // ----------------------------
  // 创建平面 + 材质
  // ----------------------------
  const planeWidth = 2;
  const planeHeight = 3.55;

  const material = new THREE.MeshBasicMaterial({
      map: sprite1,
      transparent: true,
  });

  const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight);
  const plane = new THREE.Mesh(geometry, material);
  anchor.group.add(plane);

  // ----------------------------
  // 动画逻辑
  // ----------------------------
  let lastTime = 0;

  function updateSpriteFrame(time) {

      if (!lastTime) lastTime = time;
      const delta = time - lastTime;

      if (delta > 1000 / fps) {
          currentFrame++;

          if (currentFrame >= totalFrames) currentFrame = 0;

          // 换 sprite 图
          if (currentFrame < framesPerSprite) {
              currentTexture = sprite1;
          } else {
              currentTexture = sprite2;
          }

          material.map = currentTexture;

          const frameIndex =
              currentFrame < framesPerSprite
                  ? currentFrame
                  : currentFrame - framesPerSprite;

          // 修改 UV 偏移，只显示当前帧
          currentTexture.offset.x = frameIndex * frameWidth;
          currentTexture.repeat.x = frameWidth;
          currentTexture.needsUpdate = true;

          lastTime = time;
      }
  }

  // ----------------------------
  // MindAR start
  // ----------------------------
  anchor.onTargetFound = () => {
      currentFrame = 0;
  };

  await mindarThree.start();

  renderer.setAnimationLoop((time) => {

      // AR 动画更新
      updateSpriteFrame(time);

      plane.lookAt(camera.position); // 让平面永远面向屏幕
      renderer.render(scene, camera);
  });
});
