if ('serviceWorker' in navigator && location.hostname === 'lyzbcy.github.io') {
  navigator.serviceWorker.register('/sw.min.js', {updateViaCache:'none'})
    .catch(error => console.warn('离线缓存暂不可用', error));
}
