function marketTicker(region) {
return {
region: region,
pulseItems: [],
isPaused: false,
timer: null,
flashTimer: null,
initTicker() {
this.fetchPulse();
this.timer = setInterval(() => {
if (!this.isPaused && !document.hidden) {
this.fetchPulse();
}
}, 10000);
},
togglePause() {
this.isPaused = !this.isPaused;
if (this.isPaused) {
document.body.classList.add('motion-paused');
} else {
document.body.classList.remove('motion-paused');
}
},
fetchPulse() {
if (window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:') {
return;
}
fetch('/api/v1/market/pulse?region=' + encodeURIComponent(this.region))
.then(res => res.ok ? res.json() : Promise.reject())
.then(data => {
if (data && data.items && data.items.length > 0) {
this.pulseItems = data.items;
}
})
.catch(() => {});
}
};
}
window.marketTicker = marketTicker;
document.addEventListener('alpine:init', () => {
if (window.Alpine) {
Alpine.data('marketTicker', (region) => marketTicker(region));
}
});