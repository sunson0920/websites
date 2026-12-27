// Corresponding Bézier landmarks follow the same wrist, knuckles and elbow
// through the resting, crossed and raised poses in the cat artwork's coordinates.
function makeGroomPose(scene) {
  const outline = scene.querySelector('.paw-contour');
  const pawSkin = scene.querySelector('.paw-skin');
  const shoulderSkin = scene.querySelector('.shoulder-skin');
  const toes = scene.querySelector('.paw-toes');
  const mouth = scene.querySelector('.lick-tongue');
  const chest = scene.querySelector('.nod-chest');
  const legPoses = [
    [287,647, 297.6,720,317,804,326,870, 332,918,336,981,339,1016,
      330,1026,316,1040,310,1056, 302,1079,311,1096,331,1102,
      347,1110,373,1111,394,1107, 416,1107,430,1094,435,1066,
      442,1012,446,932,447,869, 445,841,428,789,420,755],
    [287,647, 298.6,727,304,798,315,844, 323,878,341,899,370,894,
      392,892,424,873,440,862, 466,864,487,851,491,834,
      499,817,495,794,480,784, 465,773,446,775,432,786,
      412,799,389,813,369,817, 371,792,393,754,410,735],
    [287,647, 294,695,295,739,311,760, 325,780,348,778,369,752,
      395,720,437,636,459,588, 470,565,505,547,523,522,
      539,499,534,479,513,468, 491,456,463,467,449,485,
      432,507,425,539,403,559, 376,584,351,606,335,624]
  ];
  const toePoses = [
    [338,1057,324,1076,325,1093,338,1102, 370,1063,360,1079,358,1099,368,1106],
    [478,801,472,809,471,817,472,825, 490,814,485,820,483,830,483,837],
    [507,475,508,483,516,487,525,489, 498,493,504,502,516,506,528,506]
  ];
  function blend(poses, t) {
    const second = t > .44;
    const start = poses[second ? 1 : 0], end = poses[second ? 2 : 1];
    const f = second ? (t - .44) / .56 : t / .44;
    return start.map((v, i) => +(v + (end[i] - v) * f).toFixed(2));
  }
  return (lift, dip, lick) => {
    const line = blend(legPoses, lift), marks = blend(toePoses, lift);
    toes.setAttribute('d', 'M' + marks.slice(0,2) + ' C' + marks.slice(2,8) +
      ' M' + marks.slice(8,10) + ' C' + marks.slice(10));
    // Move the face rigidly. Compress the intervening chest about the fixed
    // shoulder so the two ends meet the face and the stationary arm exactly.
    const neckY = 412, shoulderY = 592;
    const dx = 8 * dip, dy = 76 * dip;
    // One ink path follows the cheek, shoulder and elbow. Match the tangents
    // on either side of the bend as the space between neck and shoulder shortens.
    const neck = neckY + dy;
    const flank = `M${294 + dx} ${175 + dy} C${275 + dx} ${258 + dy} ${265 + dx} ${339 + dy} ${266 + dx} ${neck}`
      + ` C${266.5 + dx} ${neck + (shoulderY - neck) / 3} 274 560 278.7 592 C281 608 283.7 624 287 647`;
    const arm = ' C' + line.slice(2);
    shoulderSkin.setAttribute('d', flank + ` L320 662 L315 593 L300 ${neck} L${320 + dx} ${175 + dy}Z`);
    pawSkin.setAttribute('d', 'M314 592 L279.4 600 Q283 625 287 647' + arm + 'Z');
    outline.setAttribute('d', flank + arm);
    scene.style.setProperty('--nod-x', dx + 'px');
    scene.style.setProperty('--nod-y', dy + 'px');
    const shear = -dx / (shoulderY - neckY);
    const compression = dy / (shoulderY - neckY);
    chest.setAttribute('transform',
      `matrix(1 0 ${shear} ${1 - compression} ${-shoulderY * shear} ${shoulderY * compression})`);
    mouth.setAttribute('opacity', Math.min(1, 4 * lick));
    mouth.setAttribute('transform', 'translate(460 380) scale(1 ' + lick + ') translate(-460 -380)');
    scene.classList.toggle('paw-up', lift > .008);
  };
}
