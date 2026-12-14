(function () {
if (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/api/')) return;
if (window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:') return;
window.addEventListener('load', function () {
setTimeout(function () {
try {
var cidMeta = document.querySelector('meta[name="stockunboxed-content-id"]');
var contentId = cidMeta ? parseInt(cidMeta.getAttribute('content'), 10) : null;
var urlParams = new URLSearchParams(window.location.search);
var payload = {
path: window.location.pathname,
content_id: isNaN(contentId) ? null : contentId,
referrer: document.referrer || null,
utm_source: urlParams.get('utm_source'),
utm_medium: urlParams.get('utm_medium'),
utm_campaign: urlParams.get('utm_campaign')
};
var blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
if (navigator.sendBeacon) {
navigator.sendBeacon('/api/v1/analytics/view', blob);
} else {
fetch('/api/v1/analytics/view', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload),
keepalive: true
}).catch(function () {});
}
} catch (e) {}
}, 1000);
});
})();