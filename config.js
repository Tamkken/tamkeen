
/*
 * EduAI Runtime API Configuration
 *
 * GitHub Pages:
 * Frontend: https://tamkken.github.io/tamkeen/
 * Backend: Suga Host
 *
 * Local Live Server:
 * Frontend: localhost:5500
 * Backend: localhost:5000
 *
 * Local Express:
 * Frontend and Backend: same origin
 */

(() => {
    const {
        protocol,
        hostname,
        port,
        origin
    } = window.location;

    const PRODUCTION_API_BASE =
        "https://dcv5812a9n5i-production-6spmgk0k.us-central1.suga.run";

    const is_local =
        ["localhost", "127.0.0.1"].includes(hostname);

    const is_local_live_server =
        is_local && ["5500", "5501"].includes(port);

    const is_github_pages =
        hostname === "tamkken.github.io";

    if (is_local_live_server) {
        window.EDUAI_API_BASE = `${protocol}//${hostname}:5000`;
    } else if (is_github_pages) {
        window.EDUAI_API_BASE = PRODUCTION_API_BASE;
    } else {
        // Express-hosted frontend أو ngrok.
        window.EDUAI_API_BASE = origin;
    }

    console.log(
        "[EduAI] API Base URL:",
        window.EDUAI_API_BASE
    );
})();
