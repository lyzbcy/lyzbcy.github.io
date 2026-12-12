(() => {
  const go = document.getElementById('enter-ar'),
    overlay = document.getElementById('entry'),
    msg = document.getElementById('stage-info');
  const video = document.querySelector('video');
  let started = false,
    timeout;
  function failed(text) {
    clearTimeout(timeout);
    video?.srcObject?.getTracks().forEach((t) => t.stop());
    overlay.hidden = false;
    msg.textContent = text;
    go.disabled = false;
    go.textContent = '重新加载';
    go.onclick = () => location.reload();
  }
  const problem = () => failed('模型暂时无法加载，或当前设备不支持此效果。可以返回星海鱼塘，直接触屏游玩。');
  window.arReady = new Promise((resolve) => {
    go.onclick = () => {
      started = true;
      go.disabled = true;
      go.textContent = '加载中…';
      msg.textContent = '正在加载追踪模型，首次打开可能需要一点时间。';
      timeout = setTimeout(problem, 45000);
      resolve();
    };
  });
  window.arProblem = problem;
  window.arRequest = async (options) => {
    if (!go.disabled || document.hidden) throw Error('Not active');
    clearTimeout(timeout);
    msg.textContent = '请在浏览器中允许摄像头访问。';
    try {
      const stream = await navigator.mediaDevices.getUserMedia(options);
      if (document.hidden || !go.disabled) {
        stream.getTracks().forEach((t) => t.stop());
        throw Error('Paused');
      }
      overlay.hidden = true;
      return stream;
    } catch (err) {
      failed('没有开启相机。请检查权限或关闭占用相机的应用，也可以返回鱼塘触屏游玩。');
      throw err;
    }
  };
  window.addEventListener('unhandledrejection', () => {
    if (started && go.disabled) problem();
  });
  window.addEventListener('error', (e) => {
    if (e.message && started && go.disabled) problem();
  });
  window.addEventListener('pagehide', () => {
    video?.srcObject?.getTracks().forEach((t) => t.stop());
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && started) failed('已暂停并关闭摄像头。重新加载后可以再玩。');
  });
})();
