(() => {
  if (document.querySelector('.aurora-scene')) return;
  const scene = document.createElement('div');
  scene.className = 'aurora-scene';
  scene.setAttribute('aria-hidden', 'true');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1000 1000');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.style.cssText = 'width:100%;height:100%;display:block;overflow:hidden';
  for (let i = 0; i < 18; i++) {
    const bird = document.createElementNS(svg.namespaceURI, 'g');
    const x = (40 + i * 137) % 940, y = (70 + i * 193) % 900;
    bird.setAttribute('transform', `translate(${x} ${y})`);
    bird.style.cssText = `opacity:${i % 4 === 0 ? '.19' : '.11'};fill:${i % 5 === 0 ? '#c9a63b' : '#206c50'}`;
    const wing = document.createElementNS(svg.namespaceURI, 'path');
    wing.setAttribute('d', 'M0 0 l-13 -7 5 13 Z M0 0 l16 -10 -6 15 Z');
    wing.style.cssText = `transform-box:fill-box;transform-origin:center;animation:auroraBirdWing ${1.5 + i % 4 * .2}s ease-in-out ${-i * .12}s infinite alternate`;
    bird.append(wing);
    const motion = document.createElementNS(svg.namespaceURI, 'g');
    motion.style.cssText = `animation:auroraBirdDrift ${15 + i % 6 * 2}s ease-in-out ${-i * 1.2}s infinite alternate`;
    motion.append(bird);
    svg.append(motion);
  }
  scene.append(svg);
  document.body.prepend(scene);
  const style = document.createElement('style');
  style.textContent = '@keyframes auroraBirdDrift{to{transform:translate(75px,-110px)}}@keyframes auroraBirdWing{to{transform:scaleY(.48) rotate(7deg)}}@media(prefers-reduced-motion:reduce){.aurora-scene *{animation:none!important}}';
  document.head.append(style);
})();
