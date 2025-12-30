<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import { fade } from 'svelte/transition';

    export let sortMode: 'name' | 'date-created' | 'date-modified' | 'ext' = 'name';
    export let searchQuery = '';

    const dispatch = createEventDispatcher();
    let isExpanded = false;

    function toggleExpand() {
        isExpanded = !isExpanded;
    }

    function setSort(mode: 'name' | 'date-created' | 'date-modified' | 'ext') {
        sortMode = mode;
        dispatch('sort', mode);
        isExpanded = false;
    }
</script>

<div class="filter-widget">
    <div id="poda" class:expanded={isExpanded}>
        <div class="glow"></div>
        <div class="darkBorderBg"></div>
        <div class="darkBorderBg"></div>
        <div class="darkBorderBg"></div>
      
        <div class="white"></div>
      
        <div class="border"></div>
      
        <div id="main">
          <input 
            aria-label="Search files"
            placeholder="Search..." 
            type="text" 
            bind:value={searchQuery} 
            class="input" 
            on:input={() => dispatch('search', searchQuery)}
          />
          <div id="input-mask"></div>
          <div id="pink-mask"></div>
          <div class="filterBorder"></div>
          <div
            id="filter-icon"
            on:click={toggleExpand}
            on:keydown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleExpand();
                }
            }}
            role="button"
            tabindex="0"
            aria-label="Filter options"
            aria-expanded={isExpanded}
            aria-controls="sort-menu"
          >
            <svg
              aria-hidden="true"
              preserveAspectRatio="none"
              height="27"
              width="27"
              viewBox="4.8 4.56 14.832 15.408"
              fill="none"
            >
              <path
                d="M8.16 6.65002H15.83C16.47 6.65002 16.99 7.17002 16.99 7.81002V9.09002C16.99 9.56002 16.7 10.14 16.41 10.43L13.91 12.64C13.56 12.93 13.33 13.51 13.33 13.98V16.48C13.33 16.83 13.1 17.29 12.81 17.47L12 17.98C11.24 18.45 10.2 17.92 10.2 16.99V13.91C10.2 13.5 9.97 12.98 9.73 12.69L7.52 10.36C7.23 10.08 7 9.55002 7 9.20002V7.87002C7 7.17002 7.52 6.65002 8.16 6.65002Z"
                stroke="#d6d6e6"
                stroke-width="1"
                stroke-miterlimit="10"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>
            </svg>
          </div>
          <div id="search-icon" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              viewBox="0 0 24 24"
              stroke-width="2"
              stroke-linejoin="round"
              stroke-linecap="round"
              height="24"
              fill="none"
              class="feather feather-search"
            >
              <circle stroke="url(#search)" r="8" cy="11" cx="11"></circle>
              <line
                stroke="url(#searchl)"
                y2="16.65"
                y1="22"
                x2="16.65"
                x1="22"
              ></line>
              <defs>
                <linearGradient gradientTransform="rotate(50)" id="search">
                  <stop stop-color="#f8e7f8" offset="0%"></stop>
                  <stop stop-color="#b6a9b7" offset="50%"></stop>
                </linearGradient>
                <linearGradient id="searchl">
                  <stop stop-color="#b6a9b7" offset="0%"></stop>
                  <stop stop-color="#837484" offset="50%"></stop>
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
    </div>

    {#if isExpanded}
        <div class="sort-menu" id="sort-menu" role="menu" transition:fade={{ duration: 100 }}>
            <button role="menuitem" class:active={sortMode === 'name'} on:click={() => setSort('name')}>Name</button>
            <button role="menuitem" class:active={sortMode === 'date-created'} on:click={() => setSort('date-created')}>Date Created</button>
            <button role="menuitem" class:active={sortMode === 'date-modified'} on:click={() => setSort('date-modified')}>Date Modified</button>
            <button role="menuitem" class:active={sortMode === 'ext'} on:click={() => setSort('ext')}>Extension</button>
        </div>
    {/if}
</div>

<style>
    /* From Uiverse.io by Lakshay-art */ 
    .white,
    .border,
    .darkBorderBg,
    .glow {
      max-height: 70px;
      max-width: 314px;
      height: 100%;
      width: 100%;
      position: absolute;
      overflow: hidden;
      z-index: -1;
      /* Border Radius */
      border-radius: 12px;
      filter: blur(3px);
    }
    .input {
      background-color: #010201;
      border: none;
      /* padding:7px; */
      width: 301px;
      height: 56px;
      border-radius: 10px;
      color: white;
      padding-inline: 59px;
      font-size: 18px;
    }
    #poda {
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .input::placeholder {
      color: #c0b9c0;
    }
    
    .input:focus {
      outline: none;
    }
    
    #main:focus-within > #input-mask {
      display: none;
    }
    
    #input-mask {
      pointer-events: none;
      width: 100px;
      height: 20px;
      position: absolute;
      background: linear-gradient(90deg, transparent, black);
      top: 18px;
      left: 70px;
    }
    #pink-mask {
      pointer-events: none;
      width: 30px;
      height: 20px;
      position: absolute;
      background: #cf30aa;
      top: 10px;
      left: 5px;
      filter: blur(20px);
      opacity: 0.8;
      transition: all 2s;
    }
    #main:hover > #pink-mask {
      opacity: 0;
    }
    
    .white {
      max-height: 63px;
      max-width: 307px;
      border-radius: 10px;
      filter: blur(2px);
    }
    
    .white::before {
      content: "";
      z-index: -2;
      text-align: center;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(83deg);
      position: absolute;
      width: 600px;
      height: 600px;
      background-repeat: no-repeat;
      background-position: 0 0;
      filter: brightness(1.4);
      background-image: conic-gradient(
        rgba(0, 0, 0, 0) 0%,
        #a099d8,
        rgba(0, 0, 0, 0) 8%,
        rgba(0, 0, 0, 0) 50%,
        #dfa2da,
        rgba(0, 0, 0, 0) 58%
      );
      transition: all 2s;
    }
    .border {
      max-height: 59px;
      max-width: 303px;
      border-radius: 11px;
      filter: blur(0.5px);
    }
    .border::before {
      content: "";
      z-index: -2;
      text-align: center;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(70deg);
      position: absolute;
      width: 600px;
      height: 600px;
      filter: brightness(1.3);
      background-repeat: no-repeat;
      background-position: 0 0;
      background-image: conic-gradient(
        #1c191c,
        #402fb5 5%,
        #1c191c 14%,
        #1c191c 50%,
        #cf30aa 60%,
        #1c191c 64%
      );
      transition: all 2s;
    }
    .darkBorderBg {
      max-height: 65px;
      max-width: 312px;
    }
    .darkBorderBg::before {
      content: "";
      z-index: -2;
      text-align: center;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(82deg);
      position: absolute;
      width: 600px;
      height: 600px;
      background-repeat: no-repeat;
      background-position: 0 0;
      background-image: conic-gradient(
        rgba(0, 0, 0, 0),
        #18116a,
        rgba(0, 0, 0, 0) 10%,
        rgba(0, 0, 0, 0) 50%,
        #6e1b60,
        rgba(0, 0, 0, 0) 60%
      );
      transition: all 2s;
    }
    #poda:hover > .darkBorderBg::before {
      transform: translate(-50%, -50%) rotate(262deg);
    }
    #poda:hover > .glow::before {
      transform: translate(-50%, -50%) rotate(240deg);
    }
    #poda:hover > .white::before {
      transform: translate(-50%, -50%) rotate(263deg);
    }
    #poda:hover > .border::before {
      transform: translate(-50%, -50%) rotate(250deg);
    }
    
    #poda:hover > .darkBorderBg::before {
      transform: translate(-50%, -50%) rotate(-98deg);
    }
    #poda:hover > .glow::before {
      transform: translate(-50%, -50%) rotate(-120deg);
    }
    #poda:hover > .white::before {
      transform: translate(-50%, -50%) rotate(-97deg);
    }
    #poda:hover > .border::before {
      transform: translate(-50%, -50%) rotate(-110deg);
    }
    
    #poda:focus-within > .darkBorderBg::before {
      transform: translate(-50%, -50%) rotate(442deg);
      transition: all 4s;
    }
    #poda:focus-within > .glow::before {
      transform: translate(-50%, -50%) rotate(420deg);
      transition: all 4s;
    }
    #poda:focus-within > .white::before {
      transform: translate(-50%, -50%) rotate(443deg);
      transition: all 4s;
    }
    #poda:focus-within > .border::before {
      transform: translate(-50%, -50%) rotate(430deg);
      transition: all 4s;
    }
    
    .glow {
      overflow: hidden;
      filter: blur(30px);
      opacity: 0.4;
      max-height: 130px;
      max-width: 354px;
    }
    .glow:before {
      content: "";
      z-index: -2;
      text-align: center;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(60deg);
      position: absolute;
      width: 999px;
      height: 999px;
      background-repeat: no-repeat;
      background-position: 0 0;
      background-image: conic-gradient(
        #000,
        #402fb5 5%,
        #000 38%,
        #000 50%,
        #cf30aa 60%,
        #000 87%
      );
      transition: all 2s;
    }
    
    #filter-icon {
      position: absolute;
      top: 8px;
      right: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
      max-height: 40px;
      max-width: 38px;
      height: 100%;
      width: 100%;
      isolation: isolate;
      overflow: hidden;
      border-radius: 10px;
      background: linear-gradient(180deg, #161329, black, #1d1b4b);
      border: 1px solid transparent;
      cursor: pointer;
    }
    .filterBorder {
      height: 42px;
      width: 40px;
      position: absolute;
      overflow: hidden;
      top: 7px;
      right: 7px;
      border-radius: 10px;
    }
    
    .filterBorder::before {
      content: "";
      text-align: center;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(90deg);
      position: absolute;
      width: 600px;
      height: 600px;
      background-repeat: no-repeat;
      background-position: 0 0;
      filter: brightness(1.35);
      background-image: conic-gradient(
        rgba(0, 0, 0, 0),
        #3d3a4f,
        rgba(0, 0, 0, 0) 50%,
        rgba(0, 0, 0, 0) 50%,
        #3d3a4f,
        rgba(0, 0, 0, 0) 100%
      );
      animation: rotate 4s linear infinite;
    }
    #main {
      position: relative;
    }
    #search-icon {
      position: absolute;
      left: 20px;
      top: 15px;
    }
    @keyframes rotate {
        100% {
            transform: translate(-50%, -50%) rotate(450deg);
        }
    }

    .sort-menu {
        position: absolute;
        top: 70px;
        right: 0;
        background: rgba(15, 15, 16, 0.95);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 5px;
        display: flex;
        flex-direction: column;
        gap: 2px;
        width: 100%;
        max-width: 300px;
        z-index: 100;
        box-shadow: 0 4px 20px rgba(0,0,0,0.5);
    }

    .sort-menu button {
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.7);
        padding: 10px;
        text-align: left;
        cursor: pointer;
        border-radius: 6px;
        transition: all 0.2s;
    }

    .sort-menu button:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
    }

    .sort-menu button.active {
        background: var(--accent-gradient);
        color: white;
    }
</style>
