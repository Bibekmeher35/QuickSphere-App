export const CATEGORY_IMAGES = {
  ac: require('../../Photo/AC_fix.jpg'),
  appliance: require('../../Photo/Applience_Repair.jpg'),
  cctv: require('../../Photo/CCTV camer.jpg'),
  carpenter: require('../../Photo/Carpenter.jpg'),
  electrician: require('../../Photo/Electrician.jpg'),
  clean: require('../../Photo/Home Clean.jpg'),
  paint: require('../../Photo/Painting.jpg'),
  pest: require('../../Photo/Paste Control.jpg'),
  tutor: require('../../Photo/Tutor.jpg'),
  plumber: require('../../Photo/plumber.jpg'),
  default: require('../../Photo/Home Clean.jpg'), // fallback
};

export const getCategoryImage = (name) => {
  const n = String(name).toLowerCase();

  if (n.includes('ac ') || n.includes('ac') || n.includes('hvac')) return CATEGORY_IMAGES.ac;
  if (n.includes('appli')) return CATEGORY_IMAGES.appliance;
  if (n.includes('cctv') || n.includes('camera') || n.includes('security')) return CATEGORY_IMAGES.cctv;
  if (n.includes('carpenter') || n.includes('wood')) return CATEGORY_IMAGES.carpenter;
  if (n.includes('electric') || n.includes('wire')) return CATEGORY_IMAGES.electrician;
  if (n.includes('clean') || n.includes('sweep') || n.includes('wash') || n.includes('maid')) return CATEGORY_IMAGES.clean;
  if (n.includes('paint') || n.includes('color')) return CATEGORY_IMAGES.paint;
  if (n.includes('pest') || n.includes('bug') || n.includes('insect')) return CATEGORY_IMAGES.pest;
  if (n.includes('tutor') || n.includes('teach') || n.includes('learn') || n.includes('math')) return CATEGORY_IMAGES.tutor;
  if (n.includes('plumb') || n.includes('water') || n.includes('pipe') || n.includes('leak')) return CATEGORY_IMAGES.plumber;

  return CATEGORY_IMAGES.default;
};
