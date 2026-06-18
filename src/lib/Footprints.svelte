<script>
    import { onMount, onDestroy } from 'svelte';

    // Advanced 3D Walk Cycle Component
    // Simulates an angled view of glowing legs and footsteps
    // walking on frosted glass from underneath using pure CSS 3D transforms.

    let activeIndex = 0;
    let interval;

    onMount(() => {
        // Switch to the next walker every 10 seconds
        interval = setInterval(() => {
            activeIndex = (activeIndex + 1) % 3;
        }, 10000);
    });

    onDestroy(() => {
        clearInterval(interval);
    });
</script>

<div class="scene">
    {#if activeIndex === 0}
        <!-- Path 1: Top to Bottom -->
        <div class="walker path-1">
            <div class="leg left"><div class="calf"></div><div class="shoe"></div></div>
            <div class="leg right"><div class="calf"></div><div class="shoe"></div></div>
        </div>
    {/if}
    
    {#if activeIndex === 1}
        <!-- Path 2: Top-Left to Bottom-Right -->
        <div class="walker path-2">
            <div class="leg left"><div class="calf"></div><div class="shoe"></div></div>
            <div class="leg right"><div class="calf"></div><div class="shoe"></div></div>
        </div>
    {/if}
    
    {#if activeIndex === 2}
        <!-- Path 3: Bottom to Top -->
        <div class="walker path-3">
            <div class="leg left"><div class="calf"></div><div class="shoe"></div></div>
            <div class="leg right"><div class="calf"></div><div class="shoe"></div></div>
        </div>
    {/if}
</div>

<style>
    .scene {
        position: absolute;
        inset: 0;
        perspective: 1000px;
        overflow: hidden;
        z-index: 0;
        pointer-events: none;
    }

    .walker {
        position: absolute;
        top: 50%; left: 50%;
        transform-style: preserve-3d;
    }

    /* Run exactly once for 10 seconds */
    .path-1 { 
        animation: walk1 10s linear forwards; 
    }
    .path-2 { 
        animation: walk2 10s linear forwards; 
    }
    .path-3 { 
        animation: walk3 10s linear forwards; 
    }

    /* The angled view is created by rotateX(60deg) so we are looking "up" at the floor */
    @keyframes walk1 {
        0% { transform: translate(-80px, -600px) rotateZ(170deg) rotateX(60deg); }
        100% { transform: translate(-80px, 600px) rotateZ(170deg) rotateX(60deg); }
    }
    @keyframes walk2 {
        0% { transform: translate(-300px, -500px) rotateZ(135deg) rotateX(60deg); }
        100% { transform: translate(300px, 600px) rotateZ(135deg) rotateX(60deg); }
    }
    @keyframes walk3 {
        0% { transform: translate(120px, 600px) rotateZ(-10deg) rotateX(60deg); }
        100% { transform: translate(120px, -600px) rotateZ(-10deg) rotateX(60deg); }
    }

    .leg {
        position: absolute;
        transform-style: preserve-3d;
    }
    
    /* Offset left and right legs */
    .leg.left { 
        left: -25px; 
        animation: stride 2.4s infinite linear; 
    }
    .leg.right { 
        left: 25px; 
        animation: stride 2.4s infinite linear; 
        animation-delay: -1.2s; 
    }

    /* 
       Stride Walk Cycle 
       Y is forward/back along the floor. Negative Y is moving forward.
       Z is depth. Negative Z is lifting off the glass (moving away from viewer).
    */
    @keyframes stride {
        0% { transform: translateY(-70px) translateZ(0px); }     /* Foot strikes floor ahead */
        50% { transform: translateY(70px) translateZ(0px); }      /* Foot slides back on floor */
        75% { transform: translateY(0px) translateZ(-80px); }     /* Foot lifts high and swings forward */
        100% { transform: translateY(-70px) translateZ(0px); }    /* Foot strikes floor ahead */
    }

    /* Shoe touches the glass */
    .shoe {
        position: absolute;
        width: 35px; height: 80px;
        background: var(--primary);
        border-radius: 40% 40% 20% 20%;
        transform: translate(-17px, -40px); /* Center on leg origin */
        box-shadow: 0 0 25px var(--primary);
        animation: shoeGlow 2.4s infinite linear;
    }

    /* Right shoe uses secondary color */
    .leg.right .shoe {
        background: var(--accent-secondary);
        box-shadow: 0 0 25px var(--accent-secondary);
        animation: shoeGlowRight 2.4s infinite linear;
        animation-delay: -1.2s;
    }

    /* Shoe glows when touching floor (0% to 50%), fades when lifted */
    @keyframes shoeGlow {
        0% { filter: blur(2px); opacity: 0.9; }
        45% { filter: blur(4px); opacity: 0.7; }
        50% { filter: blur(10px); opacity: 0.2; }
        75% { filter: blur(20px); opacity: 0; }
        90% { filter: blur(10px); opacity: 0.2; }
        100% { filter: blur(2px); opacity: 0.9; }
    }
    @keyframes shoeGlowRight {
        0% { filter: blur(2px); opacity: 0.9; }
        45% { filter: blur(4px); opacity: 0.7; }
        50% { filter: blur(10px); opacity: 0.2; }
        75% { filter: blur(20px); opacity: 0; }
        90% { filter: blur(10px); opacity: 0.2; }
        100% { filter: blur(2px); opacity: 0.9; }
    }

    /* The calf extends straight "up" (into negative Z) from the foot */
    .calf {
        position: absolute;
        width: 50px; height: 250px;
        background: linear-gradient(to top, var(--primary) 0%, transparent 100%);
        border-radius: 25px;
        transform-origin: bottom center;
        /* Rotate X 90deg makes it stand perpendicular to the floor, pointing into the distance */
        transform: translate(-25px, -250px) rotateX(90deg); 
        filter: blur(20px);
        opacity: 0.5;
    }

    /* Right calf uses secondary color */
    .leg.right .calf {
        background: linear-gradient(to top, var(--accent-secondary) 0%, transparent 100%);
        opacity: 0.4;
    }
</style>
