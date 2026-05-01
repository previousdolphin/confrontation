document.addEventListener('DOMContentLoaded', () => {
    // Ensure GSAP and ScrollTrigger are loaded
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
        console.error('GSAP or ScrollTrigger not loaded');
        return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // 1. Reveal Text Animations
    // Select all elements with the 'reveal-text' class and animate them when they enter the viewport
    const revealElements = document.querySelectorAll('.reveal-text');
    
    revealElements.forEach(el => {
        gsap.to(el, {
            scrollTrigger: {
                trigger: el,
                start: 'top 85%', // trigger when top of element hits 85% down the viewport
                toggleActions: 'play none none reverse'
            },
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out'
        });
    });

    // 2. Parallax Media Effects
    // Select elements designed to move at different speeds for a parallax effect
    const parallaxBackgrounds = document.querySelectorAll('.parallax-bg');

    parallaxBackgrounds.forEach(bg => {
        // Get the speed from data attribute, default to 1 if not found
        const speedMultiplier = bg.getAttribute('data-speed') || 1;
        
        gsap.to(bg, {
            scrollTrigger: {
                trigger: bg.parentElement, // Trigger based on the container
                start: 'top bottom', // Start animation when container enters from bottom
                end: 'bottom top',   // End animation when container leaves from top
                scrub: true          // Link animation to scroll bar
            },
            y: () => (1 - speedMultiplier) * 100 + '%', // Move opposite to scroll direction relative to speed
            ease: 'none'
        });
    });
});