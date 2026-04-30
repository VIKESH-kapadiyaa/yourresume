import React, { useEffect, useRef } from 'react';

const Lexicon3DScene = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    // Dynamically load Three.js
    const script = document.createElement('script');
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    script.onload = () => initScene();
    document.head.appendChild(script);

    let renderer, scene, camera, mesh, particles;
    let mouseX = 0, mouseY = 0;

    const initScene = () => {
      const THREE = window.THREE;
      if (!THREE) return;
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 5;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      if (mountRef.current) mountRef.current.appendChild(renderer.domElement);

      // Create abstract "AI Core"
      const geometry = new THREE.IcosahedronGeometry(1.5, 0);
      const material = new THREE.MeshPhongMaterial({
        color: 0x18181b,
        wireframe: true,
        emissive: 0x222222,
        specular: 0xffffff,
        shininess: 100
      });
      mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // Add floating particles
      const particlesGeometry = new THREE.BufferGeometry();
      const count = 1500;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 15;
      }
      particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particlesMaterial = new THREE.PointsMaterial({
        size: 0.015,
        color: 0x4f46e5,
        transparent: true,
        opacity: 0.5
      });
      particles = new THREE.Points(particlesGeometry, particlesMaterial);
      scene.add(particles);

      // Lighting
      const light = new THREE.DirectionalLight(0xffffff, 1);
      light.position.set(1, 1, 1).normalize();
      scene.add(light);
      scene.add(new THREE.AmbientLight(0x404040));

      const handleMouseMove = (event) => {
        mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
      };

      window.addEventListener('mousemove', handleMouseMove);
      
      const animate = () => {
        requestAnimationFrame(animate);
        mesh.rotation.x += 0.005;
        mesh.rotation.y += 0.005;
        if (particles) particles.rotation.y += 0.0005;

        // Camera Reactivity
        camera.position.x += (mouseX * 2 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 2 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
      };

      animate();

      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
        if (mountRef.current && renderer.domElement) mountRef.current.removeChild(renderer.domElement);
      };
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0 pointer-events-none opacity-60" />;
};

export default Lexicon3DScene;
