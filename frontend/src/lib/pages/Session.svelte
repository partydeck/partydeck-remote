<script lang="ts">
  import { client } from "../session/client.svelte";

  // does it almost feel like
  // nothing's changed at all?

  let instances = $derived(
    client.session.remoteStatus?.instances ?? [
      {
        alive: true,
        color: "#ff0000ff",
        id: 1,
        name: "Bih",
      },
      {
        alive: true,
        color: "#00ff00ff",
        id: 2,
        name: "Bih 2",
      },
      {
        alive: true,
        color: "#0000ffff",
        id: 2,
        name: "Bih 3",
      },
    ],
  );
</script>

<div class="session-layout">
  {#if !instances}
    WHERE ARE THEY???
  {:else}
    <div class="instances-grid">
      {#each instances as instance}
        <div class="instance" style="--border-color: {instance.color}; --delay-rotate:{Math.random()}">
          {instance.name}
        </div>
      {/each}
    </div>
  {/if}
</div>

<svg xmlns="http://www.w3.org/2000/svg" style="position: absolute; width: 0px; height: 0px; overflow: hidden;"
    aria-hidden="true">
    <defs>
        <filter id="bayer-dither" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="4096"
            height="4096" color-interpolation-filters="sRGB">
             <!-- color-interpolation-filters="linearRGB" -->

            <feColorMatrix in="SourceGraphic" type="saturate" values="1" result="desaturated"></feColorMatrix>
            <feImage href="bayer-pattern.svg" x="0" y="0" width="4096" height="4096" result="bayerTile"
                preserveAspectRatio="none"></feImage>

            <feComponentTransfer in="bayerTile" result="bayerScaled">

                <feFuncR type="linear" slope="1" intercept="-0.5"></feFuncR>
                <feFuncG type="linear" slope="1" intercept="-0.5"></feFuncG>
                <feFuncB type="linear" slope="1" intercept="-0.5"></feFuncB>
                <feFuncA type="linear" slope="1" intercept="0"></feFuncA>
            </feComponentTransfer>

            <feComposite in="desaturated" in2="bayerScaled" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"
                result="combined"></feComposite>

            <feComponentTransfer in="combined" result="quantized">
                <!-- <feFuncR type="discrete" tableValues="0.000 0.250 0.500 0.750 1.000"></feFuncR>
                <feFuncG type="discrete" tableValues="0.000 0.250 0.500 0.750 1.000"></feFuncG>
                <feFuncB type="discrete" tableValues="0.000 0.250 0.500 0.750 1.000"></feFuncB> -->

                <feFuncR type="discrete" tableValues="0.000 0.500 1.000"></feFuncR>
                <feFuncG type="discrete" tableValues="0.000 0.500 1.000"></feFuncG>
                <feFuncB type="discrete" tableValues="0.000 0.500 1.000"></feFuncB>
            </feComponentTransfer>

            <feComposite in="quantized" in2="SourceAlpha" operator="in" x="0%" y="0%" width="100%" height="100%"
                result="compositeout" />
        </filter>
    </defs>
</svg>

<style>
  .session-layout {
    padding: calc(var(--spacing) * 8);
  }

  .instances-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: calc(var(--spacing) * 4);
  }

  .instance {
    padding: calc(var(--spacing) * 6);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: calc(var(--spacing) * 96);
    /* background: linear-gradient(
        var(--gradient-angle),
        /* to bottom, * /
        /* red, green  * /
        var(--color-container-1) 20%,
        --alpha(var(--border-color) / 20%) 100%
        /* var(--border-color) * /
      ); */
    background: radial-gradient(circle at calc( sin( (var(--gradient-angle) + var(--delay-rotate)) * 6.28 ) * 50% + 50%) calc( cos( (var(--gradient-angle) + var(--delay-rotate)) * 6.28 ) * 50% + 50%), var(--color-container-1) -75%,  --alpha(var(--border-color) / 30%));
    filter: url("#bayer-dither");
    border-radius: var(--radius-2xl);
    font-size: var(--text-2xl);
    letter-spacing: var(--tracking-tight);
    font-weight: var(--font-weight-medium);

    border: 1px solid --alpha(var(--border-color) / 50%);

    animation: rotate-gradient 5s linear infinite alternate-reverse;
    animation-delay: calc(var(--delay-rotate) * -20s);
  }
@property --gradient-angle {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}
    @keyframes rotate-gradient {
    0% {
        --gradient-angle: 1;
    }
    100% {
        --gradient-angle: 0;
    }
    }
</style>
