/*
 * Runtime API URL selection.
 * - Live Server on localhost:5500 -> local Express API on port 5000.
 * - Express-hosted frontend (localhost:5000 or public ngrok domain) -> same origin.
 * Keeping the public frontend and API on the same origin preserves the auth cookie
 * and sessionStorage across Kashier's redirect back to /payment-result.
 */
(() => {
    const { protocol, hostname, port, origin } = window.location;
    const is_local_live_server =
        ["localhost", "127.0.0.1"].includes(hostname) &&
        ["5500", "5501"].includes(port);

    window.EDUAI_API_BASE = is_local_live_server
        ? `${protocol}//${hostname}:5000`
        :"https://dcv5812a9n5i-production-6spmgk0k.us-central1.suga.run";
})();
