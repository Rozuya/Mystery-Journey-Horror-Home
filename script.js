"use strict";

/* ============================================================
   MYSTERY JOURNEY — HORROR
   Landing Page Script
   PC + MOBILE
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

    /* ========================================================
       ELEMENTS
    ======================================================== */

    const music = document.getElementById("backgroundMusic");
    const musicButton = document.getElementById("musicButton");
    const intro = document.getElementById("intro");
    const mainContent = document.getElementById("mainContent");


    /* ========================================================
       CONFIGURATION
    ======================================================== */

    const MUSIC_STORAGE_KEY = "mystery_journey_music";
    const INTRO_STORAGE_KEY = "mystery_journey_intro_seen";


    /* ========================================================
       ETAT MUSIQUE
    ======================================================== */

    let musicEnabled = localStorage.getItem(MUSIC_STORAGE_KEY);

    if (musicEnabled === null) {
        musicEnabled = "true";
        localStorage.setItem(MUSIC_STORAGE_KEY, "true");
    }

    musicEnabled = musicEnabled === "true";


    /* ========================================================
       VOLUME
    ======================================================== */

    music.volume = 0.35;


    /* ========================================================
       BOUTON MUSIQUE
    ======================================================== */

    function updateMusicButton() {

        if (!musicButton) return;

        if (musicEnabled) {
            musicButton.textContent = "🔊 MUSIQUE : ON";
            musicButton.setAttribute("aria-label", "Désactiver la musique");
        } else {
            musicButton.textContent = "🔇 MUSIQUE : OFF";
            musicButton.setAttribute("aria-label", "Activer la musique");
        }
    }


    /* ========================================================
       LECTURE MUSIQUE
    ======================================================== */

    async function startMusic() {

        if (!musicEnabled) return;

        try {
            await music.play();
        } catch (error) {

            /*
             * Les navigateurs mobiles bloquent souvent
             * l'autoplay. On attend donc une interaction.
             */

            console.log("Lecture automatique bloquée, attente d'une interaction.");
        }
    }


    /* ========================================================
       TOGGLE MUSIQUE
    ======================================================== */

    async function toggleMusic() {

        if (music.paused) {

            musicEnabled = true;

            localStorage.setItem(
                MUSIC_STORAGE_KEY,
                "true"
            );

            try {
                await music.play();
            } catch (error) {
                console.log("Impossible de démarrer la musique.");
            }

        } else {

            music.pause();

            musicEnabled = false;

            localStorage.setItem(
                MUSIC_STORAGE_KEY,
                "false"
            );
        }

        updateMusicButton();
    }


    if (musicButton) {
        musicButton.addEventListener("click", toggleMusic);
    }


    /* ========================================================
       AUTOPLAY MOBILE
    ======================================================== */

    const firstInteractionEvents = [
        "touchstart",
        "pointerdown",
        "click",
        "keydown"
    ];

    function handleFirstInteraction() {

        if (musicEnabled && music.paused) {
            startMusic();
        }

        firstInteractionEvents.forEach(event => {
            document.removeEventListener(
                event,
                handleFirstInteraction
            );
        });
    }

    firstInteractionEvents.forEach(event => {
        document.addEventListener(
            event,
            handleFirstInteraction,
            {
                passive: true,
                once: true
            }
        );
    });


    /* ========================================================
       INTRO
    ======================================================== */

    function handleIntro() {

        if (!intro) return;

        /*
         * L'intro est volontairement conservée à chaque
         * nouvelle visite pour garder l'effet "jeu vidéo".
         */

        const introDuration = 2800;

        setTimeout(() => {

            intro.classList.add("hidden");

            setTimeout(() => {

                intro.style.display = "none";

            }, 500);

        }, introDuration);
    }

    handleIntro();


    /* ========================================================
       SCROLL VERS LES JEUX
    ======================================================== */

    window.scrollToGames = function () {

        const games = document.getElementById("games");

        if (!games) return;

        games.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };


    /* ========================================================
       APPARITION DES CARTES
    ======================================================== */

    const gameCards = document.querySelectorAll(".game-card");

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add(
                            "game-visible"
                        );

                        observer.unobserve(
                            entry.target
                        );
                    }

                });

            },
            {
                threshold: 0.15
            }
        );

        gameCards.forEach(card => {
            observer.observe(card);
        });
    }


    /* ========================================================
       EFFET PARALLAXE HERO — PC
       ======================================================== */

    const hero = document.querySelector(".hero");
    const heroContent = document.querySelector(".hero-content");

    const isMobile =
        window.matchMedia("(max-width: 768px)").matches;

    if (
        hero &&
        heroContent &&
        !isMobile
    ) {

        window.addEventListener(
            "scroll",
            () => {

                const scrollY = window.scrollY;

                if (scrollY < window.innerHeight) {

                    const movement = scrollY * 0.15;

                    heroContent.style.transform =
                        `translateY(${movement}px)`;

                }

            },
            {
                passive: true
            }
        );
    }


    /* ========================================================
       EFFET SOURIS — PC
       ======================================================== */

    if (!isMobile) {

        gameCards.forEach(card => {

            card.addEventListener(
                "mousemove",
                event => {

                    const rect =
                        card.getBoundingClientRect();

                    const x =
                        event.clientX - rect.left;

                    const y =
                        event.clientY - rect.top;

                    const rotateX =
                        ((y / rect.height) - 0.5) * -3;

                    const rotateY =
                        ((x / rect.width) - 0.5) * 3;

                    card.style.transform =
                        `translateY(-10px)
                         perspective(800px)
                         rotateX(${rotateX}deg)
                         rotateY(${rotateY}deg)`;
                }
            );

            card.addEventListener(
                "mouseleave",
                () => {

                    card.style.transform =
                        "";
                }
            );

        });
    }


    /* ========================================================
       HORROR 3 — EMPÊCHER LE CLIC
    ======================================================== */

    const lockedGame =
        document.querySelector(".game-three");

    if (lockedGame) {

        lockedGame.addEventListener(
            "click",
            event => {

                if (
                    event.target.closest(
                        ".disabled"
                    )
                ) {

                    event.preventDefault();

                }

            }
        );
    }


    /* ========================================================
       INITIALISATION
    ======================================================== */

    updateMusicButton();

    /*
     * Tentative de lecture automatique.
     * Sur mobile, le navigateur peut la bloquer.
     */

    startMusic();


    /* ========================================================
       VISIBILITE DE LA PAGE
       ======================================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                /*
                 * On met la musique en pause quand
                 * l'utilisateur quitte l'onglet.
                 */

                if (!music.paused) {
                    music.pause();
                }

            } else {

                /*
                 * On reprend uniquement si l'utilisateur
                 * avait laissé la musique activée.
                 */

                if (musicEnabled) {
                    startMusic();
                }

            }

        }
    );


    /* ========================================================
       TOUCH MOBILE
       ======================================================== */

    gameCards.forEach(card => {

        card.addEventListener(
            "touchstart",
            () => {

                card.classList.add(
                    "touch-active"
                );

            },
            {
                passive: true
            }
        );

        card.addEventListener(
            "touchend",
            () => {

                setTimeout(() => {

                    card.classList.remove(
                        "touch-active"
                    );

                }, 200);

            },
            {
                passive: true
            }
        );

    });


    /* ========================================================
       LOG
    ======================================================== */

    console.log(
        "%cMYSTERY JOURNEY — HORROR",
        "font-size:20px;font-weight:bold;"
    );

    console.log(
        "THE UNKNOWN — Landing Page"
    );

});
