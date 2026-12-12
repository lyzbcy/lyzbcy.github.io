import { earned } from './explore.js';
export function postcard(render, caption, toast) {
  const page = document.createElement('canvas');
  page.width = 1440;
  page.height = 1280;
  const ctx = page.getContext('2d');
  const gold = earned();
  ctx.fillStyle = gold ? '#ffe6a0' : '#fff2d9';
  ctx.fillRect(0, 0, 1440, 1280);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(48, 48, 1344, 964, 24);
  ctx.clip();
  render(ctx);
  ctx.restore();
  ctx.fillStyle = '#302549';
  ctx.font = '900 48px "Microsoft YaHei",sans-serif';
  ctx.fillText(caption || '从捞鱼星球，寄来一片星光。', 65, 1113, 1064);
  ctx.font = 'bold 25px system-ui';
  ctx.fillStyle = '#795260';
  ctx.fillText(
    'LAOYU PLANET    /    ' + new Date().toLocaleDateString('zh-CN') + '    /    lyzbcy.github.io/world/',
    67,
    1201,
  );
  ctx.translate(1244, 1135);
  ctx.rotate(-0.17);
  ctx.strokeStyle = ctx.fillStyle = gold ? '#ac6228' : '#b24648';
  for (const r of [97, 87]) {
    ctx.lineWidth = r === 97 ? 5 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.font = 'bold 23px "Microsoft YaHei",sans-serif';
  ctx.fillText(gold ? '星海领航员' : '捞鱼星球', 0, -25);
  ctx.font = 'bold 35px Georgia';
  ctx.fillText(gold ? '★ 7/7 ★' : '✦ ✦ ✦', 0, 20);
  ctx.font = 'bold 15px system-ui';
  ctx.fillText('LAOYU  POST', 0, 53);
  page.toBlob((blob) => {
    if (!blob) {
      toast('明信片生成失败，请重试');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '捞鱼星球-' + Date.now() + '.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    toast('明信片已生成');
  });
}
