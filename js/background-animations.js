/**
 * @fileoverview Interactive animated background for jewelry website
 * @description Creates floating shapes, sparkle effects, and mouse interactions
 */

class BackgroundAnimations {
     constructor() {
         this.mouseFollower = document.querySelector('.mouse-follower');
         this.sparks = document.querySelectorAll('.sparkle');
         this.shapes = document.querySelectorAll('.floating-shape');

         this.mouseX = 0;
         this.mouseY = 0;
         this.followerX = 0;
         this.followerY = 0;

         this.init();
     }

     init() {
         this.setupMouseTracking();
         this.setupSparkleAnimations();
         this.setupScrollEffects();
         this.setupPerformanceOptimizations();
     }

     /**
      * Track mouse movement for interactive effects
      */
     setupMouseTracking() {
         if (!this.mouseFollower) return;

         document.addEventListener('mousemove', (e) => {
             this.mouseX = e.clientX;
             this.mouseY = e.clientY;

             // Add subtle parallax effect to floating shapes
             this.updateShapePositions(e.clientX, e.clientY);
         });

         // Smooth follower animation
         this.animateMouseFollower();
     }

     /**
      * Animate the mouse follower with smooth easing
      */
     animateMouseFollower() {
         const animate = () => {
             // Smooth easing towards mouse position
             this.followerX += (this.mouseX - this.followerX) * 0.1;
             this.followerY += (this.mouseY - this.followerY) * 0.1;

             if (this.mouseFollower) {
                 this.mouseFollower.style.transform = `translate(${this.followerX - 100}px, ${this.followerY - 100}px)`;
             }

             requestAnimationFrame(animate);
         };
         animate();
     }

     /**
      * Update floating shape positions based on mouse
      */
     updateShapePositions(mouseX, mouseY) {
         const centerX = window.innerWidth / 2;
         const centerY = window.innerHeight / 2;

         this.shapes.forEach((shape, index) => {
             const rect = shape.getBoundingClientRect();
             const shapeCenterX = rect.left + rect.width / 2;
             const shapeCenterY = rect.top + rect.height / 2;

             // Calculate distance from mouse
             const deltaX = mouseX - shapeCenterX;
             const deltaY = mouseY - shapeCenterY;
             const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

             // Apply subtle repulsion effect when mouse is close
             if (distance < 150) {
                 const force = (150 - distance) / 150;
                 const pushX = (deltaX / distance) * force * -2;
                 const pushY = (deltaY / distance) * force * -2;

                 shape.style.transform = `translate(${pushX}px, ${pushY}px)`;
             } else {
                 shape.style.transform = '';
             }
         });
     }

     /**
      * Enhanced sparkle animations with random timing
      */
     setupSparkleAnimations() {
         this.sparks.forEach((sparkle, index) => {
             // Randomize initial animation delay
             sparkle.style.animationDelay = `${Math.random() * 3}s`;

             // Add random movement
             this.addRandomMovement(sparkle, index);
         });
     }

     /**
      * Add subtle random movement to sparkles
      */
     addRandomMovement(element, index) {
         let posX = 0;
         let posY = 0;

         const animate = () => {
             // Subtle random movement
             const deltaTime = Date.now() * 0.001;
             posX = Math.sin(deltaTime * 0.5 + index) * 10;
             posY = Math.cos(deltaTime * 0.3 + index) * 8;

             element.style.transform = `translate(${posX}px, ${posY}px)`;
             requestAnimationFrame(animate);
         };
         animate();
     }

     /**
      * Add scroll-based parallax effects
      */
     setupScrollEffects() {
         let ticking = false;

         const updateScrollEffects = () => {
             const scrolled = window.pageYOffset;
             const rate = scrolled * -0.5;

             // Apply parallax to floating shapes
             this.shapes.forEach((shape, index) => {
                 const speed = 0.3 + (index * 0.1);
                 shape.style.transform = `translateY(${rate * speed}px)`;
             });

             ticking = false;
         };

         window.addEventListener('scroll', () => {
             if (!ticking) {
                 requestAnimationFrame(updateScrollEffects);
                 ticking = true;
             }
         });
     }

     /**
      * Performance optimizations
      */
     setupPerformanceOptimizations() {
         // Reduce animations on mobile devices
         if (window.innerWidth < 768) {
             this.mouseFollower.style.display = 'none';
             return;
         }

         // Pause animations when tab is not visible
         document.addEventListener('visibilitychange', () => {
             if (document.hidden) {
                 this.shapes.forEach(shape => {
                     shape.style.animationPlayState = 'paused';
                 });
                 this.sparks.forEach(sparkle => {
                     sparkle.style.animationPlayState = 'paused';
                 });
             } else {
                 this.shapes.forEach(shape => {
                     shape.style.animationPlayState = 'running';
                 });
                 this.sparks.forEach(sparkle => {
                     sparkle.style.animationPlayState = 'running';
                 });
             }
         });
     }

     /**
      * Add seasonal or time-based effects
      */
     addTimeBasedEffects() {
         const hour = new Date().getHours();
         const body = document.body;

         // Subtle color variations based on time of day
         if (hour >= 6 && hour < 12) {
             // Morning - warmer tones
             body.style.backgroundColor = '#0a1a3f';
         } else if (hour >= 12 && hour < 18) {
             // Afternoon - balanced tones
             body.style.backgroundColor = '#071739';
         } else {
             // Evening/Night - cooler tones with more sparkle
             body.style.backgroundColor = '#05102a';
             this.enhanceSparkles();
         }
     }

     /**
      * Enhance sparkle effects for evening
      */
     enhanceSparkles() {
         this.sparks.forEach(sparkle => {
             sparkle.style.opacity = '0.8';
             sparkle.style.boxShadow = '0 0 10px rgba(227, 195, 157, 0.5)';
         });
     }
}

// Initialize background animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
     try {
         window.backgroundAnimations = new BackgroundAnimations();
     } catch (error) {
         console.error('Failed to initialize background animations:', error);
     }
});

// Export for use in other modules
window.BackgroundAnimations = BackgroundAnimations;